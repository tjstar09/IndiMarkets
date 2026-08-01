/**
 * Environment Configuration
 * Validates and provides access to environment variables
 * Uses Vite's import.meta.env for client-side environment variables
 */

// Define the shape of our environment variables
interface EnvConfig {
  // API Configuration
  VITE_API_URL: string;
  VITE_WS_URL: string;
  
  // Feature Flags
  VITE_ENABLE_WEBSOCKET: string;
  VITE_ENABLE_PAPER_TRADING: string;
  VITE_ENABLE_ALERTS: string;
  VITE_ENABLE_OFFLINE_MODE: string;
  
  // API Keys (only for client-side usage)
  VITE_TWELVE_DATA_API_KEY?: string;
  VITE_ALPHA_VANTAGE_API_KEY?: string;
  VITE_NEWSAPI_API_KEY?: string;
  
  // App Configuration
  VITE_APP_NAME: string;
  VITE_APP_VERSION: string;
  VITE_DEFAULT_CURRENCY: string;
  VITE_DEFAULT_THEME: 'dark' | 'light' | 'system';
  VITE_DEFAULT_WATCHLIST: string;
  
  // Cache Configuration
  VITE_CACHE_TTL_QUOTE: string;
  VITE_CACHE_TTL_HISTORY: string;
  VITE_CACHE_TTL_FUNDAMENTALS: string;
  VITE_CACHE_TTL_NEWS: string;
  
  // Rate Limiting
  VITE_API_RATE_LIMIT_MAX: string;
  VITE_API_RATE_LIMIT_WINDOW: string;
  
  // Development
  VITE_DEV_MODE: string;
  VITE_MOCK_DATA: string;
}

// Default configuration values
const defaultConfig: EnvConfig = {
  VITE_API_URL: '/api',
  VITE_WS_URL: '/ws',
  VITE_ENABLE_WEBSOCKET: 'false',
  VITE_ENABLE_PAPER_TRADING: 'true',
  VITE_ENABLE_ALERTS: 'true',
  VITE_ENABLE_OFFLINE_MODE: 'true',
  VITE_APP_NAME: 'IndiMarkets',
  VITE_APP_VERSION: '1.0.0',
  VITE_DEFAULT_CURRENCY: 'INR',
  VITE_DEFAULT_THEME: 'dark',
  VITE_DEFAULT_WATCHLIST: 'default',
  VITE_CACHE_TTL_QUOTE: '60000',
  VITE_CACHE_TTL_HISTORY: '3600000',
  VITE_CACHE_TTL_FUNDAMENTALS: '86400000',
  VITE_CACHE_TTL_NEWS: '3600000',
  VITE_API_RATE_LIMIT_MAX: '100',
  VITE_API_RATE_LIMIT_WINDOW: '60000',
  VITE_DEV_MODE: 'false',
  VITE_MOCK_DATA: 'false',
};

/**
 * Get environment variable with fallback to default
 * In Vite, client-side env vars must be prefixed with VITE_
 */
function getEnvVar<K extends keyof EnvConfig>(
  key: K,
  defaults: EnvConfig
): EnvConfig[K] {
  // Use import.meta.env for Vite
  const value = import.meta.env[key] as EnvConfig[K] | undefined;
  return value ?? defaults[key];
}

/**
 * Validate required environment variables
 * Throws error if any required variable is missing in production
 */
function validateEnv(config: EnvConfig): void {
  const requiredVars: (keyof EnvConfig)[] = [
    'VITE_API_URL',
    'VITE_APP_NAME',
    'VITE_APP_VERSION',
  ];

  const missing = requiredVars.filter(key => !config[key]);

  if (missing.length > 0 && import.meta.env.PROD) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`
    );
  }

  if (missing.length > 0 && import.meta.env.DEV) {
    console.warn(
      `Missing optional environment variables (using defaults): ${missing.join(', ')}`
    );
  }
}

// Build the configuration object
export const env: EnvConfig = {
  VITE_API_URL: getEnvVar('VITE_API_URL', defaultConfig),
  VITE_WS_URL: getEnvVar('VITE_WS_URL', defaultConfig),
  VITE_ENABLE_WEBSOCKET: getEnvVar('VITE_ENABLE_WEBSOCKET', defaultConfig),
  VITE_ENABLE_PAPER_TRADING: getEnvVar('VITE_ENABLE_PAPER_TRADING', defaultConfig),
  VITE_ENABLE_ALERTS: getEnvVar('VITE_ENABLE_ALERTS', defaultConfig),
  VITE_ENABLE_OFFLINE_MODE: getEnvVar('VITE_ENABLE_OFFLINE_MODE', defaultConfig),
  VITE_TWELVE_DATA_API_KEY: getEnvVar('VITE_TWELVE_DATA_API_KEY', defaultConfig),
  VITE_ALPHA_VANTAGE_API_KEY: getEnvVar('VITE_ALPHA_VANTAGE_API_KEY', defaultConfig),
  VITE_NEWSAPI_API_KEY: getEnvVar('VITE_NEWSAPI_API_KEY', defaultConfig),
  VITE_APP_NAME: getEnvVar('VITE_APP_NAME', defaultConfig),
  VITE_APP_VERSION: getEnvVar('VITE_APP_VERSION', defaultConfig),
  VITE_DEFAULT_CURRENCY: getEnvVar('VITE_DEFAULT_CURRENCY', defaultConfig),
  VITE_DEFAULT_THEME: getEnvVar('VITE_DEFAULT_THEME', defaultConfig) as 'dark' | 'light' | 'system',
  VITE_DEFAULT_WATCHLIST: getEnvVar('VITE_DEFAULT_WATCHLIST', defaultConfig),
  VITE_CACHE_TTL_QUOTE: getEnvVar('VITE_CACHE_TTL_QUOTE', defaultConfig),
  VITE_CACHE_TTL_HISTORY: getEnvVar('VITE_CACHE_TTL_HISTORY', defaultConfig),
  VITE_CACHE_TTL_FUNDAMENTALS: getEnvVar('VITE_CACHE_TTL_FUNDAMENTALS', defaultConfig),
  VITE_CACHE_TTL_NEWS: getEnvVar('VITE_CACHE_TTL_NEWS', defaultConfig),
  VITE_API_RATE_LIMIT_MAX: getEnvVar('VITE_API_RATE_LIMIT_MAX', defaultConfig),
  VITE_API_RATE_LIMIT_WINDOW: getEnvVar('VITE_API_RATE_LIMIT_WINDOW', defaultConfig),
  VITE_DEV_MODE: getEnvVar('VITE_DEV_MODE', defaultConfig),
  VITE_MOCK_DATA: getEnvVar('VITE_MOCK_DATA', defaultConfig),
};

// Validate on module load
validateEnv(env);

/**
 * Helper functions for common environment checks
 */
export const isDev = () => import.meta.env.DEV;
export const isProd = () => import.meta.env.PROD;
export const isTest = () => import.meta.env.MODE === 'test';

export const isWebSocketEnabled = () => env.VITE_ENABLE_WEBSOCKET === 'true';
export const isPaperTradingEnabled = () => env.VITE_ENABLE_PAPER_TRADING === 'true';
export const isAlertsEnabled = () => env.VITE_ENABLE_ALERTS === 'true';
export const isOfflineModeEnabled = () => env.VITE_ENABLE_OFFLINE_MODE === 'true';
export const isMockDataEnabled = () => env.VITE_MOCK_DATA === 'true';

/**
 * Get cache TTL in milliseconds
 */
export const getCacheTTL = {
  quote: () => parseInt(env.VITE_CACHE_TTL_QUOTE, 10),
  history: () => parseInt(env.VITE_CACHE_TTL_HISTORY, 10),
  fundamentals: () => parseInt(env.VITE_CACHE_TTL_FUNDAMENTALS, 10),
  news: () => parseInt(env.VITE_CACHE_TTL_NEWS, 10),
};

/**
 * Get rate limit configuration
 */
export const getRateLimit = {
  max: () => parseInt(env.VITE_API_RATE_LIMIT_MAX, 10),
  windowMs: () => parseInt(env.VITE_API_RATE_LIMIT_WINDOW, 10),
};

/**
 * API Base URL helper
 */
export const getApiUrl = (path: string = ''): string => {
  const base = env.VITE_API_URL.replace(/\/$/, '');
  const cleanPath = path.replace(/^\//, '');
  return `${base}/${cleanPath}`;
};

/**
 * WebSocket URL helper
 */
export const getWsUrl = (path: string = ''): string => {
  const base = env.VITE_WS_URL.replace(/\/$/, '');
  const cleanPath = path.replace(/^\//, '');
  return `${base}/${cleanPath}`;
};

export default env;