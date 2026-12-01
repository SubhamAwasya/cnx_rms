// class WebSocketService {
//   constructor() {
//     this.socket = null;
//     this.subscriptions = {};
//     this.reconnectAttempts = 0;
//     this.maxReconnectAttempts = 5;
//     this.reconnectInterval = 3000;
//     this.isConnected = false;
//     this.pendingMessages = [];
//     this.connectionCheckInterval = null;
//     this.connectionId = null;
//     this.messageQueue = {};
//     this.deviceSpecificHandlers = {};
//     this.connectionTimeout = 10000; // 10 seconds connection timeout
//     this.pingInterval = 15000; // 15 seconds ping interval
//     this.pingIntervalId = null;
//     this.lastActivity = null;
//   }

//   generateConnectionId() {
//     return 'ws-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
//   }

//   connect() {
//     if (this.isConnected) {
//       console.log('WebSocket already connected');
//       return;
//     }

//     // Generate a new connection ID for this session
//     this.connectionId = this.generateConnectionId();
//     console.log(`Initiating WebSocket connection [${this.connectionId}]`);

//     const protocol = window.location.protocol === 'https:' ? 'wss://' : 'ws://';
//     // Use environment variables or config for URLs in production
//     const wsUrl = import.meta.env.VITE_APP_DEVSERVER === 'true' 
//       ? 'ws://128.185.150.51:3000/ws'
//       : `${protocol}${window.location.host}/ws`;      
//     // Clear any existing connection
//     this.cleanup();

//     try {
//       this.socket = new WebSocket(wsUrl);
//       this.lastActivity = Date.now();

//       // Set up connection timeout
//       const connectionTimer = setTimeout(() => {
//         if (!this.isConnected) {
//           console.error('WebSocket connection timed out');
//           this.handleDisconnection();
//         }
//       }, this.connectionTimeout);

//       this.socket.onopen = () => {
//         clearTimeout(connectionTimer);
//         console.log(`WebSocket connected [${this.connectionId}]`);
//         this.isConnected = true;
//         this.reconnectAttempts = 0;
//         this.startConnectionMonitoring();
//         this.startPingInterval();
//         this.flushPendingMessages();
//         this.notifyConnectionChange(true);
//       };

//       this.socket.onmessage = (event) => {
//         this.lastActivity = Date.now();
//         try {
//           const message = JSON.parse(event.data);
//           // Handle ping/pong messages internally
//           if (message.type === 'pong') {
//             return;
//           }
//           this.handleIncomingMessage(message);
//         } catch (error) {
//           console.error('Error parsing WebSocket message:', error);
//         }
//       };

//       this.socket.onclose = (event) => {
//         clearTimeout(connectionTimer);
//         console.log(`WebSocket disconnected [${this.connectionId}]. Code: ${event.code}, Reason: ${event.reason}`);
//         this.handleDisconnection();
//       };

//       this.socket.onerror = (error) => {
//         clearTimeout(connectionTimer);
//         console.error(`WebSocket error [${this.connectionId}]:`, error);
//         this.handleDisconnection();
//       };
//     } catch (error) {
//       console.error('WebSocket initialization error:', error);
//       this.handleDisconnection();
//     }
//   }

//   handleDisconnection() {
//     if (!this.isConnected) return;

//     this.isConnected = false;
//     this.stopConnectionMonitoring();
//     this.stopPingInterval();
//     this.notifyConnectionChange(false);
//     this.cleanup();
//     this.attemptReconnect();
//   }

//   startConnectionMonitoring() {
//     this.stopConnectionMonitoring();
//     this.connectionCheckInterval = setInterval(() => {
//       // Check if we've had recent activity
//       const timeSinceLastActivity = Date.now() - this.lastActivity;
//       if (timeSinceLastActivity > this.pingInterval * 2) {
//         console.log('No recent activity - assuming connection dead');
//         this.handleDisconnection();
//         return;
//       }

//       if (!this.isConnected || !this.socket || this.socket.readyState !== WebSocket.OPEN) {
//         console.log('Connection monitoring detected issue - reconnecting');
//         this.handleDisconnection();
//       }
//     }, 5000);
//   }

//   startPingInterval() {
//     this.stopPingInterval();
//     this.pingIntervalId = setInterval(() => {
//       if (this.isConnected && this.socket && this.socket.readyState === WebSocket.OPEN) {
//         try {
//           this.socket.send(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
//         } catch (error) {
//           console.error('Error sending ping:', error);
//           this.handleDisconnection();
//         }
//       }
//     }, this.pingInterval);
//   }

//   stopPingInterval() {
//     if (this.pingIntervalId) {
//       clearInterval(this.pingIntervalId);
//       this.pingIntervalId = null;
//     }
//   }

//   stopConnectionMonitoring() {
//     if (this.connectionCheckInterval) {
//       clearInterval(this.connectionCheckInterval);
//       this.connectionCheckInterval = null;
//     }
//   }

//   attemptReconnect() {
//     if (this.reconnectAttempts < this.maxReconnectAttempts) {
//       this.reconnectAttempts++;
//       const delay = this.reconnectInterval * Math.pow(1.5, this.reconnectAttempts - 1); // Exponential backoff
//       console.log(`Attempting to reconnect in ${delay}ms (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

//       setTimeout(() => {
//         this.connect();
//       }, delay);
//     } else {
//       console.error('Max reconnection attempts reached');
//       this.stopConnectionMonitoring();
//       this.notifyConnectionChange(false, true); // Notify with permanent failure
//     }
//   }

//   cleanup() {
//     if (this.socket) {
//       // Remove all event listeners to prevent memory leaks
//       this.socket.onopen = null;
//       this.socket.onmessage = null;
//       this.socket.onclose = null;
//       this.socket.onerror = null;

//       // Close if not already closed
//       if (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING) {
//         this.socket.close();
//       }

//       this.socket = null;
//     }
//   }

//   flushPendingMessages() {
//     while (this.pendingMessages.length > 0 && this.isConnected) {
//       const message = this.pendingMessages.shift();
//       this.send(message);
//     }
//   }

//   handleIncomingMessage(message) {
//     const { type, data, deviceId } = message;

//     // First check for device-specific handlers
//     if (deviceId && this.deviceSpecificHandlers[deviceId] && this.deviceSpecificHandlers[deviceId][type]) {
//       const callbacks = [...this.deviceSpecificHandlers[deviceId][type]];
//       callbacks.forEach(callback => {
//         try {
//           callback(data, deviceId);
//         } catch (error) {
//           console.error(`Error in device-specific (${deviceId}) WebSocket callback:`, error);
//         }
//       });
//     }

//     // Then check for global subscriptions
//     if (this.subscriptions[type]) {
//       const callbacks = [...this.subscriptions[type]];
//       callbacks.forEach(callback => {
//         try {
//           callback(data, deviceId);
//         } catch (error) {
//           console.error('Error in WebSocket callback:', error);
//         }
//       });
//     }
//   }

//   subscribe(eventType, callback) {
//     if (!this.subscriptions[eventType]) {
//       this.subscriptions[eventType] = [];
//     }

//     if (!this.subscriptions[eventType].includes(callback)) {
//       this.subscriptions[eventType].push(callback);
//       console.log(`Subscribed to ${eventType}. Total subscribers:`, this.subscriptions[eventType].length);
//     }

//     if (!this.isConnected) {
//       this.connect();
//     }
//   }

//   subscribeToDevice(deviceId, eventType, callback) {
//     if (!this.deviceSpecificHandlers[deviceId]) {
//       this.deviceSpecificHandlers[deviceId] = {};
//     }

//     if (!this.deviceSpecificHandlers[deviceId][eventType]) {
//       this.deviceSpecificHandlers[deviceId][eventType] = [];
//     }

//     if (!this.deviceSpecificHandlers[deviceId][eventType].includes(callback)) {
//       this.deviceSpecificHandlers[deviceId][eventType].push(callback);
//       console.log(`Subscribed to ${eventType} for device ${deviceId}`);
//     }

//     if (!this.isConnected) {
//       this.connect();
//     }
//   }

//   unsubscribe(eventType, callback) {
//     if (this.subscriptions[eventType]) {
//       this.subscriptions[eventType] = this.subscriptions[eventType].filter(
//         cb => cb !== callback
//       );
//       console.log(`Unsubscribed from ${eventType}. Remaining subscribers:`, this.subscriptions[eventType].length);
//     }
//   }

//   unsubscribeFromDevice(deviceId, eventType, callback) {
//     if (this.deviceSpecificHandlers[deviceId] && this.deviceSpecificHandlers[deviceId][eventType]) {
//       this.deviceSpecificHandlers[deviceId][eventType] = 
//         this.deviceSpecificHandlers[deviceId][eventType].filter(cb => cb !== callback);
//       console.log(`Unsubscribed from ${eventType} for device ${deviceId}`);
//     }
//   }

//   broadcast(eventType, data, deviceId = null) {
//     const message = { type: eventType, data };
//     if (deviceId) {
//       message.deviceId = deviceId;
//     }
//     this.send(message);
//   }

//   send(message) {
//     if (!message.type) {
//       console.error('WebSocket messages must have a type property');
//       return;
//     }

//     if (this.isConnected && this.socket && this.socket.readyState === WebSocket.OPEN) {
//       try {
//         this.socket.send(JSON.stringify(message));
//         this.lastActivity = Date.now();
//       } catch (error) {
//         console.error('Error sending WebSocket message:', error);
//         this.pendingMessages.push(message);
//         this.handleDisconnection();
//       }
//     } else {
//       console.warn('Queueing message for later delivery');
//       this.pendingMessages.push(message);
//       if (!this.isConnected) {
//         this.connect();
//       }
//     }
//   }

//   notifyConnectionChange(isConnected, isPermanentFailure = false) {
//     if (this.subscriptions['connection-change']) {
//       const callbacks = [...this.subscriptions['connection-change']];
//       callbacks.forEach(callback => {
//         try {
//           callback({ isConnected, isPermanentFailure });
//         } catch (error) {
//           console.error('Error in connection change callback:', error);
//         }
//       });
//     }
//   }

//   disconnect() {
//     console.log(`Intentionally disconnecting WebSocket [${this.connectionId}]`);
//     this.stopConnectionMonitoring();
//     this.stopPingInterval();
//     this.reconnectAttempts = this.maxReconnectAttempts; // Prevent auto-reconnect
//     this.cleanup();
//     this.isConnected = false;
//     this.notifyConnectionChange(false);
//   }

//   getConnectionState() {
//     return this.isConnected && this.socket && this.socket.readyState === WebSocket.OPEN;
//   }

//   // For IoT-specific functionality
//   sendDeviceCommand(deviceId, command, payload = {}) {
//     this.send({
//       type: 'device-command',
//       deviceId,
//       command,
//       payload,
//       timestamp: Date.now()
//     });
//   }

//   requestDeviceStatus(deviceId) {
//     this.send({
//       type: 'status-request',
//       deviceId,
//       timestamp: Date.now()
//     });
//   }
// }

// // Singleton instance
// const webSocketService = new WebSocketService();

// // Optional: Auto-connect when imported (remove if you want manual control)
// if (typeof window !== 'undefined') {
//   // Delay initial connection to prevent connection storms when multiple components load
//   setTimeout(() => {
//     if (!webSocketService.getConnectionState()) {
//       webSocketService.connect();
//     }
//   }, 100);
// }

// export default webSocketService;


class WebSocketService {
  constructor() {
    this.socket = null;
    this.subscriptions = {};
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectInterval = 3000;
    this.isConnected = false;
    this.pendingMessages = [];
    this.connectionCheckInterval = null;
    this.connectionId = null;
    this.messageQueue = {};
    this.deviceSpecificHandlers = {};
    this.connectionTimeout = 10000; // 10 seconds connection timeout
    this.pingInterval = 15000; // 15 seconds ping interval
    this.pingIntervalId = null;
    this.lastActivity = null;
  }

  generateConnectionId() {
    return 'ws-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  }
   connect() {
    // don't connect if already connected
    if (this.isConnected) {
      console.log('WebSocket already connected');
      return;
    }

    // don't start a new connection while one is already in progress
    if (this._isConnecting || (this.socket && this.socket.readyState === WebSocket.CONNECTING)) {
      console.log('WebSocket already connecting/connected');
      return;
    }

    // reset user-initiated disconnect flag (we're trying to connect)
    this.userInitiatedDisconnect = false;

    // Generate a new connection ID for this session
    this.connectionId = this.generateConnectionId();
    console.log(`Initiating WebSocket connection [${this.connectionId}]`);

    // Build ws URL:
    const isDev = import.meta.env.VITE_APP_DEVSERVER === 'true';
    const devWsHost = import.meta.env.VITE_DEV_WS_HOST || 'ws://128.185.150.51:3003';
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = import.meta.env.VITE_WS_URL || (isDev ? `${devWsHost}/ws` : `${protocol}//${window.location.host}/ws`);

    // Clear any existing connection
    this.cleanup();

    try {
      this._isConnecting = true;
      this.socket = new WebSocket(wsUrl);
      this.lastActivity = Date.now();

      let connectionTimer = setTimeout(() => {
        if (!this.isConnected) {
          console.error('WebSocket connection timed out');
          try { this.socket.close(); } catch (e) {}
          this._isConnecting = false;
          this.handleDisconnection();
        }
      }, this.connectionTimeout);

      this.socket.onopen = () => {
        if (connectionTimer) { clearTimeout(connectionTimer); connectionTimer = null; }
        this._isConnecting = false;
        console.log(`WebSocket connected [${this.connectionId}] -> ${wsUrl}`);
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.startConnectionMonitoring();
        this.startPingInterval();
        this.flushPendingMessages();
        this.notifyConnectionChange(true);
      };

      this.socket.onmessage = (event) => {
        this.lastActivity = Date.now();
        try {
          const message = JSON.parse(event.data);
          if (message && message.type === 'pong') return;
          this.handleIncomingMessage(message);
        } catch (error) {
          console.warn('Non-JSON WebSocket message received:', event.data);
        }
      };

      this.socket.onclose = (event) => {
        if (connectionTimer) { clearTimeout(connectionTimer); connectionTimer = null; }
        console.log(`WebSocket disconnected [${this.connectionId}]. Code: ${event?.code}, Reason: ${event?.reason || ''}`);
        // If user explicitly disconnected, don't auto-reconnect
        if (this.userInitiatedDisconnect) {
          this._isConnecting = false;
          this.isConnected = false;
          this.cleanup();
          this.notifyConnectionChange(false);
          return;
        }
        this.handleDisconnection();
      };

      this.socket.onerror = (error) => {
        if (connectionTimer) { clearTimeout(connectionTimer); connectionTimer = null; }
        console.error(`WebSocket error [${this.connectionId}]:`, error);
        // bubble to same disconnection handler
        this.handleDisconnection();
      };
    } catch (error) {
      console.error('WebSocket initialization error:', error);
      this._isConnecting = false;
      this.handleDisconnection();
    }
  }


  // NOTE: removed early return so disconnection handling always proceeds
  handleDisconnection() {
    // Mark disconnected immediately so state is correct
    this.isConnected = false;

    // stop monitoring/pings before cleanup so timers don't trigger during reconnect
    this.stopConnectionMonitoring();
    this.stopPingInterval();

    // notify listeners that connection is down
    this.notifyConnectionChange(false);

    // cleanup socket resources (will also close if still open)
    this.cleanup();

    // attempt reconnect unless max attempts reached
    this.attemptReconnect();
  }

  startConnectionMonitoring() {
    this.stopConnectionMonitoring();
    this.connectionCheckInterval = setInterval(() => {
      // Check if we've had recent activity
      const timeSinceLastActivity = Date.now() - (this.lastActivity || 0);
      if (timeSinceLastActivity > this.pingInterval * 2) {
        console.log('No recent activity - assuming connection dead');
        this.handleDisconnection();
        return;
      }

      if (!this.isConnected || !this.socket || this.socket.readyState !== WebSocket.OPEN) {
        console.log('Connection monitoring detected issue - reconnecting');
        this.handleDisconnection();
      }
    }, 5000);
  }

  startPingInterval() {
    this.stopPingInterval();
    this.pingIntervalId = setInterval(() => {
      if (this.isConnected && this.socket && this.socket.readyState === WebSocket.OPEN) {
        try {
          this.socket.send(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
        } catch (error) {
          console.error('Error sending ping:', error);
          this.handleDisconnection();
        }
      }
    }, this.pingInterval);
  }

  stopPingInterval() {
    if (this.pingIntervalId) {
      clearInterval(this.pingIntervalId);
      this.pingIntervalId = null;
    }
  }

  stopConnectionMonitoring() {
    if (this.connectionCheckInterval) {
      clearInterval(this.connectionCheckInterval);
      this.connectionCheckInterval = null;
    }
  }

  attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.max(1000, Math.round(this.reconnectInterval * Math.pow(1.5, this.reconnectAttempts - 1))); // Exponential backoff, min 1s
      console.log(`Attempting to reconnect in ${delay}ms (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

      setTimeout(() => {
        // Only try to connect if there's no active connecting socket
        if (!this.socket || this.socket.readyState === WebSocket.CLOSED || this.socket.readyState === WebSocket.CLOSING) {
          this.connect();
        } else {
          console.log('Skipping reconnect because socket is in state', this.socket.readyState);
        }
      }, delay);
    } else {
      console.error('Max reconnection attempts reached');
      this.stopConnectionMonitoring();
      this.notifyConnectionChange(false, true); // Notify with permanent failure
    }
  }

  cleanup() {
    if (this.socket) {
      // Remove all event listeners
      try {
        this.socket.onopen = null;
        this.socket.onmessage = null;
        this.socket.onclose = null;
        this.socket.onerror = null;
      } catch (e) { /* ignore */ }

      // Close if not already closed
      try {
        if (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING) {
          this.socket.close();
        }
      } catch (e) { /* ignore */ }

      this.socket = null;
    }
  }

  flushPendingMessages() {
    while (this.pendingMessages.length > 0 && this.isConnected) {
      const message = this.pendingMessages.shift();
      this.send(message);
    }
  }

  handleIncomingMessage(message) {
    const { type, data, deviceId } = message;

    // First check for device-specific handlers
    if (deviceId && this.deviceSpecificHandlers[deviceId] && this.deviceSpecificHandlers[deviceId][type]) {
      const callbacks = [...this.deviceSpecificHandlers[deviceId][type]];
      callbacks.forEach(callback => {
        try {
          callback(data, deviceId);
        } catch (error) {
          console.error(`Error in device-specific (${deviceId}) WebSocket callback:`, error);
        }
      });
    }

    // Then check for global subscriptions
    if (this.subscriptions[type]) {
      const callbacks = [...this.subscriptions[type]];
      callbacks.forEach(callback => {
        try {
          callback(data, deviceId);
        } catch (error) {
          console.error('Error in WebSocket callback:', error);
        }
      });
    }
  }

  subscribe(eventType, callback) {
    if (!this.subscriptions[eventType]) {
      this.subscriptions[eventType] = [];
    }

    if (!this.subscriptions[eventType].includes(callback)) {
      this.subscriptions[eventType].push(callback);
      console.log(`Subscribed to ${eventType}. Total subscribers:`, this.subscriptions[eventType].length);
    }

    if (!this.isConnected) {
      this.connect();
    }
  }

  subscribeToDevice(deviceId, eventType, callback) {
    if (!this.deviceSpecificHandlers[deviceId]) {
      this.deviceSpecificHandlers[deviceId] = {};
    }

    if (!this.deviceSpecificHandlers[deviceId][eventType]) {
      this.deviceSpecificHandlers[deviceId][eventType] = [];
    }

    if (!this.deviceSpecificHandlers[deviceId][eventType].includes(callback)) {
      this.deviceSpecificHandlers[deviceId][eventType].push(callback);
      console.log(`Subscribed to ${eventType} for device ${deviceId}`);
    }

    if (!this.isConnected) {
      this.connect();
    }
  }

  unsubscribe(eventType, callback) {
    if (this.subscriptions[eventType]) {
      this.subscriptions[eventType] = this.subscriptions[eventType].filter(
        cb => cb !== callback
      );
      console.log(`Unsubscribed from ${eventType}. Remaining subscribers:`, this.subscriptions[eventType].length);
    }
  }

  unsubscribeFromDevice(deviceId, eventType, callback) {
    if (this.deviceSpecificHandlers[deviceId] && this.deviceSpecificHandlers[deviceId][eventType]) {
      this.deviceSpecificHandlers[deviceId][eventType] =
        this.deviceSpecificHandlers[deviceId][eventType].filter(cb => cb !== callback);
      console.log(`Unsubscribed from ${eventType} for device ${deviceId}`);
    }
  }

  broadcast(eventType, data, deviceId = null) {
    const message = { type: eventType, data };
    if (deviceId) {
      message.deviceId = deviceId;
    }
    this.send(message);
  }

  send(message) {
    if (!message.type) {
      console.error('WebSocket messages must have a type property');
      return;
    }

    if (this.isConnected && this.socket && this.socket.readyState === WebSocket.OPEN) {
      try {
        this.socket.send(JSON.stringify(message));
        this.lastActivity = Date.now();
      } catch (error) {
        console.error('Error sending WebSocket message:', error);
        this.pendingMessages.push(message);
        this.handleDisconnection();
      }
    } else {
      console.warn('Queueing message for later delivery');
      this.pendingMessages.push(message);
      if (!this.isConnected) {
        this.connect();
      }
    }
  }

  notifyConnectionChange(isConnected, isPermanentFailure = false) {
    if (this.subscriptions['connection-change']) {
      const callbacks = [...this.subscriptions['connection-change']];
      callbacks.forEach(callback => {
        try {
          callback({ isConnected, isPermanentFailure });
        } catch (error) {
          console.error('Error in connection change callback:', error);
        }
      });
    }
  }

  disconnect() {
    console.log(`Intentionally disconnecting WebSocket [${this.connectionId}]`);
    this.userInitiatedDisconnect = true;
    this.stopConnectionMonitoring();
    this.stopPingInterval();
    this.reconnectAttempts = this.maxReconnectAttempts; // Prevent auto-reconnect
    this.cleanup();
    this.isConnected = false;
    this._isConnecting = false;
    this.notifyConnectionChange(false);
  }


  getConnectionState() {
    return this.isConnected && this.socket && this.socket.readyState === WebSocket.OPEN;
  }

  // For IoT-specific functionality
  sendDeviceCommand(deviceId, command, payload = {}) {
    this.send({
      type: 'device-command',
      deviceId,
      command,
      payload,
      timestamp: Date.now()
    });
  }

  requestDeviceStatus(deviceId) {
    this.send({
      type: 'status-request',
      deviceId,
      timestamp: Date.now()
    });
  }
}

// Singleton instance
const webSocketService = new WebSocketService();

// Optional: Auto-connect when imported (remove if you want manual control)
if (typeof window !== 'undefined') {
  // Delay initial connection to prevent connection storms when multiple components load
  setTimeout(() => {
    if (!webSocketService.getConnectionState()) {
      webSocketService.connect();
    }
  }, 100);
}

export default webSocketService;
