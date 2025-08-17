export const PROGRAM_IDS = {
  // Your deployed program IDs (from your 12/12 passing tests)
  TIPPING: 'YOUR_TIPPING_PROGRAM_ID',
  ANALYTICS: 'YOUR_ANALYTICS_PROGRAM_ID',
  USERNAME_REGISTRY: 'YOUR_USERNAME_REGISTRY_PROGRAM_ID'
};

export const SOLANA_CONFIG = {
  NETWORK: 'devnet' as const,
  COMMITMENT: 'confirmed' as const,
};

export const VALIDATION_RULES = {
  MIN_TIP_AMOUNT: 0.001,
  MAX_TIP_AMOUNT: 100,
  USERNAME_MIN_LENGTH: 3,
  USERNAME_MAX_LENGTH: 20,
  MESSAGE_MAX_LENGTH: 280, // Twitter-like
};

export const APP_CONFIG = {
  name: 'SolTip',
  tagline: 'Seamless Tipping on Solana',
  description: 'Send tips instantly with just a username - no complex wallet setup required',
  version: '1.0.0',
  author: 'Your Name',
  repository: 'https://github.com/your-username/soltip',
};

export const UI_CONFIG = {
  ANIMATION_DURATION: 200,
  TOAST_DURATION: 3000,
  POLLING_INTERVAL: 5000,
};
