// -family="💱"
export const local_chain_id = 31337;
export const local_rpc_url = 'http://127.0.0.1:8545';
export const maximum_cents = 1_000_000;
export const payment_decimals = 6;
export const token_decimals = 18;
export const payment_abi = [
  'function approve(address spender,uint256 value) returns (bool)',
  'function balanceOf(address account) view returns (uint256)',
];
export const token_abi = [
  'function balanceOf(address account) view returns (uint256)',
];
export const sale_abi = [
  'function buy(uint256 gross_amount,address recipient)',
  'function quote(uint256 gross_amount) view returns ' +
    '(uint256 campaign_amount,uint256 token_amount,uint256 token_payment)',
  'function token_price() view returns (uint256)',
];
