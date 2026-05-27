/**
 * Centralized environment/config access.
 * NOTE: values are provided via .env and deployment wiring; do not hardcode.
 */

export const ENV = {
  apiBase:
    process.env.REACT_APP_API_BASE ||
    process.env.REACT_APP_BACKEND_URL ||
    "http://localhost:8000",
  backendUrl: process.env.REACT_APP_BACKEND_URL || process.env.REACT_APP_API_BASE,
  frontendUrl: process.env.REACT_APP_FRONTEND_URL,
  wsUrl: process.env.REACT_APP_WS_URL,
  nodeEnv: process.env.REACT_APP_NODE_ENV || process.env.NODE_ENV,
  logLevel: process.env.REACT_APP_LOG_LEVEL || "info",
};

export function isProd() {
  return ENV.nodeEnv === "production";
}
