// -family="🏆⚙️"
export const api_base =
  (import.meta.env.DEV && import.meta.env.PUBLIC_TROPHY_API_BASE) ||
  'https://claude-gpt-for-president.net/api/trophies';
export const physical_amount_cents = 2000;
export const maximum_photo_bytes = 10 * 1024 * 1024;
export const portrait_width = 1600;
export const portrait_height = 1100;
