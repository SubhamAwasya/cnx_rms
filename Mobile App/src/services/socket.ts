import { AppState } from 'react-native';

const WS_URL =
  process.env.EXPO_PUBLIC_WS_URL || "ws://128.185.150.51:8003/ws";

let ws: WebSocket | null = null;
let reconnectTimer: any = null;
let pingTimer: any = null;
let appState = AppState.currentState;

// multiple subscribers
const subscribers = new Set<(data: any) => void>();

const connect = () => {
  if (ws) return;

  console.log('[WS] Connecting →', WS_URL);
  ws = new WebSocket(WS_URL);

  ws.onopen = () => {
    console.log('[WS] Connected');
    startPing();
  };

  ws.onmessage = (event) => {
    try {
      const parsed = JSON.parse(event.data);
      subscribers.forEach((cb) => cb(parsed));
    } catch {
      console.log('[WS] Raw:', event.data);
    }
  };

  ws.onerror = (e) => {
    console.log('[WS] Error', e);
  };

  ws.onclose = () => {
    console.log('[WS] Closed → retrying...');
    cleanup();
    scheduleReconnect();
  };
};

const cleanup = () => {
  stopPing();
  if (ws) {
    ws.close();
    ws = null;
  }
};

const scheduleReconnect = () => {
  if (reconnectTimer) return;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connect();
  }, 3000);
};

// ---- PING / KEEP ALIVE ----
const startPing = () => {
  stopPing();
  pingTimer = setInterval(() => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'ping', ts: Date.now() }));
    }
  }, 25000); // 25 sec
};

const stopPing = () => {
  if (pingTimer) {
    clearInterval(pingTimer);
    pingTimer = null;
  }
};

// ---- APP STATE (BACKGROUND / FOREGROUND) ----
AppState.addEventListener('change', (nextState) => {
  if (appState.match(/inactive|background/) && nextState === 'active') {
    console.log('[WS] App foreground → reconnect');
    cleanup();
    connect();
  }
  appState = nextState;
});

// ---- PUBLIC API ----
export const connectWS = (onMessage: (data: any) => void) => {
  subscribers.add(onMessage);
  connect();
  console.log('[WS] subscriber added, count =', subscribers.size);
};

export const disconnectWS = (onMessage?: (data: any) => void) => {
  if (onMessage) {
    subscribers.delete(onMessage);
    console.log('[WS] subscriber removed, count =', subscribers.size);
  }

  if (subscribers.size === 0) {
    console.log('[WS] no subscribers → closing');
    cleanup();
  }
};
