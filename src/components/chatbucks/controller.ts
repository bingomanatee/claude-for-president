// -family="🏦"
import { Contract, JsonRpcProvider, formatUnits } from 'ethers';
import {
  local_chain_id,
  local_rpc_url,
  payment_abi,
  payment_decimals,
  sale_abi,
  token_abi,
  token_decimals,
} from './constants';
import { purchase_cents } from './helpers';
import text from './text.json';
import type { Deployment, SaleState } from './types';
import { SaleView } from './view';

// Local transactions are explicit creation actions, not draft autosaves.
export class SaleController {
  private readonly abort = new AbortController();
  private readonly deployment: Deployment;
  private readonly provider: JsonRpcProvider;
  private readonly state: SaleState = {
    balance: '',
    busy: false,
    receipt_url: '',
    status: '',
    uncertain: false,
    wallet_address: '',
  };
  private readonly view: SaleView;
  private disposed = false;

  constructor(root: HTMLElement) {
    this.deployment = JSON.parse(root.dataset.deployment!);
    if (
      this.deployment.chain_id !== local_chain_id ||
      this.deployment.rpc_url !== local_rpc_url
    ) {
      throw new Error(text.network_error);
    }
    this.view = new SaleView(root);
    this.provider = new JsonRpcProvider(
      this.deployment.rpc_url,
      local_chain_id,
      { cacheTimeout: -1 },
    );
    this.provider.pollingInterval = 150;
    this.view.amount.addEventListener('input', this.on_amount, {
      signal: this.abort.signal,
    });
    root.querySelector('form')!.addEventListener('submit', this.on_submit, {
      signal: this.abort.signal,
    });
    this.view.quote();
  }

  dispose(): void {
    this.disposed = true;
    this.abort.abort();
    this.provider.destroy();
    if (this.state.receipt_url) URL.revokeObjectURL(this.state.receipt_url);
  }

  private on_amount = (): void => {
    this.view.quote();
  };

  private on_submit = (event: Event): void => {
    event.preventDefault();
    if (!this.state.busy && !this.state.uncertain) void this.purchase();
  };

  private async purchase(): Promise<void> {
    const cents = purchase_cents(this.view.amount.value);
    if (cents === null) {
      this.view.amount.reportValidity();
      return;
    }
    this.state.busy = true;
    this.state.status = text.pending;
    if (this.state.receipt_url) URL.revokeObjectURL(this.state.receipt_url);
    this.state.receipt_url = '';
    this.view.render(this.state);
    let submitted = false;
    let transaction_hash = '';
    try {
      const network = await this.provider.getNetwork();
      if (this.disposed) return;
      if (network.chainId !== BigInt(local_chain_id)) {
        throw new Error(text.network_error);
      }
      const signer = await this.provider.getSigner(
        this.deployment.buyer_address,
      );
      if (this.disposed) return;
      const payment = new Contract(
        this.deployment.payment_token,
        payment_abi,
        signer,
      );
      const sale = new Contract(this.deployment.sale_address, sale_abi, signer);
      const gross_amount = BigInt(cents) * 10n ** BigInt(payment_decimals - 2);
      const quote = await sale.quote(gross_amount);
      if (this.disposed) return;
      const price = await sale.token_price();
      if (this.disposed) return;
      if (price !== 10n ** BigInt(payment_decimals)) {
        throw new Error(text.price_error);
      }
      const approval = await payment.approve(
        this.deployment.sale_address,
        gross_amount,
      );
      if (this.disposed) return;
      await approval.wait();
      if (this.disposed) return;
      const transaction = await sale.buy(gross_amount, signer.address);
      submitted = true;
      transaction_hash = transaction.hash;
      if (this.disposed) return;
      const receipt = await transaction.wait();
      if (this.disposed) return;
      const token = new Contract(
        this.deployment.token_address,
        token_abi,
        signer,
      );
      const balance = await token.balanceOf(signer.address);
      if (this.disposed) return;
      if (this.state.receipt_url) URL.revokeObjectURL(this.state.receipt_url);
      this.state.receipt_url = URL.createObjectURL(
        new Blob(
          [
            JSON.stringify(
              {
                buyer: signer.address,
                campaign_amount: formatUnits(quote.campaign_amount, 6),
                campaign_wallet: this.deployment.campaign_wallet,
                chain_id: local_chain_id,
                kind: text.receipt_kind,
                payment_token: this.deployment.payment_token,
                proceeds_wallet: this.deployment.proceeds_wallet,
                test_only: true,
                token_address: this.deployment.token_address,
                token_amount: formatUnits(quote.token_amount, token_decimals),
                token_payment: formatUnits(quote.token_payment, 6),
                transaction_hash: receipt.hash,
              },
              null,
              2,
            ),
          ],
          { type: 'application/json' },
        ),
      );
      this.state.balance = formatUnits(balance, token_decimals);
      this.state.wallet_address = signer.address;
      this.state.status = text.confirmed;
    } catch (error) {
      if (this.disposed) return;
      console.error('ChatBucks local purchase failed', {
        chain_id: local_chain_id,
        operation: 'local_purchase',
        sale_address: this.deployment.sale_address,
        submitted,
      });
      this.state.uncertain = submitted;
      this.state.status = submitted
        ? `${text.submitted_error} ${transaction_hash}`
        : text.error;
    } finally {
      if (!this.disposed) {
        this.state.busy = false;
        this.view.render(this.state);
      }
    }
  }
}
