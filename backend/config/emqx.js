// // emqx.js
// import mqtt from 'mqtt';
// import env from './env.js';

// export default class EMQXClient {
//   constructor() {
//     this.client = null;
//     this.subscriptions = new Map();
//   }

//   connect() {
//     return new Promise((resolve, reject) => {
//       this.client = mqtt.connect(env.EMQX_URL, {
//         username: env.EMQX_USERNAME,
//         password: env.EMQX_PASSWORD,
//         clientId: `backend_${Math.random().toString(16).substr(2, 8)}`,
//         clean: true,
//         connectTimeout: 10000, // Increased to 10 seconds
//         reconnectPeriod: 2000, // Try to reconnect every 2 seconds
//       },    
//     );

//       this.client.on('connect', () => {
//         console.log('Connected to EMQX broker');
//         resolve(this.client);
//       });

//       this.client.on('error', (error) => {
//         console.error('EMQX connection error:', error);
//         reject(error);
//       });

//       this.client.on('offline', () => {
//         console.log('EMQX client offline');
//       });

//       this.client.on('reconnect', () => {
//         console.log('Reconnecting to EMQX...');
//       });
//     });
//   }

//   subscribe(topic, callback) {
//     this.client.subscribe(topic, { qos: 1 }, (err) => {
//       if (err) {
//         console.error(`Subscription error for ${topic}:`, err);
//         return;
//       }
//       console.log(`Subscribed to ${topic}`);
//       this.subscriptions.set(topic, callback);
//     });
//   }

//   publish(topic, message) {
//     try {
//       this.client.publish(topic, JSON.stringify(message), { qos: 1 }, (err) => {
//         if (err) {
//           console.error(`Publish error for ${topic}:`, err);
//         throw err;
//         }
//       });
//     } catch (error) {
//       console.error(`Failed to publish to ${topic}:`, error);
//       throw error;
//     }
//   }

// handleIncomingMessages() {
//     this.client.on('message', (topic, message) => {
//         const callback = this.subscriptions.get(topic);
//         if (callback) {
//             try {
//                 let messageStr = message.toString().replace(/[\x00-\x1F\x7F-\x9F]/g, '');
//                 const payload = JSON.parse(messageStr);
                
//                 // More robust NaN handling for all numeric fields
//                 const numericFields = ['load', 'voltage', 'current']; // add other numeric fields here
//                 numericFields.forEach(field => {
//                     if (payload[field] !== undefined && payload[field] !== null) {
//                         // Convert to number first
//                         const numValue = Number(payload[field]);
//                         // Check if the conversion resulted in NaN
//                         payload[field] = isNaN(numValue) ? null : numValue;
//                     }
//                 });
                
//                 callback(topic, payload);
//             } catch (error) {
//                 console.error(`Error processing message from ${topic}:`, error);
//                 console.error('Raw message content:', message.toString());
                
//                 callback(topic, { 
//                     error: 'Invalid message format', 
//                     details: error.message,
//                     raw: message.toString() 
//                 });
//             }
//         }
//     });
// }

//   publish(topic, message) {
//     this.client.publish(topic, JSON.stringify(message), { qos: 1 }, (err) => {
//       if (err) {
//         console.error(`Publish error for ${topic}:`, err);
//       }
//     });
//   }

//   disconnect() {
//     if (this.client) {
//       this.client.end();
//     }
//   }
// }

// emqx.js
import mqtt from 'mqtt';
import env from './env.js';

export default class EMQXClient {
  constructor() {
    this.client = null;
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.client = mqtt.connect(env.EMQX_URL, {
        username: env.EMQX_USERNAME,
        password: env.EMQX_PASSWORD,
        clientId: `backend_${Math.random().toString(16).substr(2, 8)}`,
        // clean: true,
        clean: false,
        reconnectPeriod: 2000,
      });

      this.client.on('connect', () => {
        console.log('Connected to EMQX');
        resolve(this.client);
      });

      this.client.on('error', reject);
    });
  }

  subscribe(topic) {
    this.client.subscribe(topic, { qos: 1 });
    console.log('Subscribed:', topic);
  }

  handleIncomingMessages(dispatcher) {
    this.client.on('message', (topic, message) => {
      try {
        const payload = JSON.parse(message.toString());
        dispatcher(topic, payload); 
      } catch (e) {
        console.error('MQTT parse error', e);
      }
    });
  }

  publish(topic, message) {
    this.client.publish(topic, JSON.stringify(message), { qos: 1 });
  }
}

