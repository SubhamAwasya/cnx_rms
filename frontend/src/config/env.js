export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.VITE_APP_DEVSERVER === 'true'
    ? 'http://128.185.150.51:8003/api'
    : 'http://localhost:8003/api');

export const FILE_BASE_URL =
  import.meta.env.VITE_FILE_BASE_URL ||
  (import.meta.env.VITE_APP_DEVSERVER === 'true'
    ? 'http://128.185.150.51:8003'
    : 'http://localhost:8003');

export const WS_BASE_URL =
  import.meta.env.VITE_WS_URL ||
  (import.meta.env.VITE_APP_DEVSERVER === 'true'
    ? 'ws://128.185.150.51:8003/ws'
    : 'ws://localhost:8003/ws');
