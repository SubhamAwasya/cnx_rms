// import { WebSocketServer } from 'ws';

// export default class WebSocketService {
//   constructor() {
//     this.wss = null;
//     this.clients = new Set();
//   }

//   init(server) {
//     if (this.wss) {
//       console.warn('WebSocket server already initialized');
//       return;
//     }

//     this.wss = new WebSocketServer({ 
//       noServer: true 
//     });

//     // Handle HTTP server upgrade
//     server.on('upgrade', (request, socket, head) => {
//       this.wss.handleUpgrade(request, socket, head, (ws) => {
//         this.wss.emit('connection', ws, request);
//       });
//     });

//     this.wss.on('connection', (ws) => {
//       this.clients.add(ws);
      
//       ws.on('close', () => {
//         this.clients.delete(ws);
//       });

//       ws.on('error', (error) => {
//         console.error('WebSocket error:', error);
//       });
//     });

//     console.log('WebSocket server initialized');
//   }
//   // In your WebSocketService class in the backend
//   broadcastPumpData(imei, data) {
//     const message = {
//       type: 'pump-data',
//       data: {
//         ...data,
//         imei // Include the IMEI in the broadcast
//       }
//     };
    
//     this.broadcast(message);
//   }

//   // In your MQTTConsumer's handleData method:
//   async handleData(topic, payload) {
//     try {
//       const imei = this.extractImeiFromTopic(topic);
      
//       // ... your existing data processing code ...
      
//       // Broadcast to WebSocket clients
//       this.wsService.broadcastPumpData(imei, {
//         ...pumpData.toObject(), // Convert Mongoose document to plain object
//         timestamp: pumpData.timestamp.toISOString()
//       });
      
//     } catch (error) {
//       console.error(`Error processing data from ${topic}:`, error);
//     }
//   }

//   broadcast(type, data) {
//     const message = JSON.stringify({ type, data });
//     this.clients.forEach(client => {
//       if (client.readyState === 1) { // 1 = OPEN
//         client.send(message);
//       }
//     });
//   }
// }

// websocket.js

import { WebSocketServer } from 'ws';

export default class WebSocketService {
  constructor() {
    this.wss = null;
    this.clients = new Set();
    this.heartbeatInterval = null;
  }

  init(server) {
    if (this.wss) {
      console.warn('WebSocket server already initialized');
      return;
    }

    this.wss = new WebSocketServer({ noServer: true });

    // Handle HTTP server upgrade
    server.on('upgrade', (request, socket, head) => {
      this.wss.handleUpgrade(request, socket, head, (ws) => {
        this.wss.emit('connection', ws, request);
      });
    });

    // ---- Connection handling ----
    this.wss.on('connection', (ws) => {
      ws.isAlive = true;
      this.clients.add(ws);

      // pong from client
      ws.on('pong', () => {
        ws.isAlive = true;
      });

      // frontend ping → backend pong
      ws.on('message', (msg) => {
        try {
          const data = JSON.parse(msg.toString());
          if (data.type === 'ping') {
            ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
          }
        } catch {
          // ignore non-json
        }
      });

      ws.on('close', () => {
        this.clients.delete(ws);
      });

      ws.on('error', (err) => {
        console.error('WebSocket error:', err);
        this.clients.delete(ws);
      });
    });

    // ---- HEARTBEAT ( MOST IMPORTANT FIX) ----
    if (!this.heartbeatInterval) {
      this.heartbeatInterval = setInterval(() => {
        this.clients.forEach((ws) => {
          if (ws.isAlive === false) {
            ws.terminate();
            this.clients.delete(ws);
            return;
          }

          ws.isAlive = false;
          try {
            ws.ping();
          } catch {
            ws.terminate();
            this.clients.delete(ws);
          }
        });
      }, 30000); // 30 seconds
    }

    console.log('WebSocket server initialized with heartbeat');
  }

  // ---- Broadcast helper ----
  broadcast(type, data) {
    const message = JSON.stringify({ type, data });
    this.clients.forEach((client) => {
      if (client.readyState === 1) {
        client.send(message);
      }
    });
  }
}
