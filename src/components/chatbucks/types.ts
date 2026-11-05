// -family="🪙"
export interface Deployment {
  buyer_address: string;
  campaign_wallet: string;
  chain_id: number;
  inventory_wallet: string;
  payment_token: string;
  proceeds_wallet: string;
  rpc_url: string;
  sale_address: string;
  token_address: string;
}

export interface SaleState {
  balance: string;
  busy: boolean;
  receipt_url: string;
  status: string;
  uncertain: boolean;
  wallet_address: string;
}
