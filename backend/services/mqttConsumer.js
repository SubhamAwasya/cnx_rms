// // import EMQXClient from '../config/emqx.js';
// // import env from '../config/env.js';
// // import Device from '../models/Device.js';
// // import PumpData from '../models/PumpData.js';
// // import PumpHistoryDataModel from '../models/PumpHistoryData.js';
// // import FaultyDeviceData from '../models/FaultyDeviceData.js';
// // import DeviceStatusService from './deviceStatus.js';
// // import WebSocketService from './websocket.js';

// // export default class MQTTConsumer {
// //   constructor() {
// //     this.changeStream = null;
// //     this.emqxClient = new EMQXClient();
// //     this.wsService = new WebSocketService();
// //     this.deviceStatusService = new DeviceStatusService();
// //     this.devices = new Map();
// //     this.publishIntervals = new Map();
// //     this.subscribedDevices = new Set();
// //     this.pollingInterval = null;
// //   }

// //   async init(server) {
// //     try {
// //       // Initialize WebSocket first
// //       this.wsService.init(server);

// //       // Connect to MQTT
// //       await this.emqxClient.connect();

// //       // Start polling for new devices
// //       this.startDevicePolling();

// //       //add pump history data
// //       this.emqxClient.handleIncomingMessages();

// //       // Start handling incoming messages
// //       // Subscribe to topics
// //       this.subscribeToTopics();


// //       console.log('MQTT Consumers and WebSocket server started successfully');
// //     } catch (error) {
// //       console.error('Failed to initialize services:', error);
// //       throw error;
// //     }
// //   }


// //   // Start polling for new devices
// //   startDevicePolling(intervalMs = 30000) { // Check every 30 seconds
// //     this.pollingInterval = setInterval(async () => {
// //       try {
// //         await this.checkForNewDevices();
// //       } catch (error) {
// //         console.error('Error checking for new devices:', error);
// //       }
// //     }, intervalMs);

// //     // Also check immediately on startup
// //     this.checkForNewDevices();
// //   }

// //   // Stop polling
// //   stopDevicePolling() {
// //     if (this.pollingInterval) {
// //       clearInterval(this.pollingInterval);
// //       this.pollingInterval = null;
// //     }
// //   }

// //   // Check for new devices and subscribe to them
// //   async checkForNewDevices() {
// //     try {
// //       const currentDevices = (await Device.find().select('imei')).map(device => device.imei);

// //       // Find devices that haven't been subscribed to yet
// //       const newDevices = currentDevices.filter(imei => !this.subscribedDevices.has(imei));

// //       if (newDevices.length > 0) {
// //         console.log(`Found ${newDevices.length} new devices to subscribe to:`, newDevices);

// //         for (const imei of newDevices) {
// //           await this.subscribeToDevice(imei);
// //           this.subscribedDevices.add(imei);
// //         }
// //       }
// //     } catch (error) {
// //       console.error('Error checking for new devices:', error);
// //     }
// //   }

// //   // Subscribe to a single device
// //   async subscribeToDevice(imei) {
// //     const topics = {
// //       heartbeat: `iiot-1/standalonesolarpump/${imei}/heartbeat/pub`,
// //       data: `iiot-1/standalonesolarpump/${imei}/data/pub`,
// //       onDemand: `iiot-1/standalonesolarpump/${imei}/ondemand/pub`,
// //       config: `iiot-1/standalonesolarpump/${imei}/config/pub`
// //     };

// //     // Register handlers for each topic
// //     this.registerHandler(topics.onDemand, this.handleOnDemandData.bind(this));
// //     this.registerHandler(topics.onDemand, this.forwardToWebSocket.bind(this));

// //     this.registerHandler(topics.config, this.handleConfig.bind(this));
// //     this.registerHandler(topics.config, this.forwardToWebSocket.bind(this));

// //     this.registerHandler(topics.heartbeat, this.handleHeartbeat.bind(this));
// //     this.registerHandler(topics.data, this.handleData.bind(this));

// //     // Subscribe to topics with a single dispatcher
// //     try {
// //       this.emqxClient.subscribe(topics.onDemand, this.dispatchMessage.bind(this));
// //       this.emqxClient.subscribe(topics.config, this.dispatchMessage.bind(this));
// //       this.emqxClient.subscribe(topics.heartbeat, this.dispatchMessage.bind(this));
// //       this.emqxClient.subscribe(topics.data, this.dispatchMessage.bind(this));

// //       console.log(`Subscribed to topics for new device ${imei}`);
// //     } catch (error) {
// //       console.error(`Failed to subscribe to topics for new device ${imei}:`, error);
// //     }
// //   }


// //   topicHandlers = new Map();

// //   async subscribeToTopics() {
// //     const deviceData = (await Device.find().select('imei')).map(device => device.imei);
// //     for (const imei of deviceData) {
// //       const topics = {
// //         heartbeat: `iiot-1/standalonesolarpump/${imei}/heartbeat/pub`,
// //         data: `iiot-1/standalonesolarpump/${imei}/data/pub`,
// //         onDemand: `iiot-1/standalonesolarpump/${imei}/ondemand/pub`,
// //         config: `iiot-1/standalonesolarpump/${imei}/config/pub`
// //       };

// //       // Register handlers for each topic
// //       this.registerHandler(topics.onDemand, this.handleOnDemandData.bind(this));
// //       this.registerHandler(topics.onDemand, this.forwardToWebSocket.bind(this));

// //       this.registerHandler(topics.config, this.handleConfig.bind(this));
// //       this.registerHandler(topics.config, this.forwardToWebSocket.bind(this));

// //       this.registerHandler(topics.heartbeat, this.handleHeartbeat.bind(this));
// //       this.registerHandler(topics.data, this.handleData.bind(this));

// //       // Subscribe to topics with a single dispatcher
// //       try {
// //         this.emqxClient.subscribe(topics.onDemand, this.dispatchMessage.bind(this));
// //         this.emqxClient.subscribe(topics.config, this.dispatchMessage.bind(this));
// //         this.emqxClient.subscribe(topics.heartbeat, this.dispatchMessage.bind(this));
// //         this.emqxClient.subscribe(topics.data, this.dispatchMessage.bind(this));

// //         console.log(`Subscribed to topics for device ${imei}`);
// //       } catch (error) {
// //         console.error(`Failed to subscribe to topics for device ${imei}:`, error);
// //       }
// //     }
// //   }

// //   // Register multiple handlers for a topic
// //   registerHandler(topic, handler) {
// //     if (!this.topicHandlers.has(topic)) {
// //       this.topicHandlers.set(topic, []);
// //     }
// //     this.topicHandlers.get(topic).push(handler);
// //   }

// //   // Dispatch message to all registered handlers
// //   dispatchMessage(topic, payload) {
// //     if (this.topicHandlers.has(topic)) {
// //       const handlers = this.topicHandlers.get(topic);
// //       for (const handler of handlers) {
// //         try {
// //           handler(topic, payload);
// //         } catch (error) {
// //           console.error(`Error in handler for topic ${topic}:`, error);
// //         }
// //       }
// //     }
// //   }



// //   setupWebSocketServer(server) {
// //     this.wsService.init(server);

// //     // Send current device data to new clients
// //     this.wsService.onConnection((ws) => {
// //       this.devices.forEach((data, imei) => {
// //         ws.send(JSON.stringify({
// //           type: 'device_update',
// //           imei,
// //           data
// //         }));
// //       });
// //     });
// //   }

// //   forwardToWebSocket(topic, payload) {
// //     try {
// //       const imei = this.extractImeiFromTopic(topic);

// //       if (!payload || payload.IMEI !== imei) {
// //         console.warn(`IMEI mismatch in payload for ${imei}`);
// //         return;
// //       }

// //       // Forward the raw payload directly to WebSocket
// //       this.wsService.broadcast('pump-data', {
// //         imei,
// //         data: payload,
// //         timestamp: new Date().toISOString()
// //       });

// //       console.log(`Forwarded on-demand data to WebSocket for ${imei}`);
// //     } catch (error) {
// //       console.error('Error forwarding data to WebSocket:', error);
// //     }
// //   }

// //   async handleHeartbeat(topic, payload) {
// //     try {


// //       const imei = this.extractImeiFromTopic(topic);


// //       if (!payload || payload.IMEI !== imei) {
// //         console.warn(`IMEI mismatch or missing payload for ${imei}`);
// //         return;
// //       }

// //       // Store device data
// //       this.devices.set(imei, payload);

// //       const colorStatus = await this.deviceStatusService.updateDeviceStatus(imei, payload);

// //       this.wsService.broadcast('device-status', {
// //         imei,
// //         status: payload.ONLINE === 1 ? 'online' : 'offline',
// //         colorStatus,
// //         location: {
// //           lat: payload.LAT,
// //           lng: payload.LONG
// //         },
// //         rssi: payload.RSSI,
// //         timestamp: payload.TIMESTAMP
// //       });
// //     } catch (error) {
// //       console.error(`Error processing heartbeat from ${topic}:`, error);
// //     }
// //   }


// //   async handleConfig(topic, payload) {
// //     try {
// //       const imei = this.extractImeiFromTopic(topic);

// //       if (!payload || !payload.timestamp) {
// //         console.warn(`Invalid payload or missing timestamp for ${imei}`);
// //         return;
// //       }

// //       // Standard keys that we always expect
// //       const standardKeys = ['timestamp', 'type', 'cmd', 'msgid', 'imei'];

// //       // Create formatted data with standard fields
// //       const formattedData = {
// //         imei: imei,
// //         timestamp: payload.timestamp,
// //         type: payload.type || 'config',
// //         command: payload.cmd || '',
// //         messageId: payload.msgid || ''
// //       };

// //       // Process all non-standard keys as parameters
// //       Object.keys(payload).forEach(key => {
// //         if (!standardKeys.includes(key.toLowerCase())) {
// //           const value = !isNaN(payload[key])
// //             ? parseFloat(payload[key])
// //             : payload[key];

// //           // Preserve original key case but ensure consistent format
// //           formattedData[key] = value;
// //         }
// //       });

// //       // Store device config data
// //       const deviceData = this.devices.get(imei) || {};
// //       this.devices.set(imei, {
// //         ...deviceData,
// //         config: formattedData
// //       });

// //       // Broadcast to WebSocket clients
// //       this.wsService.broadcast('device-config', formattedData);
// //       console.log('Broadcasted config data for', imei, 'with', Object.keys(formattedData).length - 4, 'parameters');

// //     } catch (error) {
// //       console.error(`Error processing config data from ${topic}:`, error);
// //     }
// //   }


// //   async handleOnDemandData(topic, payload) {
// //     try {
// //       const imei = this.extractImeiFromTopic(topic);

// //       if (!payload || payload.IMEI !== imei) {
// //         console.warn(`IMEI mismatch or missing payload for ${imei}`);
// //         return;
// //       }

// //       // Store device data
// //       this.devices.set(imei, payload);

// //       // Convert to the format expected by frontend
// //       const formattedData = {
// //         imei: payload.IMEI,
// //         timestamp: payload.TIMESTAMP,
// //         vd: parseInt(payload.VD),
// //         load: parseInt(payload.LOAD),
// //         maxIndex: parseInt(payload.MAXINDEX),
// //         index: parseInt(payload.INDEX),
// //         stInterval: parseInt(payload.STINTERVAL),
// //         msgId: payload.MSGID,
// //         date: payload.DATE,
// //         asn11: payload.ASN_11,
// //         potp: payload.POTP,
// //         cotp: payload.COTP,
// //         prunst1: payload.PRUNST1,
// //         popfreq1: parseFloat(payload.POPFREQ1),
// //         popi1: parseFloat(payload.POPI1),
// //         popv1: parseFloat(payload.POPV1),
// //         popkw1: parseFloat(payload.POPKW1),
// //         pdc1v1: parseFloat(payload.PDC1V1),
// //         pdc1i1: parseFloat(payload.PDC1I1),
// //         pdkwh1: parseFloat(payload.PDKWH1),
// //         ptotkwh1: parseFloat(payload.PTOTKWH1),
// //         popflw1: parseFloat(payload.POPFLW1),
// //         popdwd1: parseFloat(payload.POPDWD1),
// //         poptotwd1: parseFloat(payload.POPTOTWD1),
// //         pdhr1: parseFloat(payload.PDHR1),
// //         ptothr1: parseFloat(payload.PTOTHR1),
// //         smainver: parseFloat(payload.CMAINVER),
// //         sm66ver: parseFloat(payload.CNXVER),
// //         rpm: parseFloat(payload.CRPM),
// //         CFLTBIT: parseFloat(payload.CFLTBIT),
// //         invtemp: parseFloat(payload.SINVTEMP),
// //         hstemp: parseFloat(payload.CHSTEMP),
// //         sigstr: parseFloat(payload.CSIGSTR),
// //         gridvolt: parseFloat(payload.CGRIDVOLT),
// //         gridcurr: parseFloat(payload.CGRIDCURR),
// //         sdn11: payload.SDN_11,
// //         remark: payload.REMARK,
// //         location: {
// //           lat: parseFloat(payload.CLAT),
// //           lng: parseFloat(payload.CLONG)
// //         }
// //       };

// //       // Broadcast to WebSocket clients
// //       this.wsService.broadcast('pump-data', formattedData);
// //       console.log('Broadcasted on-demand data to clients for device', imei);
// //     } catch (error) {
// //       console.error(`Error processing on-demand data from ${topic}:`, error);
// //     }
// //   }


// //   async handleData(topic, payload) {

// //     try {
// //       // Helper function
// //       const safeNumber = (val, fallback = 0) => {
// //         const num = parseFloat(val);
// //         return isNaN(num) ? fallback : num;
// //       };
// //       const imei = this.extractImeiFromTopic(topic);

// //       if (!payload || payload.IMEI !== imei) {
// //         console.warn(`IMEI mismatch or missing payload for ${imei}`);
// //         return;
// //       }

// //       const FaultyCode = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024]
// //       const payloadFaultCode = safeNumber(payload.FAULTCODE);

// //       if (FaultyCode.includes(payloadFaultCode)) {
// //         const FaultyDeviceDataHistory = new FaultyDeviceData({
// //           imei,
// //           timestamp: new Date(payload.TIMESTAMP),
// //           payload,
// //           vd: safeNumber(payload.VD),
// //           load: safeNumber(payload.LOAD),
// //           popv1: safeNumber(payload.POPV1),
// //           popi1: safeNumber(payload.POPI1),
// //           popkw1: safeNumber(payload.POPKW1),
// //           pdkwh1: safeNumber(payload.PDKWH1),
// //           ptotkwh1: safeNumber(payload.PTOTKWH1),
// //           popflw1: safeNumber(payload.POPFLW1),
// //           rpm: safeNumber(payload.CRPM),
// //           invtemp: safeNumber(payload.SINVTEMP),
// //           hstemp: safeNumber(payload.CHSTEMP),
// //           sigstr: safeNumber(payload.CSIGSTR),
// //           gridvolt: safeNumber(payload.CGRIDVOLT),
// //           gridcurr: safeNumber(payload.CGRIDCURR),
// //           FAULTCODE: safeNumber(payload.CFLTBIT),
// //           location: {
// //             type: 'Point',
// //             coordinates: [
// //               safeNumber(payload.CLONG, 0),
// //               safeNumber(payload.CLAT, 0)
// //             ]
// //           }
// //         });

// //         const savedData = await FaultyDeviceDataHistory.save();
// //       }

// //       const historyData = new PumpHistoryDataModel({
// //         imei,
// //         timestamp: new Date(payload.TIMESTAMP),
// //         payload,
// //         vd: safeNumber(payload.VD),
// //         load: safeNumber(payload.LOAD),
// //         popv1: safeNumber(payload.POPV1),
// //         popi1: safeNumber(payload.POPI1),
// //         popkw1: safeNumber(payload.POPKW1),
// //         pdkwh1: safeNumber(payload.PDKWH1),
// //         ptotkwh1: safeNumber(payload.PTOTKWH1),
// //         popflw1: safeNumber(payload.POPFLW1),
// //         rpm: safeNumber(payload.CRPM),
// //         invtemp: safeNumber(payload.SINVTEMP),
// //         hstemp: safeNumber(payload.CHSTEMP),
// //         sigstr: safeNumber(payload.CSIGSTR),
// //         gridvolt: safeNumber(payload.CGRIDVOLT),
// //         gridcurr: safeNumber(payload.CGRIDCURR),
// //         FAULTCODE: safeNumber(payload.CFLTBIT),
// //         location: {
// //           type: 'Point',
// //           coordinates: [
// //             safeNumber(payload.CLONG, 0), // longitude
// //             safeNumber(payload.CLAT, 0)   // latitude
// //           ]
// //         }
// //       });

// //       const savedData = await historyData.save();
// //       console.log('History data saved for device', imei, savedData._id);

// //       this.wsService.broadcast('pump-history-data', {
// //         imei,
// //         data: savedData
// //       });
// //     } catch (error) {
// //       console.error(`Error processing history data from ${topic}:`, error);
// //     }




// //     try {
// //       const imei = this.extractImeiFromTopic(topic);
// //       if (!payload || payload.IMEI !== imei) {
// //         console.warn(`IMEI mismatch or missing payload for ${imei}`);
// //         return;
// //       }

// //       // Store latest device raw payload in memory
// //       this.devices.set(imei, payload);

// //       // Helpers
// //       const numOrUndef = (v) => {
// //         const n = typeof v === 'number' ? v : parseFloat(v);
// //         return Number.isFinite(n) ? n : undefined; // undefined => not set in $set
// //       };
// //       const intOrUndef = (v) => {
// //         const n = typeof v === 'number' ? v : parseInt(v, 10);
// //         return Number.isFinite(n) ? n : undefined;
// //       };

// //       // Build $set data with only valid numbers
// //       const dataRaw = {
// //         timestamp: new Date(payload.TIMESTAMP) && !isNaN(new Date(payload.TIMESTAMP).getTime())
// //           ? new Date(payload.TIMESTAMP) : new Date(),
// //         payload,
// //         vd: intOrUndef(payload.VD),
// //         load: intOrUndef(payload.LOAD),
// //         popv1: numOrUndef(payload.POPV1),
// //         popi1: numOrUndef(payload.POPI1),
// //         popkw1: numOrUndef(payload.POPKW1),
// //         pdkwh1: numOrUndef(payload.PDKWH1),
// //         ptotkwh1: numOrUndef(payload.PTOTKWH1),
// //         popflw1: numOrUndef(payload.POPFLW1),
// //         rpm: numOrUndef(payload.CRPM),
// //         faultCode: numOrUndef(payload.CFLTBIT),
// //         invtemp: numOrUndef(payload.SINVTEMP),
// //         hstemp: numOrUndef(payload.CHSTEMP),
// //         sigstr: numOrUndef(payload.CSIGSTR),
// //         gridvolt: numOrUndef(payload.CGRIDVOLT),
// //         gridcurr: numOrUndef(payload.CGRIDCURR),

// //         location: {
// //           type: 'Point',
// //           coordinates: [
// //             Number.isFinite(parseFloat(payload.CLONG)) ? parseFloat(payload.CLONG) : 0,
// //             Number.isFinite(parseFloat(payload.CLAT)) ? parseFloat(payload.CLAT) : 0,
// //           ]
// //         }
// //       };

// //       // Remove undefined values so Mongoose doesn't try to cast NaN
// //       const data = Object.fromEntries(
// //         Object.entries(dataRaw).map(([k, v]) => {
// //           if (k === 'location') return [k, v];
// //           return [k, v === undefined ? undefined : v];
// //         }).filter(([_, v]) => v !== undefined)
// //       );

// //       const pumpData = await PumpData.findOneAndUpdate(
// //         { imei },
// //         { $set: data },
// //         { new: true, upsert: true }
// //       );

// //       this.wsService.broadcast('pump-data', { imei, data: pumpData });
// //     } catch (error) {
// //       console.error(`Error processing data from ${topic}:`, error);
// //     }

// //   }

// //   /**
// //    * Creates a real-time data message
// //    * @param {string} imei - Device IMEI
// //    * @returns {object} Message payload
// //    */
// //   createRealTimeMessage(imei, deviceData2) {

// //     if (deviceData2?.topic && deviceData2?.type === 'config') {
// //       const { topic, imei, ...rest } = deviceData2;
// //       deviceData2 = rest;

// //       return deviceData2
// //     } else {
// //       return {
// //         CMD: deviceData2.CMD,
// //         IMEI: deviceData2.IMEI,
// //         MSGID: deviceData2.MSGID,
// //         SERIALNO: deviceData2.SERIALNO,
// //         TIMESTAMP: deviceData2.TIMESTAMP,
// //         TYPE: deviceData2.TYPE
// //       };
// //     }

// //   }


// //   /**
// //    * Publishes real-time data to MQTT
// //    * @param {string} imei - Device IMEI
// //    * @param {object} message - Message payload
// //    */
// //   async publishRealTimeData(imei, message, deviceData) {
// //     await this.emqxClient.connect();

// //     let topic = deviceData?.topic || `iiot-1/standalonesolarpump/${imei}/ondemand/sub`;
// //     try {
// //       // console.log("message-->",message)
// //       this.emqxClient.publish(topic, message);
// //       console.log(`Published real-time data to ${topic}`);

// //       // Also broadcast via WebSocket
// //       this.wsService.broadcast('realtime-data', {
// //         imei,
// //         data: message,
// //         timestamp: new Date().toISOString()
// //       });

// //     } catch (error) {
// //       console.error(`Failed to publish real-time data to ${topic}:`, error);
// //     }
// //   }


// //   stopPublishing(imei) {
// //     if (this.publishIntervals.has(imei)) {
// //       clearInterval(this.publishIntervals.get(imei));
// //       this.publishIntervals.delete(imei);
// //       // console.log(`Stopped publishing for ${imei}`);
// //     }
// //   }

// //   stopRealTimePublishing(imei) {
// //     this.stopPublishing(imei);
// //   }

// //   startRealTimePublishing(imei, frequency, deviceData, customData = null) {
// //     this.stopPublishing(imei);
// //     const message = customData || this.createRealTimeMessage(imei, deviceData);
// //     this.publishRealTimeData(imei, message, deviceData);

// //     if (frequency) {
// //       const interval = setInterval(() => {
// //         const newMessage = customData || this.createRealTimeMessage(imei, deviceData);
// //         this.publishRealTimeData(imei, newMessage, deviceData);
// //       }, frequency * 1000);

// //       this.publishIntervals.set(imei, interval);
// //       // console.log(`Started real-time publishing for ${imei} every ${frequency} seconds`);
// //     }

// //   }

// //   sendOnDemandRequest(imei, frequency, deviceData, mode = 'ondemand') {
// //     this.stopPublishing(imei);

// //     if (frequency <= 0) {
// //       // console.log(`Stopped on-demand requests for device ${imei}`);
// //       return;
// //     }

// //     if (mode === 'realtime') {
// //       this.startRealTimePublishing(imei, frequency, deviceData);
// //       return;
// //     }

// //     const message = deviceData;
// //     this.publishOnDemand(imei, message);

// //     const interval = setInterval(() => {
// //       message.TIMESTAMP = new Date().toISOString();
// //       message.MSGID = Math.floor(Math.random() * 1000).toString();
// //       this.publishOnDemand(imei, message);
// //     }, frequency * 1000);

// //     this.publishIntervals.set(imei, interval);
// //     // console.log(`Started on-demand requests for device ${imei} every ${frequency} seconds`);
// //   }

// //   getDeviceData(imei) {
// //     return this.devices.get(imei) || null;
// //   }

// //   getAllDevices() {
// //     return Array.from(this.devices.entries()).map(([imei, data]) => ({ imei, data }));
// //   }

// //   extractImeiFromTopic(topic) {
// //     const parts = topic.split('/');
// //     if (parts.length >= 3) {
// //       return parts[2];
// //     }
// //     throw new Error(`Invalid topic format: ${topic}`);
// //   }
// // }


// // ////////////////////////////////////////////////////////////////////////////////

// // import EMQXClient from '../config/emqx.js';
// // import env from '../config/env.js';
// // import Device from '../models/Device.js';
// // import PumpData from '../models/PumpData.js';
// // import PumpHistoryDataModel from '../models/PumpHistoryData.js';
// // import FaultyDeviceData from '../models/FaultyDeviceData.js';
// // import DeviceStatusService from './deviceStatus.js';
// // import WebSocketService from './websocket.js';

// // export default class MQTTConsumer {
// //   constructor() {
// //     this.changeStream = null;
// //     this.emqxClient = new EMQXClient();
// //     this.wsService = new WebSocketService();
// //     this.deviceStatusService = new DeviceStatusService();
// //     this.devices = new Map();
// //     this.publishIntervals = new Map();
// //     this.subscribedDevices = new Set();
// //     this.pollingInterval = null;
// //     this.topicHandlers = new Map();
// //   }

// //   // --- GPS helpers ---
// //   dmmToDecimal(val) {
// //     if (val == null) return undefined;
// //     if (typeof val === 'number' && Number.isFinite(val)) return val;
// //     if (typeof val !== 'string') return undefined;

// //     const s = val.trim().toUpperCase();
// //     if (!s) return undefined;

// //     let hemi = null;
// //     let numeric = s;
// //     const last = s.slice(-1);
// //     if (/[NSEW]/.test(last)) {
// //       hemi = last;
// //       numeric = s.slice(0, -1);
// //     }

// //     numeric = numeric.replace(/[^\d.]/g, '');
// //     if (!numeric) return undefined;

// //     const [intPartRaw, fracPart = ''] = numeric.split('.');
// //     if (!intPartRaw || intPartRaw.length < 3) return undefined;

// //     const degStr = intPartRaw.slice(0, -2);
// //     const minStr = intPartRaw.slice(-2) + (fracPart ? '.' + fracPart : '');
// //     const deg = parseInt(degStr || '0', 10);
// //     const min = parseFloat(minStr);

// //     if (!Number.isFinite(deg) || !Number.isFinite(min)) return undefined;

// //     let dec = deg + (min / 60);
// //     if (hemi === 'S' || hemi === 'W') dec = -dec;
// //     if (Math.abs(dec) > 180) return undefined;
// //     return dec;
// //   }

// //   extractLatLng(payload) {
// //     const rawLat = payload?.CLAT ?? payload?.LAT;
// //     const rawLng = payload?.CLONG ?? payload?.LONG;

// //     let lat = this.dmmToDecimal(rawLat);
// //     let lng = this.dmmToDecimal(rawLng);

// //     if (!Number.isFinite(lat)) lat = parseFloat(rawLat);
// //     if (!Number.isFinite(lng)) lng = parseFloat(rawLng);

// //     if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
// //     if (lat < -90 || lat > 90) return null;
// //     if (lng < -180 || lng > 180) return null;

// //     return { lat, lng };
// //   }

// //   async init(server) {
// //     try {
// //       this.wsService.init(server);
// //       await this.emqxClient.connect();
// //       this.startDevicePolling();
// //       this.emqxClient.handleIncomingMessages();
// //       await this.subscribeToTopics();
// //       console.log('✅ MQTT Consumers and WebSocket server started successfully');
// //     } catch (error) {
// //       console.error('❌ Failed to initialize services:', error);
// //       throw error;
// //     }
// //   }

// //   // --- Device discovery ---
// //   startDevicePolling(intervalMs = 30000) {
// //     this.pollingInterval = setInterval(async () => {
// //       try {
// //         await this.checkForNewDevices();
// //       } catch (error) {
// //         console.error('Error checking for new devices:', error);
// //       }
// //     }, intervalMs);
// //     this.checkForNewDevices();
// //   }

// //   stopDevicePolling() {
// //     if (this.pollingInterval) {
// //       clearInterval(this.pollingInterval);
// //       this.pollingInterval = null;
// //     }
// //   }

// //   async checkForNewDevices() {
// //     try {
// //       const currentDevices = (await Device.find().select('imei')).map(d => d.imei);
// //       const newDevices = currentDevices.filter(imei => !this.subscribedDevices.has(imei));

// //       if (newDevices.length > 0) {
// //         console.log(`📡 Found ${newDevices.length} new devices:`, newDevices);
// //         for (const imei of newDevices) {
// //           await this.subscribeToDevice(imei);
// //           this.subscribedDevices.add(imei);
// //         }
// //       }
// //     } catch (error) {
// //       console.error('Error checking for new devices:', error);
// //     }
// //   }

// //   async subscribeToDevice(imei) {
// //     const topics = {
// //       heartbeat: `iiot-1/standalonesolarpump/${imei}/heartbeat/pub`,
// //       data: `iiot-1/standalonesolarpump/${imei}/data/pub`,
// //       onDemand: `iiot-1/standalonesolarpump/${imei}/ondemand/pub`,
// //       config: `iiot-1/standalonesolarpump/${imei}/config/pub`,
// //     };

// //     this.registerHandler(topics.onDemand, this.handleOnDemandData.bind(this));
// //     this.registerHandler(topics.config, this.handleConfig.bind(this));
// //     this.registerHandler(topics.heartbeat, this.handleHeartbeat.bind(this));
// //     this.registerHandler(topics.data, this.handleData.bind(this));

// //     try {
// //       for (const topic of Object.values(topics)) {
// //         this.emqxClient.subscribe(topic, this.dispatchMessage.bind(this));
// //       }
// //       console.log(`✅ Subscribed to all topics for ${imei}`);
// //     } catch (error) {
// //       console.error(`Failed to subscribe for ${imei}:`, error);
// //     }
// //   }

// //   async subscribeToTopics() {
// //     const deviceData = (await Device.find().select('imei')).map(device => device.imei);
// //     for (const imei of deviceData) {
// //       await this.subscribeToDevice(imei);
// //     }
// //   }

// //   registerHandler(topic, handler) {
// //     if (!this.topicHandlers.has(topic)) {
// //       this.topicHandlers.set(topic, []);
// //     }
// //     this.topicHandlers.get(topic).push(handler);
// //   }

// //   dispatchMessage(topic, payload) {
// //     if (!this.topicHandlers.has(topic)) return;
// //     for (const handler of this.topicHandlers.get(topic)) {
// //       try {
// //         handler(topic, payload);
// //       } catch (error) {
// //         console.error(`Error in handler for topic ${topic}:`, error);
// //       }
// //     }
// //   }

// //   // --- Core message handlers ---
// //   async handleHeartbeat(topic, payload) {
// //     try {
// //       const imei = this.extractImeiFromTopic(topic);
// //       if (!payload || payload.IMEI !== imei) return;

// //       this.devices.set(imei, payload);

// //       const loc = this.extractLatLng(payload);
// //       const colorStatus = await this.deviceStatusService.updateDeviceStatus(imei, {
// //         ...payload,
// //         ...(loc ? { LAT: loc.lat, LONG: loc.lng } : {}),
// //       });

// //       console.log(`💓 Heartbeat received for ${imei}, converted location:`, loc);
// //       this.wsService.broadcast('device-status', {
// //         imei,
// //         status: payload.ONLINE === 1 ? 'online' : 'offline',
// //         colorStatus,
// //         location: loc ?? null,
// //         rssi: payload.RSSI,
// //         timestamp: payload.TIMESTAMP,
// //       });
// //     } catch (error) {
// //       console.error(`Error processing heartbeat from ${topic}:`, error);
// //     }
// //   }

// //   async handleConfig(topic, payload) {
// //     try {
// //       const imei = this.extractImeiFromTopic(topic);
// //       if (!payload || !payload.timestamp) return;

// //       const formattedData = {
// //         imei,
// //         timestamp: payload.timestamp,
// //         type: payload.type || 'config',
// //         command: payload.cmd || '',
// //         messageId: payload.msgid || '',
// //       };

// //       for (const key of Object.keys(payload)) {
// //         if (!['timestamp', 'type', 'cmd', 'msgid', 'imei'].includes(key.toLowerCase())) {
// //           const value = !isNaN(payload[key]) ? parseFloat(payload[key]) : payload[key];
// //           formattedData[key] = value;
// //         }
// //       }

// //       this.devices.set(imei, { ...(this.devices.get(imei) || {}), config: formattedData });
// //       this.wsService.broadcast('device-config', formattedData);
// //     } catch (error) {
// //       console.error(`Error processing config for ${topic}:`, error);
// //     }
// //   }

// //   async handleOnDemandData(topic, payload) {
// //     try {
// //       const imei = this.extractImeiFromTopic(topic);
// //       if (!payload || payload.IMEI !== imei) return;
// //       const loc = this.extractLatLng(payload);

// //       this.wsService.broadcast('pump-data', {
// //         imei,
// //         data: { ...payload, location: loc ?? null },
// //         timestamp: new Date().toISOString(),
// //       });
// //     } catch (error) {
// //       console.error(`Error processing on-demand data for ${topic}:`, error);
// //     }
// //   }

// //   async handleData(topic, payload) {
// //     try {
// //       const imei = this.extractImeiFromTopic(topic);
// //       if (!payload || payload.IMEI !== imei) return;

// //       const loc = this.extractLatLng(payload);
// //       console.log('🟢 Converted GPS for history:', imei, loc);

// //       // Save history
// //       const historyDoc = {
// //         imei,
// //         timestamp: new Date(payload.TIMESTAMP),
// //         payload,
// //       };
// //       if (loc) {
// //         historyDoc.location = { type: 'Point', coordinates: [loc.lng, loc.lat] };
// //       }

// //       await new PumpHistoryDataModel(historyDoc).save();

// //       // Update latest
// //       const dataUpdate = {
// //         payload,
// //         timestamp: new Date(payload.TIMESTAMP),
// //         ...(loc && { location: { type: 'Point', coordinates: [loc.lng, loc.lat] } }),
// //       };
// //       await PumpData.findOneAndUpdate({ imei }, { $set: dataUpdate }, { new: true, upsert: true });

// //       this.wsService.broadcast('pump-data', { imei, data: dataUpdate });
// //     } catch (error) {
// //       console.error(`Error processing data from ${topic}:`, error);
// //     }
// //   }

// //   // --- Misc helpers ---
// //   extractImeiFromTopic(topic) {
// //     const parts = topic.split('/');
// //     if (parts.length >= 3) return parts[2];
// //     throw new Error(`Invalid topic format: ${topic}`);
// //   }
// // }


// //////////////////////////////////////////////////////////merged code

// // import EMQXClient from '../config/emqx.js';
// // import env from '../config/env.js';
// // import Device from '../models/Device.js';
// // import PumpData from '../models/PumpData.js';
// // import PumpHistoryDataModel from '../models/PumpHistoryData.js';
// // import FaultyDeviceData from '../models/FaultyDeviceData.js';
// // import DeviceStatusService from './deviceStatus.js';
// // import WebSocketService from './websocket.js';

// // export default class MQTTConsumer {
// //   constructor() {
// //     this.changeStream = null;
// //     this.emqxClient = new EMQXClient();
// //     this.wsService = new WebSocketService();
// //     this.deviceStatusService = new DeviceStatusService();
// //     this.devices = new Map();
// //     this.publishIntervals = new Map();
// //     this.subscribedDevices = new Set();
// //     this.pollingInterval = null;
// //     this.topicHandlers = new Map();
// //   }

// //   // --- GPS helpers ---
// //   dmmToDecimal(val) {
// //     if (val == null) return undefined;
// //     if (typeof val === 'number' && Number.isFinite(val)) return val;
// //     if (typeof val !== 'string') return undefined;

// //     const s = val.trim().toUpperCase();
// //     if (!s) return undefined;

// //     let hemi = null;
// //     let numeric = s;
// //     const last = s.slice(-1);
// //     if (/[NSEW]/.test(last)) {
// //       hemi = last;
// //       numeric = s.slice(0, -1);
// //     }

// //     numeric = numeric.replace(/[^\d.]/g, '');
// //     if (!numeric) return undefined;

// //     const [intPartRaw, fracPart = ''] = numeric.split('.');
// //     if (!intPartRaw || intPartRaw.length < 3) return undefined;

// //     const degStr = intPartRaw.slice(0, -2);
// //     const minStr = intPartRaw.slice(-2) + (fracPart ? '.' + fracPart : '');
// //     const deg = parseInt(degStr || '0', 10);
// //     const min = parseFloat(minStr);

// //     if (!Number.isFinite(deg) || !Number.isFinite(min)) return undefined;

// //     let dec = deg + (min / 60);
// //     if (hemi === 'S' || hemi === 'W') dec = -dec;
// //     if (Math.abs(dec) > 180) return undefined;
// //     return dec;
// //   }

// //   extractLatLng(payload) {
// //     const rawLat = payload?.CLAT ?? payload?.LAT;
// //     const rawLng = payload?.CLONG ?? payload?.LONG;

// //     let lat = this.dmmToDecimal(rawLat);
// //     let lng = this.dmmToDecimal(rawLng);

// //     if (!Number.isFinite(lat)) lat = parseFloat(rawLat);
// //     if (!Number.isFinite(lng)) lng = parseFloat(rawLng);

// //     if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
// //     if (lat < -90 || lat > 90) return null;
// //     if (lng < -180 || lng > 180) return null;

// //     return { lat, lng };
// //   }

// //   async init(server) {
// //     try {
// //       // Initialize WebSocket first
// //       this.wsService.init(server);

// //       // Connect to MQTT
// //       await this.emqxClient.connect();

// //       // Start polling for new devices
// //       this.startDevicePolling();

// //       //add pump history data
// //       this.emqxClient.handleIncomingMessages();

// //       // Start handling incoming messages
// //       // Subscribe to topics
// //       this.subscribeToTopics();


// //       console.log('MQTT Consumers and WebSocket server started successfully');
// //     } catch (error) {
// //       console.error('Failed to initialize services:', error);
// //       throw error;
// //     }
// //   }


// //   // Start polling for new devices
// //   startDevicePolling(intervalMs = 30000) { // Check every 30 seconds
// //     this.pollingInterval = setInterval(async () => {
// //       try {
// //         await this.checkForNewDevices();
// //       } catch (error) {
// //         console.error('Error checking for new devices:', error);
// //       }
// //     }, intervalMs);

// //     // Also check immediately on startup
// //     this.checkForNewDevices();
// //   }

// //   // Stop polling
// //   stopDevicePolling() {
// //     if (this.pollingInterval) {
// //       clearInterval(this.pollingInterval);
// //       this.pollingInterval = null;
// //     }
// //   }

// //   // Check for new devices and subscribe to them
// //   async checkForNewDevices() {
// //     try {
// //       const currentDevices = (await Device.find().select('imei')).map(device => device.imei);

// //       // Find devices that haven't been subscribed to yet
// //       const newDevices = currentDevices.filter(imei => !this.subscribedDevices.has(imei));

// //       if (newDevices.length > 0) {
// //         console.log(`Found ${newDevices.length} new devices to subscribe to:`, newDevices);

// //         for (const imei of newDevices) {
// //           await this.subscribeToDevice(imei);
// //           this.subscribedDevices.add(imei);
// //         }
// //       }
// //     } catch (error) {
// //       console.error('Error checking for new devices:', error);
// //     }
// //   }

// //   // Subscribe to a single device
// //   async subscribeToDevice(imei) {
// //     const topics = {
// //       heartbeat: `iiot-1/standalonesolarpump/${imei}/heartbeat/pub`,
// //       data: `iiot-1/standalonesolarpump/${imei}/data/pub`,
// //       onDemand: `iiot-1/standalonesolarpump/${imei}/ondemand/pub`,
// //       config: `iiot-1/standalonesolarpump/${imei}/config/pub`
// //     };

// //     // Register handlers for each topic
// //     this.registerHandler(topics.onDemand, this.handleOnDemandData.bind(this));
// //     this.registerHandler(topics.onDemand, this.forwardToWebSocket.bind(this));

// //     this.registerHandler(topics.config, this.handleConfig.bind(this));
// //     this.registerHandler(topics.config, this.forwardToWebSocket.bind(this));

// //     this.registerHandler(topics.heartbeat, this.handleHeartbeat.bind(this));
// //     this.registerHandler(topics.data, this.handleData.bind(this));

// //     // Subscribe to topics with a single dispatcher
// //     try {
// //       this.emqxClient.subscribe(topics.onDemand, this.dispatchMessage.bind(this));
// //       this.emqxClient.subscribe(topics.config, this.dispatchMessage.bind(this));
// //       this.emqxClient.subscribe(topics.heartbeat, this.dispatchMessage.bind(this));
// //       this.emqxClient.subscribe(topics.data, this.dispatchMessage.bind(this));

// //       console.log(`Subscribed to topics for new device ${imei}`);
// //     } catch (error) {
// //       console.error(`Failed to subscribe to topics for new device ${imei}:`, error);
// //     }
// //   }


// //   topicHandlers = new Map();

// //   async subscribeToTopics() {
// //     const deviceData = (await Device.find().select('imei')).map(device => device.imei);
// //     for (const imei of deviceData) {
// //       const topics = {
// //         heartbeat: `iiot-1/standalonesolarpump/${imei}/heartbeat/pub`,
// //         data: `iiot-1/standalonesolarpump/${imei}/data/pub`,
// //         onDemand: `iiot-1/standalonesolarpump/${imei}/ondemand/pub`,
// //         config: `iiot-1/standalonesolarpump/${imei}/config/pub`
// //       };

// //       // Register handlers for each topic
// //       this.registerHandler(topics.onDemand, this.handleOnDemandData.bind(this));
// //       this.registerHandler(topics.onDemand, this.forwardToWebSocket.bind(this));

// //       this.registerHandler(topics.config, this.handleConfig.bind(this));
// //       this.registerHandler(topics.config, this.forwardToWebSocket.bind(this));

// //       this.registerHandler(topics.heartbeat, this.handleHeartbeat.bind(this));
// //       this.registerHandler(topics.data, this.handleData.bind(this));

// //       // Subscribe to topics with a single dispatcher
// //       try {
// //         this.emqxClient.subscribe(topics.onDemand, this.dispatchMessage.bind(this));
// //         this.emqxClient.subscribe(topics.config, this.dispatchMessage.bind(this));
// //         this.emqxClient.subscribe(topics.heartbeat, this.dispatchMessage.bind(this));
// //         this.emqxClient.subscribe(topics.data, this.dispatchMessage.bind(this));

// //         console.log(`Subscribed to topics for device ${imei}`);
// //       } catch (error) {
// //         console.error(`Failed to subscribe to topics for device ${imei}:`, error);
// //       }
// //     }
// //   }

// //   // Register multiple handlers for a topic
// //   registerHandler(topic, handler) {
// //     if (!this.topicHandlers.has(topic)) {
// //       this.topicHandlers.set(topic, []);
// //     }
// //     this.topicHandlers.get(topic).push(handler);
// //   }

// //   // Dispatch message to all registered handlers
// //   dispatchMessage(topic, payload) {
// //     if (this.topicHandlers.has(topic)) {
// //       const handlers = this.topicHandlers.get(topic);
// //       for (const handler of handlers) {
// //         try {
// //           handler(topic, payload);
// //         } catch (error) {
// //           console.error(`Error in handler for topic ${topic}:`, error);
// //         }
// //       }
// //     }
// //   }



// //   setupWebSocketServer(server) {
// //     this.wsService.init(server);

// //     // Send current device data to new clients
// //     this.wsService.onConnection((ws) => {
// //       this.devices.forEach((data, imei) => {
// //         ws.send(JSON.stringify({
// //           type: 'device_update',
// //           imei,
// //           data
// //         }));
// //       });
// //     });
// //   }

// //   forwardToWebSocket(topic, payload) {
// //     try {
// //       const imei = this.extractImeiFromTopic(topic);

// //       if (!payload || payload.IMEI !== imei) {
// //         console.warn(`IMEI mismatch in payload for ${imei}`);
// //         return;
// //       }

// //       // Forward the raw payload directly to WebSocket
// //       this.wsService.broadcast('pump-data', {
// //         imei,
// //         data: payload,
// //         timestamp: new Date().toISOString()
// //       });

// //       console.log(`Forwarded on-demand data to WebSocket for ${imei}`);
// //     } catch (error) {
// //       console.error('Error forwarding data to WebSocket:', error);
// //     }
// //   }

// //   async handleHeartbeat(topic, payload) {
// //     try {


// //       const imei = this.extractImeiFromTopic(topic);


// //       if (!payload || payload.IMEI !== imei) {
// //         console.warn(`IMEI mismatch or missing payload for ${imei}`);
// //         return;
// //       }

// //       // Store device data
// //       this.devices.set(imei, payload);

// //       const loc = this.extractLatLng(payload);
// //       const colorStatus = await this.deviceStatusService.updateDeviceStatus(imei, {
// //         ...payload,
// //         ...(loc ? { LAT: loc.lat, LONG: loc.lng } : {}),
// //       });

// //       console.log(`💓 Heartbeat received for ${imei}, converted location:`, loc);
// //       this.wsService.broadcast('device-status', {
// //         imei,
// //         status: payload.ONLINE === 1 ? 'online' : 'offline',
// //         colorStatus,
// //         location: loc ?? null,
// //         rssi: payload.RSSI,
// //         timestamp: payload.TIMESTAMP
// //       });
// //     } catch (error) {
// //       console.error(`Error processing heartbeat from ${topic}:`, error);
// //     }
// //   }


// //   async handleConfig(topic, payload) {
// //     try {
// //       const imei = this.extractImeiFromTopic(topic);

// //       if (!payload || !payload.timestamp) {
// //         console.warn(`Invalid payload or missing timestamp for ${imei}`);
// //         return;
// //       }

// //       // Standard keys that we always expect
// //       const standardKeys = ['timestamp', 'type', 'cmd', 'msgid', 'imei'];

// //       // Create formatted data with standard fields
// //       const formattedData = {
// //         imei: imei,
// //         timestamp: payload.timestamp,
// //         type: payload.type || 'config',
// //         command: payload.cmd || '',
// //         messageId: payload.msgid || ''
// //       };

// //       // Process all non-standard keys as parameters
// //       Object.keys(payload).forEach(key => {
// //         if (!standardKeys.includes(key.toLowerCase())) {
// //           const value = !isNaN(payload[key])
// //             ? parseFloat(payload[key])
// //             : payload[key];

// //           // Preserve original key case but ensure consistent format
// //           formattedData[key] = value;
// //         }
// //       });

// //       // Store device config data
// //       const deviceData = this.devices.get(imei) || {};
// //       this.devices.set(imei, {
// //         ...deviceData,
// //         config: formattedData
// //       });

// //       // Broadcast to WebSocket clients
// //       this.wsService.broadcast('device-config', formattedData);
// //       console.log('Broadcasted config data for', imei, 'with', Object.keys(formattedData).length - 4, 'parameters');

// //     } catch (error) {
// //       console.error(`Error processing config data from ${topic}:`, error);
// //     }
// //   }


// //   async handleOnDemandData(topic, payload) {
// //     try {
// //       const imei = this.extractImeiFromTopic(topic);
// //       if (!payload || payload.IMEI !== imei) return;
// //       const loc = this.extractLatLng(payload);

// //       // Store device data
// //       this.devices.set(imei, payload);

// //       // Convert to the format expected by frontend
// //       const formattedData = {
// //         imei: payload.IMEI,
// //         timestamp: payload.TIMESTAMP,
// //         vd: parseInt(payload.VD),
// //         load: parseInt(payload.LOAD),
// //         maxIndex: parseInt(payload.MAXINDEX),
// //         index: parseInt(payload.INDEX),
// //         stInterval: parseInt(payload.STINTERVAL),
// //         msgId: payload.MSGID,
// //         date: payload.DATE,
// //         asn11: payload.ASN_11,
// //         potp: payload.POTP,
// //         cotp: payload.COTP,
// //         prunst1: payload.PRUNST1,
// //         popfreq1: parseFloat(payload.POPFREQ1),
// //         popi1: parseFloat(payload.POPI1),
// //         popv1: parseFloat(payload.POPV1),
// //         popkw1: parseFloat(payload.POPKW1),
// //         pdc1v1: parseFloat(payload.PDC1V1),
// //         pdc1i1: parseFloat(payload.PDC1I1),
// //         pdkwh1: parseFloat(payload.PDKWH1),
// //         ptotkwh1: parseFloat(payload.PTOTKWH1),
// //         popflw1: parseFloat(payload.POPFLW1),
// //         popdwd1: parseFloat(payload.POPDWD1),
// //         poptotwd1: parseFloat(payload.POPTOTWD1),
// //         pdhr1: parseFloat(payload.PDHR1),
// //         ptothr1: parseFloat(payload.PTOTHR1),
// //         smainver: parseFloat(payload.CMAINVER),
// //         sm66ver: parseFloat(payload.CNXVER),
// //         rpm: parseFloat(payload.CRPM),
// //         CFLTBIT: parseFloat(payload.CFLTBIT),
// //         invtemp: parseFloat(payload.SINVTEMP),
// //         hstemp: parseFloat(payload.CHSTEMP),
// //         sigstr: parseFloat(payload.CSIGSTR),
// //         gridvolt: parseFloat(payload.CGRIDVOLT),
// //         gridcurr: parseFloat(payload.CGRIDCURR),
// //         sdn11: payload.SDN_11,
// //         remark: payload.REMARK,
// //         data: { ...payload, location: loc ?? null },
// //       };

// //       // Broadcast to WebSocket clients
// //       this.wsService.broadcast('pump-data', formattedData);
// //       console.log('Broadcasted on-demand data to clients for device', imei);
// //     } catch (error) {
// //       console.error(`Error processing on-demand data from ${topic}:`, error);
// //     }
// //   }


// //   async handleData(topic, payload) {

// //     try {
// //       // Helper function
// //       const safeNumber = (val, fallback = 0) => {
// //         const num = parseFloat(val);
// //         return isNaN(num) ? fallback : num;
// //       };
// //       const imei = this.extractImeiFromTopic(topic);

// //       if (!payload || payload.IMEI !== imei) {
// //         console.warn(`IMEI mismatch or missing payload for ${imei}`);
// //         return;
// //       }

// //       const FaultyCode = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024]
// //       const payloadFaultCode = safeNumber(payload.FAULTCODE);


// //       const loc = this.extractLatLng(payload);
// //       console.log('🟢 Converted GPS for history:', imei, loc);
// //       if (FaultyCode.includes(payloadFaultCode)) {
// //         const FaultyDeviceDataHistory = new FaultyDeviceData({
// //           imei,
// //           timestamp: new Date(payload.TIMESTAMP),
// //           payload,
// //           vd: safeNumber(payload.VD),
// //           load: safeNumber(payload.LOAD),
// //           popv1: safeNumber(payload.POPV1),
// //           popi1: safeNumber(payload.POPI1),
// //           popkw1: safeNumber(payload.POPKW1),
// //           pdkwh1: safeNumber(payload.PDKWH1),
// //           ptotkwh1: safeNumber(payload.PTOTKWH1),
// //           popflw1: safeNumber(payload.POPFLW1),
// //           rpm: safeNumber(payload.CRPM),
// //           invtemp: safeNumber(payload.SINVTEMP),
// //           hstemp: safeNumber(payload.CHSTEMP),
// //           sigstr: safeNumber(payload.CSIGSTR),
// //           gridvolt: safeNumber(payload.CGRIDVOLT),
// //           gridcurr: safeNumber(payload.CGRIDCURR),
// //           FAULTCODE: safeNumber(payload.CFLTBIT),
// //           location: {
// //             type: 'Point',
// //             coordinates: [
// //               safeNumber(payload.CLONG, 0),
// //               safeNumber(payload.CLAT, 0)
// //             ]
// //           }
// //         });

// //         const savedData = await FaultyDeviceDataHistory.save();
// //       }

// //       const historyData = new PumpHistoryDataModel({
// //         imei,
// //         timestamp: new Date(payload.TIMESTAMP),
// //         payload,
// //         vd: safeNumber(payload.VD),
// //         load: safeNumber(payload.LOAD),
// //         popv1: safeNumber(payload.POPV1),
// //         popi1: safeNumber(payload.POPI1),
// //         popkw1: safeNumber(payload.POPKW1),
// //         pdkwh1: safeNumber(payload.PDKWH1),
// //         ptotkwh1: safeNumber(payload.PTOTKWH1),
// //         popflw1: safeNumber(payload.POPFLW1),
// //         rpm: safeNumber(payload.CRPM),
// //         invtemp: safeNumber(payload.SINVTEMP),
// //         hstemp: safeNumber(payload.CHSTEMP),
// //         sigstr: safeNumber(payload.CSIGSTR),
// //         gridvolt: safeNumber(payload.CGRIDVOLT),
// //         gridcurr: safeNumber(payload.CGRIDCURR),
// //         FAULTCODE: safeNumber(payload.CFLTBIT),
// //         location: {
// //           type: 'Point',
// //           coordinates: [
// //             safeNumber(payload.CLONG, 0), // longitude
// //             safeNumber(payload.CLAT, 0)   // latitude
// //           ]
// //         }
// //       });

// //       const savedData = await historyData.save();
// //       console.log('History data saved for device', imei, savedData._id);

// //       this.wsService.broadcast('pump-history-data', {
// //         imei,
// //         data: savedData
// //       });
// //       if (loc) {
// //         historyDoc.location = { type: 'Point', coordinates: [loc.lng, loc.lat] };
// //     }




// //     try {
// //       const imei = this.extractImeiFromTopic(topic);
// //       if (!payload || payload.IMEI !== imei) {
// //         console.warn(`IMEI mismatch or missing payload for ${imei}`);
// //         return;
// //       }

// //       // Store latest device raw payload in memory
// //       this.devices.set(imei, payload);

// //       // Helpers
// //       const numOrUndef = (v) => {
// //         const n = typeof v === 'number' ? v : parseFloat(v);
// //         return Number.isFinite(n) ? n : undefined; // undefined => not set in $set
// //       };
// //       const intOrUndef = (v) => {
// //         const n = typeof v === 'number' ? v : parseInt(v, 10);
// //         return Number.isFinite(n) ? n : undefined;
// //       };

// //       // Build $set data with only valid numbers
// //       const dataRaw = {
// //         timestamp: new Date(payload.TIMESTAMP) && !isNaN(new Date(payload.TIMESTAMP).getTime())
// //           ? new Date(payload.TIMESTAMP) : new Date(),
// //         payload,
// //         vd: intOrUndef(payload.VD),
// //         load: intOrUndef(payload.LOAD),
// //         popv1: numOrUndef(payload.POPV1),
// //         popi1: numOrUndef(payload.POPI1),
// //         popkw1: numOrUndef(payload.POPKW1),
// //         pdkwh1: numOrUndef(payload.PDKWH1),
// //         ptotkwh1: numOrUndef(payload.PTOTKWH1),
// //         popflw1: numOrUndef(payload.POPFLW1),
// //         rpm: numOrUndef(payload.CRPM),
// //         faultCode: numOrUndef(payload.CFLTBIT),
// //         invtemp: numOrUndef(payload.SINVTEMP),
// //         hstemp: numOrUndef(payload.CHSTEMP),
// //         sigstr: numOrUndef(payload.CSIGSTR),
// //         gridvolt: numOrUndef(payload.CGRIDVOLT),
// //         gridcurr: numOrUndef(payload.CGRIDCURR),
// //         timestamp: new Date(payload.TIMESTAMP),
// //         ...(loc && { location: { type: 'Point', coordinates: [loc.lng, loc.lat] } }),

// //       };

// //       // Remove undefined values so Mongoose doesn't try to cast NaN
// //       const data = Object.fromEntries(
// //         Object.entries(dataRaw).map(([k, v]) => {
// //           if (k === 'location') return [k, v];
// //           return [k, v === undefined ? undefined : v];
// //         }).filter(([_, v]) => v !== undefined)
// //       );

// //       const pumpData = await PumpData.findOneAndUpdate(
// //         { imei },
// //         { $set: data },
// //         { new: true, upsert: true }
// //       );

// //       this.wsService.broadcast('pump-data', { imei, data: pumpData });
// //     } catch (error) {
// //       console.error(`Error processing data from ${topic}:`, error);
// //     }

// //   }

// //   /**
// //    * Creates a real-time data message
// //    * @param {string} imei - Device IMEI
// //    * @returns {object} Message payload
// //    */
// //   createRealTimeMessage(imei, deviceData2) {

// //     if (deviceData2?.topic && deviceData2?.type === 'config') {
// //       const { topic, imei, ...rest } = deviceData2;
// //       deviceData2 = rest;

// //       return deviceData2
// //     } else {
// //       return {
// //         CMD: deviceData2.CMD,
// //         IMEI: deviceData2.IMEI,
// //         MSGID: deviceData2.MSGID,
// //         SERIALNO: deviceData2.SERIALNO,
// //         TIMESTAMP: deviceData2.TIMESTAMP,
// //         TYPE: deviceData2.TYPE
// //       };
// //     }

// //   }


// //   /**
// //    * Publishes real-time data to MQTT
// //    * @param {string} imei - Device IMEI
// //    * @param {object} message - Message payload
// //    */
// //   async publishRealTimeData(imei, message, deviceData) {
// //     await this.emqxClient.connect();

// //     let topic = deviceData?.topic || `iiot-1/standalonesolarpump/${imei}/ondemand/sub`;
// //     try {
// //       // console.log("message-->",message)
// //       this.emqxClient.publish(topic, message);
// //       console.log(`Published real-time data to ${topic}`);

// //       // Also broadcast via WebSocket
// //       this.wsService.broadcast('realtime-data', {
// //         imei,
// //         data: message,
// //         timestamp: new Date().toISOString()
// //       });

// //     } catch (error) {
// //       console.error(`Failed to publish real-time data to ${topic}:`, error);
// //     }
// //   }


// //   stopPublishing(imei) {
// //     if (this.publishIntervals.has(imei)) {
// //       clearInterval(this.publishIntervals.get(imei));
// //       this.publishIntervals.delete(imei);
// //       // console.log(`Stopped publishing for ${imei}`);
// //     }
// //   }

// //   stopRealTimePublishing(imei) {
// //     this.stopPublishing(imei);
// //   }

// //   startRealTimePublishing(imei, frequency, deviceData, customData = null) {
// //     this.stopPublishing(imei);
// //     const message = customData || this.createRealTimeMessage(imei, deviceData);
// //     this.publishRealTimeData(imei, message, deviceData);

// //     if (frequency) {
// //       const interval = setInterval(() => {
// //         const newMessage = customData || this.createRealTimeMessage(imei, deviceData);
// //         this.publishRealTimeData(imei, newMessage, deviceData);
// //       }, frequency * 1000);

// //       this.publishIntervals.set(imei, interval);
// //       // console.log(`Started real-time publishing for ${imei} every ${frequency} seconds`);
// //     }

// //   }

// //   sendOnDemandRequest(imei, frequency, deviceData, mode = 'ondemand') {
// //     this.stopPublishing(imei);

// //     if (frequency <= 0) {
// //       // console.log(`Stopped on-demand requests for device ${imei}`);
// //       return;
// //     }

// //     if (mode === 'realtime') {
// //       this.startRealTimePublishing(imei, frequency, deviceData);
// //       return;
// //     }

// //     const message = deviceData;
// //     this.publishOnDemand(imei, message);

// //     const interval = setInterval(() => {
// //       message.TIMESTAMP = new Date().toISOString();
// //       message.MSGID = Math.floor(Math.random() * 1000).toString();
// //       this.publishOnDemand(imei, message);
// //     }, frequency * 1000);

// //     this.publishIntervals.set(imei, interval);
// //     // console.log(`Started on-demand requests for device ${imei} every ${frequency} seconds`);
// //   }

// //   getDeviceData(imei) {
// //     return this.devices.get(imei) || null;
// //   }

// //   getAllDevices() {
// //     return Array.from(this.devices.entries()).map(([imei, data]) => ({ imei, data }));
// //   }

// //   extractImeiFromTopic(topic) {
// //     const parts = topic.split('/');
// //     if (parts.length >= 3) {
// //       return parts[2];
// //     }
// //     throw new Error(`Invalid topic format: ${topic}`);
// //   }
// // }



// // import EMQXClient from '../config/emqx.js';
// // import env from '../config/env.js';
// // import Device from '../models/Device.js';
// // import PumpData from '../models/PumpData.js';
// // import PumpHistoryDataModel from '../models/PumpHistoryData.js';
// // import FaultyDeviceData from '../models/FaultyDeviceData.js';
// // import DeviceStatusService from './deviceStatus.js';
// // import WebSocketService from './websocket.js';


// // //=============== For Two Server Forward ==================//
// // //=============== For Two Server Forward ==================//
// // //=============== For Two Server Forward ==================//
// // import mqttForwarder from './mqttForwarder.js';
// // //=============== For Two Server Forward ==================//
// // //=============== For Two Server Forward ==================//
// // //=============== For Two Server Forward ==================//

// // export default class MQTTConsumer {
// //   constructor() {
// //     this.changeStream = null;
// //     this.emqxClient = new EMQXClient();
// //     this.wsService = new WebSocketService();
// //     this.deviceStatusService = new DeviceStatusService();
// //     this.devices = new Map();
// //     this.publishIntervals = new Map();
// //     this.subscribedDevices = new Set();
// //     this.pollingInterval = null;
// //     this.topicHandlers = new Map(); // keep only here
// //     this.subscribeDevices = new Set();
// //   }

// //   // --- GPS helpers ---
// //   subscribeDevice(imei) {
// //     if (!imei) {
// //       console.warn("Cannot subscribe MQTT: IMEI missing");
// //       return;
// //     }
// //     const topic = `iiot-1/standalonesolarpump/${imei}/#`;

// //     if (this.subscribedDevices.has(imei)) {
// //       console.log(`MQTT: Already subscribed → ${topic}`);
// //       return;
// //     }
// //     this.emqxClient.subscribe(topic, (err) => {
// //       if (err) {
// //         console.error(`Failed to subscribe → ${topic}`, err.message);
// //       } else {
// //         this.subscribedDevices.add(imei);
// //         console.log(`MQTT LIVE SUBSCRIBED → ${topic}`);
// //       }
// //     });
// //   }



// //   // auto subscribe after register  

// //   async autoSubscribeExistingDevices() {
// //     const devices = await Device.find({ imei: { $exists: true, $ne: null } });

// //     for (const d of devices) {
// //       this.subscribeDevice(d.imei);
// //     }

// //     console.log(`Auto subscribed → ${devices.length} devices`);
// //   }



// // dmmToDecimal(val) {
// //   console.log("[dmmToDecimal] input:", val);

// //   if (val == null) {
// //     console.log("[dmmToDecimal] value is null/undefined");
// //     return undefined;
// //   }

// //   // Already decimal number
// //   if (typeof val === "number" && Number.isFinite(val)) {
// //     console.log("[dmmToDecimal] already decimal number:", val);
// //     return val;
// //   }

// //   if (typeof val !== "string") {
// //     console.log("[dmmToDecimal] invalid type:", typeof val);
// //     return undefined;
// //   }

// //   let s = val.trim().toUpperCase();
// //   if (!s) {
// //     console.log("[dmmToDecimal] empty string after trim");
// //     return undefined;
// //   }

// //   let hemi = null;
// //   const last = s.slice(-1);
// //   if (/[NSEW]/.test(last)) {
// //     hemi = last;
// //     s = s.slice(0, -1);
// //   }

// //   console.log("[dmmToDecimal] cleaned string:", s, "hemi:", hemi);

// //   s = s.replace(/[^\d.]/g, "");
// //   if (!s) {
// //     console.log("[dmmToDecimal] no numeric data after cleanup");
// //     return undefined;
// //   }

// //   const num = parseFloat(s);
// //   if (!Number.isFinite(num)) {
// //     console.log("[dmmToDecimal] parseFloat failed");
// //     return undefined;
// //   }

// //   const parts = s.split(".");


// //   if (parts[0].length <= 2) {
// //     const result =
// //       hemi === "S" || hemi === "W" ? -Math.abs(num) : num;
// //     console.log("[dmmToDecimal] decimal detected →", result);
// //     return result;
// //   }


// //   const degrees = Math.floor(num / 100);
// //   const minutes = num - degrees * 100;
// //   let decimal = degrees + minutes / 60;

// //   if (hemi === "S" || hemi === "W") decimal = -decimal;
// //   const finalVal = Number(decimal.toFixed(6));
// //   console.log(
// //     "[dmmToDecimal] DMM converted →",
// //     finalVal,
// //     "(deg:",
// //     degrees,
// //     "min:",
// //     minutes,
// //     ")"
// //   );

// //   return finalVal;
// // }

// // extractLatLng(payload) {
// //   console.log("[extractLatLng] payload:", payload);

// //   const rawLat = payload?.CLAT ?? payload?.LAT;
// //   const rawLng = payload?.CLONG ?? payload?.LONG;

// //   console.log("[extractLatLng] rawLat:", rawLat, "rawLng:", rawLng);

// //   const lat = this.dmmToDecimal(rawLat);
// //   const lng = this.dmmToDecimal(rawLng);

// //   console.log("[extractLatLng] parsed lat/lng:", lat, lng);

// //   if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
// //     console.log("[extractLatLng] invalid lat/lng");
// //     return null;
// //   }

// //   if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
// //     console.log("[extractLatLng] lat/lng out of range");
// //     return null;
// //   }

// //   const result = { lat, lng };
// //   console.log("[extractLatLng] final result:", result);

// //   return result;
// // }




// //   async init(server) {
// //     try {
// //       // Initialize WebSocket first
// //       this.wsService.init(server);

// //       // Connect to MQTT
// //       await this.emqxClient.connect();

// //       //=============== For Two Server Forward ==================//
// //       //=============== For Two Server Forward ==================//
// //       //=============== For Two Server Forward ==================//
// //       await mqttForwarder.init();
// //       //=============== For Two Server Forward ==================//
// //       //=============== For Two Server Forward ==================//
// //       //=============== For Two Server Forward ==================//




// //       // Start polling for new devices
// //       this.startDevicePolling();

// //       // add pump history data
// //       this.emqxClient.handleIncomingMessages();

// //       // Subscribe to topics
// //       await this.subscribeToTopics();
// //       await this.autoSubscribeExistingDevices();


// //       console.log('MQTT Consumers and WebSocket server started successfully');
// //     } catch (error) {
// //       console.error('Failed to initialize services:', error);
// //       throw error;
// //     }
// //   }

// //   // Start polling for new devices
// //   startDevicePolling(intervalMs = 30000) { // Check every 30 seconds
// //     this.pollingInterval = setInterval(async () => {
// //       try {
// //         await this.checkForNewDevices();
// //       } catch (error) {
// //         console.error('Error checking for new devices:', error);
// //       }
// //     }, intervalMs);

// //     // Also check immediately on startup
// //     this.checkForNewDevices();
// //   }

// //   // Stop polling
// //   stopDevicePolling() {
// //     if (this.pollingInterval) {
// //       clearInterval(this.pollingInterval);
// //       this.pollingInterval = null;
// //     }
// //   }

// //   // Check for new devices and subscribe to them
// //   async checkForNewDevices() {
// //     try {
// //       const currentDevices = (await Device.find().select('imei')).map(device => device.imei);

// //       // Find devices that haven't been subscribed to yet
// //       const newDevices = currentDevices.filter(imei => !this.subscribedDevices.has(imei));

// //       if (newDevices.length > 0) {
// //         console.log(`Found ${newDevices.length} new devices to subscribe to:`, newDevices);

// //         for (const imei of newDevices) {
// //           await this.subscribeToDevice(imei);
// //           this.subscribedDevices.add(imei);
// //         }
// //       }
// //     } catch (error) {
// //       console.error('Error checking for new devices:', error);
// //     }
// //   }

// //   // Subscribe to a single device
// //   async subscribeToDevice(imei) {
// //     const topics = {
// //       heartbeat: `iiot-1/standalonesolarpump/${imei}/heartbeat/pub`,
// //       data: `iiot-1/standalonesolarpump/${imei}/data/pub`,
// //       onDemand: `iiot-1/standalonesolarpump/${imei}/ondemand/pub`,
// //       config: `iiot-1/standalonesolarpump/${imei}/config/pub`
// //     };

// //     // Register handlers for each topic
// //     this.registerHandler(topics.onDemand, this.handleOnDemandData.bind(this));
// //     this.registerHandler(topics.onDemand, this.forwardToWebSocket.bind(this));

// //     this.registerHandler(topics.config, this.handleConfig.bind(this));
// //     this.registerHandler(topics.config, this.forwardToWebSocket.bind(this));

// //     this.registerHandler(topics.heartbeat, this.handleHeartbeat.bind(this));
// //     this.registerHandler(topics.data, this.handleData.bind(this));

// //     // Subscribe to topics with a single dispatcher
// //     try {
// //       this.emqxClient.subscribe(topics.onDemand, this.dispatchMessage.bind(this));
// //       this.emqxClient.subscribe(topics.config, this.dispatchMessage.bind(this));
// //       this.emqxClient.subscribe(topics.heartbeat, this.dispatchMessage.bind(this));
// //       this.emqxClient.subscribe(topics.data, this.dispatchMessage.bind(this));

// //       console.log(`Subscribed to topics for new device ${imei}`);
// //     } catch (error) {
// //       console.error(`Failed to subscribe to topics for new device ${imei}:`, error);
// //     }
// //   }

// //   async subscribeToTopics() {
// //     const deviceData = (await Device.find().select('imei')).map(device => device.imei);
// //     for (const imei of deviceData) {
// //       const topics = {
// //         heartbeat: `iiot-1/standalonesolarpump/${imei}/heartbeat/pub`,
// //         data: `iiot-1/standalonesolarpump/${imei}/data/pub`,
// //         onDemand: `iiot-1/standalonesolarpump/${imei}/ondemand/pub`,
// //         config: `iiot-1/standalonesolarpump/${imei}/config/pub`
// //       };

// //       // Register handlers for each topic
// //       this.registerHandler(topics.onDemand, this.handleOnDemandData.bind(this));
// //       this.registerHandler(topics.onDemand, this.forwardToWebSocket.bind(this));

// //       this.registerHandler(topics.config, this.handleConfig.bind(this));
// //       this.registerHandler(topics.config, this.forwardToWebSocket.bind(this));

// //       this.registerHandler(topics.heartbeat, this.handleHeartbeat.bind(this));
// //       this.registerHandler(topics.data, this.handleData.bind(this));

// //       // Subscribe to topics with a single dispatcher
// //       try {
// //         this.emqxClient.subscribe(topics.onDemand, this.dispatchMessage.bind(this));
// //         this.emqxClient.subscribe(topics.config, this.dispatchMessage.bind(this));
// //         this.emqxClient.subscribe(topics.heartbeat, this.dispatchMessage.bind(this));
// //         this.emqxClient.subscribe(topics.data, this.dispatchMessage.bind(this));

// //         console.log(`Subscribed to topics for device ${imei}`);
// //       } catch (error) {
// //         console.error(`Failed to subscribe to topics for device ${imei}:`, error);
// //       }
// //     }
// //   }

// //   // Register multiple handlers for a topic
// //   registerHandler(topic, handler) {
// //     if (!this.topicHandlers.has(topic)) {
// //       this.topicHandlers.set(topic, []);
// //     }
// //     this.topicHandlers.get(topic).push(handler);
// //   }

// //   // Dispatch message to all registered handlers
// //   dispatchMessage(topic, payload) {
// //     if (this.topicHandlers.has(topic)) {
// //       const handlers = this.topicHandlers.get(topic);
// //       for (const handler of handlers) {
// //         try {
// //           handler(topic, payload);
// //         } catch (error) {
// //           console.error(`Error in handler for topic ${topic}:`, error);
// //         }
// //       }
// //     }
// //   }

// //   setupWebSocketServer(server) {
// //     this.wsService.init(server);

// //     // Send current device data to new clients
// //     this.wsService.onConnection((ws) => {
// //       this.devices.forEach((data, imei) => {
// //         ws.send(JSON.stringify({
// //           type: 'device_update',
// //           imei,
// //           data
// //         }));
// //       });
// //     });
// //   }

// //   forwardToWebSocket(topic, payload) {
// //     try {
// //       const imei = this.extractImeiFromTopic(topic);

// //       if (!payload || payload.IMEI !== imei) {
// //         console.warn(`IMEI mismatch in payload for ${imei}`);
// //         return;
// //       }

// //       // Forward the raw payload directly to WebSocket
// //       this.wsService.broadcast('pump-data', {
// //         imei,
// //         data: payload,
// //         timestamp: new Date().toISOString()
// //       });

// //       console.log(`Forwarded on-demand data to WebSocket for ${imei}`);
// //     } catch (error) {
// //       console.error('Error forwarding data to WebSocket:', error);
// //     }
// //   }

// //   async handleHeartbeat(topic, payload) {
// //     try {
// //       const imei = this.extractImeiFromTopic(topic);

// //       if (!payload || payload.IMEI !== imei) {
// //         console.warn(`IMEI mismatch or missing payload for ${imei}`);
// //         return;
// //       }

// //       // Store device data
// //       this.devices.set(imei, payload);

// //       const loc = this.extractLatLng(payload);
// //       const colorStatus = await this.deviceStatusService.updateDeviceStatus(imei, {
// //         ...payload,
// //         ...(loc ? { LAT: loc.lat, LONG: loc.lng } : {}),
// //       });

// //       console.log(`Heartbeat received for ${imei}, converted location:`, loc);
// //       this.wsService.broadcast('device-status', {
// //         imei,
// //         status: payload.ONLINE === 1 ? 'online' : 'offline',
// //         colorStatus,
// //         location: loc ?? null,
// //         rssi: payload.RSSI,
// //         timestamp: payload.TIMESTAMP
// //       });


// //       //=============== For Two Server Forward ==================//
// //       //=============== For Two Server Forward ==================//
// //       //=============== For Two Server Forward ==================//
// //       // mqttForwarder.forwardMessage(imei, topic, payload).catch(err => {
// //       //   console.warn('mqttForwarder.forwardMessage (heartbeat) failed', err?.message || err);
// //       // });
// //       //=============== For Two Server Forward ==================//
// //       //=============== For Two Server Forward ==================//
// //       //=============== For Two Server Forward ==================//



// //     } catch (error) {
// //       console.error(`Error processing heartbeat from ${topic}:`, error);
// //     }
// //   }

// //   async handleConfig(topic, payload) {
// //     try {
// //       const imei = this.extractImeiFromTopic(topic);

// //       if (!payload || !payload.timestamp) {
// //         console.warn(`Invalid payload or missing timestamp for ${imei}`);
// //         return;
// //       }

// //       // Standard keys that we always expect
// //       const standardKeys = ['timestamp', 'type', 'cmd', 'msgid', 'imei'];

// //       // Create formatted data with standard fields
// //       const formattedData = {
// //         imei: imei,
// //         timestamp: payload.timestamp,
// //         type: payload.type || 'config',
// //         command: payload.cmd || '',
// //         messageId: payload.msgid || ''
// //       };

// //       // Process all non-standard keys as parameters
// //       Object.keys(payload).forEach(key => {
// //         if (!standardKeys.includes(key.toLowerCase())) {
// //           const value = !isNaN(payload[key])
// //             ? parseFloat(payload[key])
// //             : payload[key];

// //           // Preserve original key case but ensure consistent format
// //           formattedData[key] = value;
// //         }
// //       });

// //       // Store device config data
// //       const deviceData = this.devices.get(imei) || {};
// //       this.devices.set(imei, {
// //         ...deviceData,
// //         config: formattedData
// //       });

// //       // Broadcast to WebSocket clients
// //       this.wsService.broadcast('device-config', formattedData);
// //       console.log('Broadcasted config data for', imei, 'with', Object.keys(formattedData).length - 4, 'parameters');

// //     } catch (error) {
// //       console.error(`Error processing config data from ${topic}:`, error);
// //     }
// //   }

// //   async handleOnDemandData(topic, payload) {
// //     try {
// //       const imei = this.extractImeiFromTopic(topic);
// //       if (!payload || payload.IMEI !== imei) return;

// //       const loc = this.extractLatLng(payload);

// //       // Store device data
// //       this.devices.set(imei, payload);

// //       // Convert to the format expected by frontend
// //       const formattedData = {
// //         imei: payload.IMEI,
// //         timestamp: payload.TIMESTAMP,
// //         vd: parseInt(payload.VD),
// //         load: parseInt(payload.LOAD),
// //         maxIndex: parseInt(payload.MAXINDEX),
// //         index: parseInt(payload.INDEX),
// //         stInterval: parseInt(payload.STINTERVAL),
// //         msgId: payload.MSGID,
// //         date: payload.DATE,
// //         asn11: payload.ASN_11,
// //         potp: payload.POTP,
// //         cotp: payload.COTP,
// //         prunst1: payload.PRUNST1,
// //         popfreq1: parseFloat(payload.POPFREQ1),
// //         popi1: parseFloat(payload.POPI1),
// //         popv1: parseFloat(payload.POPV1),
// //         popkw1: parseFloat(payload.POPKW1),
// //         pdc1v1: parseFloat(payload.PDC1V1),
// //         pdc1i1: parseFloat(payload.PDC1I1),
// //         pdkwh1: parseFloat(payload.PDKWH1),
// //         ptotkwh1: parseFloat(payload.PTOTKWH1),
// //         popflw1: parseFloat(payload.POPFLW1),
// //         popdwd1: parseFloat(payload.POPDWD1),
// //         poptotwd1: parseFloat(payload.POPTOTWD1),
// //         pdhr1: parseFloat(payload.PDHR1),
// //         ptothr1: parseFloat(payload.PTOTHR1),
// //         smainver: parseFloat(payload.CMAINVER),
// //         sm66ver: parseFloat(payload.CNXVER),
// //         rpm: parseFloat(payload.CRPM),
// //         CFLTBIT: parseFloat(payload.CFLTBIT),
// //         cinvtemp: parseFloat(payload.CINVTEMP),
// //         hstemp: parseFloat(payload.CHSTEMP),
// //         sigstr: parseFloat(payload.CSIGSTR),
// //         gridvolt: parseFloat(payload.CGRIDVOLT),
// //         gridcurr: parseFloat(payload.CGRIDCURR),
// //         sdn11: payload.SDN_11,
// //         remark: payload.REMARK,
// //         data: { ...payload, location: loc ?? null },
// //       };

// //       // Broadcast to WebSocket clients
// //       this.wsService.broadcast('pump-data', formattedData);
// //       console.log('Broadcasted on-demand data to clients for device', imei);

// //       //=============== For Two Server Forward ==================//
// //       //=============== For Two Server Forward ==================//
// //       //=============== For Two Server Forward ==================//
// //       // mqttForwarder.forwardMessage(imei, topic, payload).catch(err => {
// //       //   console.warn('mqttForwarder forward error (onDemand):', err?.message || err);
// //       // });
// //       //=============== For Two Server Forward ==================//
// //       //=============== For Two Server Forward ==================//
// //       //=============== For Two Server Forward ==================//


// //     } catch (error) {
// //       console.error(`Error processing on-demand data from ${topic}:`, error);
// //     }
// //   }



// //   async handleData(topic, payload) {
// //     // small helpers
// //     const safeNumber = (val, fallback = 0) => {
// //       const num = parseFloat(val);
// //       return Number.isFinite(num) && !isNaN(num) ? num : fallback;
// //     };

// //     const parseTimestamp = (val) => {
// //       if (val === undefined || val === null || val === '') return null;
// //       if (val instanceof Date) return isNaN(val.getTime()) ? null : val;
// //       const s = String(val).trim();
// //       if (/^[0-9]+$/.test(s)) {
// //         const n = Number(s);
// //         return s.length <= 10 ? new Date(n * 1000) : new Date(n);
// //       }
// //       const ymdhms = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}$/;
// //       if (ymdhms.test(s)) {
// //         const isoLike = s.replace(/\s+/, 'T');
// //         const d1 = new Date(isoLike);
// //         if (!isNaN(d1.getTime())) return d1;
// //         const d2 = new Date(isoLike + 'Z');
// //         if (!isNaN(d2.getTime())) return d2;
// //       }
// //       const dTry = new Date(s);
// //       return isNaN(dTry.getTime()) ? null : dTry;
// //     };

// //     try {
// //       const imei = this.extractImeiFromTopic(topic);
// //       if (!payload || String(payload.IMEI) !== String(imei)) {
// //         console.warn(`IMEI mismatch or missing payload for ${imei} — topic:${topic} payload.IMEI:${payload?.IMEI}`);
// //         return;
// //       }

// //       // parentId lookup with caching
// //       let parentId = null;
// //       try {
// //         const key = String(imei).trim();
// //         if (!this.deviceParentMap) this.deviceParentMap = new Map();

// //         if (this.deviceParentMap.has(key)) {
// //           parentId = this.deviceParentMap.get(key);
// //         } else {
// //           let deviceDoc = await Device.findOne({ imei: key }).select('parentId serialNo imei').lean();
// //           if (!deviceDoc && payload?.ASN_11) {
// //             const serial = String(payload.ASN_11).trim();
// //             deviceDoc = await Device.findOne({ serialNo: serial }).select('parentId serialNo imei').lean();
// //           }
// //           if (!deviceDoc) {
// //             const alt = key.replace(/^0+/, '');
// //             if (alt && alt !== key) {
// //               deviceDoc = await Device.findOne({ imei: alt }).select('parentId serialNo imei').lean();
// //             }
// //           }
// //           parentId = deviceDoc?.parentId ?? null;
// //           this.deviceParentMap.set(key, parentId);
// //         }
// //       } catch (err) {
// //         console.warn('ParentId lookup failed for imei', imei, err?.message || err);
// //         parentId = null;
// //       }

// //       // parse timestamp and location
// //       const parsedTs = parseTimestamp(payload.TIMESTAMP) || new Date();
// //       const loc = this.extractLatLng ? this.extractLatLng(payload) : null;

// //       // --- STEP 1: Save PumpHistoryData first (always) ---
// //       let savedHistory = null;
// //       try {
// //         const historyDoc = new PumpHistoryDataModel({
// //           imei,
// //           parentId,
// //           timestamp: parsedTs,
// //           payload,
// //           vd: safeNumber(payload.VD),
// //           load: safeNumber(payload.LOAD),
// //           popv1: safeNumber(payload.POPV1),
// //           popi1: safeNumber(payload.POPI1),
// //           popkw1: safeNumber(payload.POPKW1),
// //           pdkwh1: safeNumber(payload.PDKWH1),
// //           ptotkwh1: safeNumber(payload.PTOTKWH1),
// //           popflw1: safeNumber(payload.POPFLW1),
// //           rpm: safeNumber(payload.CRPM),
// //           cinvtemp: safeNumber(payload.CINVTEMP),
// //           hstemp: safeNumber(payload.CHSTEMP),
// //           sigstr: safeNumber(payload.CSIGSTR),
// //           gridvolt: safeNumber(payload.CGRIDVOLT),
// //           gridcurr: safeNumber(payload.CGRIDCURR),
// //           // normalize top-level FAULTCODE from payload variants (store for reference)
// //           FAULTCODE: safeNumber(payload.CFLTBIT ?? payload.FAULTCODE ?? payload.FAULT_CODE ?? payload.faultCode),
// //           location: loc ? { type: 'Point', coordinates: [loc.lng, loc.lat] }
// //             : { type: 'Point', coordinates: [safeNumber(payload.CLONG, 0), safeNumber(payload.CLAT, 0)] }
// //         });

// //         savedHistory = await historyDoc.save();
// //         console.log('History saved', imei, savedHistory._id, 'ts=', parsedTs.toISOString());
// //         this.wsService.broadcast('pump-history-data', { imei, data: savedHistory });
// //       } catch (err) {
// //         console.error('Error saving pump history', err);
// //         // still proceed to attempt pumpData update below (no early return)
// //       }

// //       // --- STEP 2: Normalize fault value (be tolerant to field names) ---
// //       let normalizedFault = 0;
// //       try {
// //         const candidate = payload.CFLTBIT ?? payload.FAULTCODE ?? payload.FAULT_CODE ?? payload.faultCode ?? payload.FaultCode ?? null;
// //         const n = Number(candidate);
// //         normalizedFault = Number.isFinite(n) && !isNaN(n) ? Math.floor(n) : 0;
// //       } catch (err) {
// //         normalizedFault = 0;
// //       }

// //       // As a fallback, if top-level history saved and has FAULTCODE use that
// //       if ((!normalizedFault || normalizedFault === 0) && savedHistory && savedHistory.FAULTCODE) {
// //         normalizedFault = Number(savedHistory.FAULTCODE) || 0;
// //       }

// //       // --- STEP 3: If fault present, insert FaultyDeviceData only if missing (idempotent) ---
// //       if (normalizedFault > 0) {
// //         try {
// //           // choose a match key: use imei + timestamp (use savedHistory timestamp if available)
// //           const matchTs = (savedHistory && savedHistory.timestamp) ? savedHistory.timestamp : parsedTs;
// //           const existing = await FaultyDeviceData.findOne({ imei, timestamp: matchTs }).lean();

// //           if (existing) {
// //             console.log('FaultyDeviceData already exists for', imei, 'ts=', matchTs.toISOString());
// //           } else {
// //             const faultyDoc = new FaultyDeviceData({
// //               imei,
// //               timestamp: matchTs,
// //               payload,
// //               parentId,
// //               vd: safeNumber(payload.VD),
// //               load: safeNumber(payload.LOAD),
// //               popv1: safeNumber(payload.POPFLW1 ?? payload.POPFLW ?? payload.POPV1), // tolerant
// //               popi1: safeNumber(payload.POPI1),
// //               popkw1: safeNumber(payload.POPKW1),
// //               pdkwh1: safeNumber(payload.PDKWH1),
// //               ptotkwh1: safeNumber(payload.PTOTKWH1),
// //               popflw1: safeNumber(payload.POPFLW1),
// //               rpm: safeNumber(payload.CRPM),
// //               cinvtemp: safeNumber(payload.CINVTEMP),
// //               hstemp: safeNumber(payload.CHSTEMP),
// //               sigstr: safeNumber(payload.CSIGSTR),
// //               gridvolt: safeNumber(payload.CGRIDVOLT),
// //               gridcurr: safeNumber(payload.CGRIDCURR),
// //               FAULTCODE: normalizedFault,
// //               location: loc ? { type: 'Point', coordinates: [loc.lng, loc.lat] }
// //                 : { type: 'Point', coordinates: [safeNumber(payload.CLONG, 0), safeNumber(payload.CLAT, 0)] }
// //             });

// //             const createdFault = await faultyDoc.save();
// //             console.log('Created FaultyDeviceData for', imei, 'id=', createdFault._id, 'FAULTCODE=', normalizedFault);
// //           }
// //         } catch (err) {
// //           console.error('Failed to create FaultyDeviceData', err);
// //         }
// //       } else {
// //         // no fault — log for debugging if needed (optional)
// //         // console.log('No fault bit set for', imei, 'ts=', parsedTs.toISOString());
// //       }

// //       // --- STEP 4: Update latest PumpData (unchanged) ---
// //       try {
// //         const computedTs = parsedTs;
// //         const numOrUndef = (v) => { const n = typeof v === 'number' ? v : parseFloat(v); return Number.isFinite(n) ? n : undefined; };
// //         const intOrUndef = (v) => { const n = typeof v === 'number' ? v : parseInt(v, 10); return Number.isFinite(n) ? n : undefined; };

// //         const dataRaw = {
// //           parentId,
// //           timestamp: computedTs,
// //           payload,
// //           vd: intOrUndef(payload.VD),
// //           load: intOrUndef(payload.LOAD),
// //           popv1: numOrUndef(payload.POPFREQ1 ?? payload.POPFREQ ?? payload.POPV1), // tolerant
// //           popi1: numOrUndef(payload.POPI1),
// //           popkw1: numOrUndef(payload.POPKW1),
// //           pdkwh1: numOrUndef(payload.PDKWH1),
// //           ptotkwh1: numOrUndef(payload.PTOTKWH1),
// //           popflw1: numOrUndef(payload.POPFLW1),
// //           rpm: numOrUndef(payload.CRPM),
// //           faultCode: numOrUndef(payload.CFLTBIT ?? payload.FAULTCODE ?? payload.FAULT_CODE),
// //           cinvtemp: numOrUndef(payload.CINVTEMP),
// //           hstemp: numOrUndef(payload.CHSTEMP),
// //           sigstr: numOrUndef(payload.CSIGSTR),
// //           gridvolt: numOrUndef(payload.CGRIDVOLT),
// //           gridcurr: numOrUndef(payload.CGRIDCURR),
// //           ...(loc ? { location: { type: 'Point', coordinates: [loc.lng, loc.lat] } } : {})
// //         };

// //         const dataToSet = Object.fromEntries(Object.entries(dataRaw).filter(([k, v]) => v !== undefined));
// //         const pumpData = await PumpData.findOneAndUpdate({ imei }, { $set: dataToSet }, { new: true, upsert: true });
// //         this.wsService.broadcast('pump-data', { imei, data: pumpData });


// //         //=============== For Two Server Forward ==================//
// //         //=============== For Two Server Forward ==================//
// //         //=============== For Two Server Forward ==================//
// //         // mqttForwarder.forwardMessage(imei, topic, payload).catch(err => {
// //         //   console.warn('mqttForwarder forward error (data):', err?.message || err);
// //         // });
// //         //=============== For Two Server Forward ==================//
// //         //=============== For Two Server Forward ==================//
// //         //=============== For Two Server Forward ==================//

// //       } catch (err) {
// //         console.error('Error updating latest pumpData', err);
// //       }

// //     } catch (error) {
// //       console.error(`Unhandled error in handleData for topic ${topic}:`, error);
// //     }
// //   }












// //   // --- Publish helpers ---
// //   async publishRealTimeData(imei, message, deviceData) {
// //     await this.emqxClient.connect();

// //     const topic = deviceData?.topic || `iiot-1/standalonesolarpump/${imei}/ondemand/sub`;
// //     try {
// //       this.emqxClient.publish(topic, message);
// //       console.log(`Published real-time data to ${topic}`);

// //       this.wsService.broadcast('realtime-data', {
// //         imei,
// //         data: message,
// //         timestamp: new Date().toISOString()
// //       });
// //     } catch (error) {
// //       console.error(`Failed to publish real-time data to ${topic}:`, error);
// //     }
// //   }

// //   async publishOnDemand(imei, message) {
// //     await this.emqxClient.connect();
// //     const topic = `iiot-1/standalonesolarpump/${imei}/ondemand/sub`;
// //     try {
// //       this.emqxClient.publish(topic, message);
// //       console.log(`Published on-demand to ${topic}`);
// //     } catch (error) {
// //       console.error(`Failed to publish on-demand to ${topic}:`, error);
// //     }
// //   }

// //   /**
// //    * Creates a real-time data message
// //    */
// //   createRealTimeMessage(imei, deviceData2) {
// //     if (deviceData2?.topic && deviceData2?.type === 'config') {
// //       const { topic, imei: _ignore, ...rest } = deviceData2;
// //       return rest;
// //     } else {
// //       return {
// //         CMD: deviceData2.CMD,
// //         IMEI: deviceData2.IMEI,
// //         MSGID: deviceData2.MSGID,
// //         SERIALNO: deviceData2.SERIALNO,
// //         TIMESTAMP: deviceData2.TIMESTAMP,
// //         TYPE: deviceData2.TYPE
// //       };
// //     }
// //   }

// //   stopPublishing(imei) {
// //     if (this.publishIntervals.has(imei)) {
// //       clearInterval(this.publishIntervals.get(imei));
// //       this.publishIntervals.delete(imei);
// //     }
// //   }

// //   stopRealTimePublishing(imei) {
// //     this.stopPublishing(imei);
// //   }

// //   startRealTimePublishing(imei, frequency, deviceData, customData = null) {
// //     this.stopPublishing(imei);
// //     const message = customData || this.createRealTimeMessage(imei, deviceData);
// //     this.publishRealTimeData(imei, message, deviceData);

// //     if (frequency) {
// //       const interval = setInterval(() => {
// //         const newMessage = customData || this.createRealTimeMessage(imei, deviceData);
// //         this.publishRealTimeData(imei, newMessage, deviceData);
// //       }, frequency * 1000);

// //       this.publishIntervals.set(imei, interval);
// //     }
// //   }

// //   sendOnDemandRequest(imei, frequency, deviceData, mode = 'ondemand') {
// //     this.stopPublishing(imei);

// //     if (frequency <= 0) return;

// //     if (mode === 'realtime') {
// //       this.startRealTimePublishing(imei, frequency, deviceData);
// //       return;
// //     }

// //     const message = deviceData;
// //     this.publishOnDemand(imei, message);

// //     const interval = setInterval(() => {
// //       message.TIMESTAMP = new Date().toISOString();
// //       message.MSGID = Math.floor(Math.random() * 1000).toString();
// //       this.publishOnDemand(imei, message);
// //     }, frequency * 1000);

// //     this.publishIntervals.set(imei, interval);
// //   }

// //   getDeviceData(imei) {
// //     return this.devices.get(imei) || null;
// //   }

// //   getAllDevices() {
// //     return Array.from(this.devices.entries()).map(([imei, data]) => ({ imei, data }));
// //   }

// //   extractImeiFromTopic(topic) {
// //     const parts = topic.split('/');
// //     if (parts.length >= 3) {
// //       return parts[2];
// //     }
// //     throw new Error(`Invalid topic format: ${topic}`);
// //   }
// // }


// // mqttConsumer.js


// import EMQXClient from '../config/emqx.js';
// import env from '../config/env.js';
// import Device from '../models/Device.js';
// import PumpData from '../models/PumpData.js';
// import PumpHistoryDataModel from '../models/PumpHistoryData.js';
// import FaultyDeviceData from '../models/FaultyDeviceData.js';
// import DeviceStatusService from './deviceStatus.js';
// import WebSocketService from './websocket.js';


// //=============== For Two Server Forward ==================//
// //=============== For Two Server Forward ==================//
// //=============== For Two Server Forward ==================//
// import mqttForwarder from './mqttForwarder.js';
// //=============== For Two Server Forward ==================//
// //=============== For Two Server Forward ==================//
// //=============== For Two Server Forward ==================//

// export default class MQTTConsumer {
//   constructor() {
//     this.changeStream = null;
//     this.emqxClient = new EMQXClient();
//     this.wsService = new WebSocketService();
//     this.deviceStatusService = new DeviceStatusService();
//     this.devices = new Map();
//     this.publishIntervals = new Map();
//     this.subscribedDevices = new Set();
//     this.subscribedTopics = new Set();
//     this.pollingInterval = null;
//     this.topicHandlers = new Map(); // keep only here
//     // this.subscribeDevices = new Set();
//     this.isMessageHandlerAttached = false;
//   }




//   // safeSubscribe(topic) {
//   //   if (this.subscribedTopics.has(topic)) return;
//   //   this.subscribedTopics.add(topic);
//   //   // this.emqxClient.subscribe(topic, this.dispatchMessage.bind(this));
//   //   this.emqxClient.subscribe(topic);
//   // }

//   safeSubscribe(topic) {
//     if (this.subscribedTopics.has(topic)) return;
//     this.emqxClient.subscribe(topic, (err) => {
//       if (err) {
//         console.error(`Subscribe failed: ${topic}`, err.message);
//       } else {
//         this.subscribedTopics.add(topic);
//         console.log(`Subscribed: ${topic}`);
//       }
//     });
//   }


//   // --- GPS helpers ---
//   // subscribeDevice(imei) {
//   //   if (!imei) {
//   //     console.warn("Cannot subscribe MQTT: IMEI missing");
//   //     return;
//   //   }

//   //   const topic = `iiot-1/standalonesolarpump/${imei}/#`;

//   //   if (this.subscribedDevices.has(imei)) {
//   //     console.log(`MQTT: Already subscribed → ${topic}`);
//   //     return;
//   //   }

//   //   this.emqxClient.subscribe(topic, (err) => {
//   //     if (err) {
//   //       console.error(`Failed to subscribe → ${topic}`, err.message);
//   //     } else {
//   //       this.subscribedDevices.add(imei);
//   //       console.log(`MQTT LIVE SUBSCRIBED → ${topic}`);
//   //     }
//   //   });
//   // }


//   // auto subscribe after register  

//   // async autoSubscribeExistingDevices() {
//   //   const devices = await Device.find({ imei: { $exists: true, $ne: null } });

//   //   for (const d of devices) {
//   //     // this.subscribeDevice(d.imei);
//   //   }

//   //   console.log(`Auto subscribed → ${devices.length} devices`);
//   // }

//   async autoSubscribeExistingDevices() {
//     const devices = await Device.find({ imei: { $exists: true, $ne: null } });

//     for (const d of devices) {
//       await this.subscribeToDevice(d.imei);
//       this.subscribedDevices.add(d.imei);
//     }

//     console.log(`Auto subscribed → ${devices.length} devices`);
//   }


//   dmmToDecimal(val) {
//     console.log("[dmmToDecimal] input:", val);
//     if (val == null) {
//       console.log("[dmmToDecimal] value is null/undefined");
//       return undefined;
//     }
//     if (typeof val === "number" && Number.isFinite(val)) {
//       console.log("[dmmToDecimal] already decimal number:", val);
//       return val;
//     }
//     if (typeof val !== "string") {
//       console.log("[dmmToDecimal] invalid type:", typeof val);
//       return undefined;
//     }
//     let s = val.trim().toUpperCase();
//     if (!s) {
//       console.log("[dmmToDecimal] empty string after trim");
//       return undefined;
//     }
//     let hemi = null;
//     const last = s.slice(-1);
//     if (/[NSEW]/.test(last)) {
//       hemi = last;
//       s = s.slice(0, -1);
//     }
//     console.log("[dmmToDecimal] cleaned string:", s, "hemi:", hemi);
//     s = s.replace(/[^\d.]/g, "");
//     if (!s) {
//       console.log("[dmmToDecimal] no numeric data after cleanup");
//       return undefined;
//     }
//     const num = parseFloat(s);
//     if (!Number.isFinite(num)) {
//       console.log("[dmmToDecimal] parseFloat failed");
//       return undefined;
//     }
//     const parts = s.split(".");
//     console.log("parts length", parts[0].length);
//     if (parts[0].length <= 2) {
//       const result =
//         hemi === "S" || hemi === "W" ? -Math.abs(num) : num;
//       console.log("[dmmToDecimal] decimal detected →", result);
//       return result;
//     }

//     else if (parts[0].length === 3) {
//       console.log("Length 3 for checkhing", num);
//       const degrees = parseInt(num / 10);
//       const minutes = parseFloat(num - degrees * 10);
//       let decimal = parseFloat(degrees + minutes / 60);
//       if (hemi === "S" || hemi === "W") decimal = -decimal;
//       const finalVal = Number(decimal.toFixed(6));
//       console.log("[dmmToDecimal] DMM converted →", finalVal, "(deg:", degrees, "min:", minutes, ")");
//       return finalVal;
//     }

//     else if (parts[0].length === 4) {
//       console.log("Length 4 for checking", num);
//       const degrees = parseInt(num / 100);
//       const minutes = parseFloat(num - degrees * 100);
//       let decimal = parseFloat(degrees + minutes / 60);
//       if (hemi === "S" || hemi === "W") decimal = -decimal;
//       const finalVal = Number(decimal.toFixed(6));
//       console.log("[dmmToDecimal] DMM converted →", finalVal, "(deg:", degrees, "min:", minutes, ")");
//       return finalVal;
//     }
//   }

//   extractLatLng(payload) {
//     // console.log("[extractLatLng] payload:", payload);
//     const rawLat = payload?.CLAT ?? payload?.LAT;
//     const rawLng = payload?.CLONG ?? payload?.LONG;
//     // console.log("[extractLatLng] rawLat:", rawLat, "rawLng:", rawLng);
//     const lat = this.dmmToDecimal(rawLat);
//     const lng = this.dmmToDecimal(rawLng);
//     // console.log("[extractLatLng] parsed lat/lng:", lat, lng);
//     if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
//       // console.log("[extractLatLng] invalid lat/lng");
//       return null;
//     }
//     if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
//       // console.log("[extractLatLng] lat/lng out of range");
//       return null;
//     }
//     const result = { lat, lng };
//     // console.log("[extractLatLng] final result:", result);
//     return result;
//   }



//   attachMessageHandler() {
//     if (this.isMessageHandlerAttached) return;

//     this.emqxClient.handleIncomingMessages(
//       this.dispatchMessage.bind(this)
//     );

//     this.isMessageHandlerAttached = true;
//     console.log('MQTT message handler attached ONLY ONCE');
//   }


//   // async init(server) {
//   //   try {
//   //     // Initialize WebSocket first
//   //     this.wsService.init(server);

//   //     // Connect to MQTT
//   //     await this.emqxClient.connect();
//   //     this.emqxClient.client.on('connect', () => {
//   //       console.log('MQTT fully connected');
//   //       this.attachMessageHandler();
//   //       // rebind message handler
//   //       // this.emqxClient.handleIncomingMessages(
//   //       //   this.dispatchMessage.bind(this)
//   //       // );
//   //     });


//   //     //  MQTT reconnect → re-subscribe all devices
//   //     this.emqxClient.client.on('connect', async () => {
//   //       console.log('MQTT fully connected');

//   //       // attach handler ONLY ONCE
//   //       this.attachMessageHandler();

//   //       // ALWAYS re-subscribe on connect
//   //       try {
//   //         this.subscribedTopics.clear();
//   //         this.subscribedDevices.clear();

//   //         const devices = await Device.find({
//   //           imei: { $exists: true, $ne: null }
//   //         }).select('imei');

//   //         for (const d of devices) {
//   //           await this.subscribeToDevice(d.imei);
//   //           this.subscribedDevices.add(d.imei);
//   //         }

//   //         console.log(`Re-subscribed ${devices.length} devices`);
//   //       } catch (err) {
//   //         console.error('Re-subscribe failed', err);
//   //       }
//   //     });


//   //     //=============== For Two Server Forward ==================//
//   //     //=============== For Two Server Forward ==================//
//   //     //=============== For Two Server Forward ==================//
//   //     await mqttForwarder.init();
//   //     //=============== For Two Server Forward ==================//
//   //     //=============== For Two Server Forward ==================//
//   //     //=============== For Two Server Forward ==================//




//   //     // Start polling for new devices
//   //     this.startDevicePolling();

//   //     // add pump history data
//   //     // this.emqxClient.handleIncomingMessages();

//   //     // this.emqxClient.handleIncomingMessages(
//   //     //   this.dispatchMessage.bind(this)
//   //     // );


//   //     // Subscribe to topics
//   //     // await this.subscribeToTopics();
//   //     await this.autoSubscribeExistingDevices();


//   //     console.log('MQTT Consumers and WebSocket server started successfully');
//   //   } catch (error) {
//   //     console.error('Failed to initialize services:', error);
//   //     throw error;
//   //   }
//   // }

//   // Start polling for new devices

//   async init(server) {
//   try {
//     // Initialize WebSocket first
//     this.wsService.init(server);

//     // Connect to MQTT
//     await this.emqxClient.connect();

//     // SINGLE connect listener (IMPORTANT)
//     this.emqxClient.client.on('connect', async () => {
//       console.log('MQTT fully connected');

//       // attach handler ONLY ONCE
//       this.attachMessageHandler();

//       // ALWAYS re-subscribe on connect
//       try {
//         this.subscribedTopics.clear();
//         this.subscribedDevices.clear();

//         const devices = await Device.find({
//           imei: { $exists: true, $ne: null }
//         }).select('imei');

//         for (const d of devices) {
//           await this.subscribeToDevice(d.imei);
//           this.subscribedDevices.add(d.imei);
//         }

//         console.log(`Re-subscribed ${devices.length} devices`);
//       } catch (err) {
//         console.error('Re-subscribe failed', err);
//       }
//     });

//     //=============== For Two Server Forward ==================//
//     await mqttForwarder.init();
//     //=============== For Two Server Forward ==================//

//     // Start polling for new devices
//     this.startDevicePolling();

//     // OPTIONAL (recommended to REMOVE to avoid double subscribe)
//     // await this.autoSubscribeExistingDevices();

//     console.log('MQTT Consumers and WebSocket server started successfully');

//   } catch (error) {
//     console.error('Failed to initialize services:', error);
//     throw error;
//   }
// }

//   startDevicePolling(intervalMs = 30000) { // Check every 30 seconds
//     this.pollingInterval = setInterval(async () => {
//       try {
//         await this.checkForNewDevices();
//       } catch (error) {
//         console.error('Error checking for new devices:', error);
//       }
//     }, intervalMs);

//     // Also check immediately on startup
//     this.checkForNewDevices();
//   }

//   // Stop polling
//   stopDevicePolling() {
//     if (this.pollingInterval) {
//       clearInterval(this.pollingInterval);
//       this.pollingInterval = null;
//     }
//   }

//   // Check for new devices and subscribe to them
//   async checkForNewDevices() {
//     try {
//       const currentDevices = (await Device.find().select('imei')).map(device => device.imei);

//       // Find devices that haven't been subscribed to yet
//       const newDevices = currentDevices.filter(imei => !this.subscribedDevices.has(imei));

//       if (newDevices.length > 0) {
//         console.log(`Found ${newDevices.length} new devices to subscribe to:`, newDevices);

//         for (const imei of newDevices) {
//           await this.subscribeToDevice(imei);
//           this.subscribedDevices.add(imei);
//         }
//       }
//     } catch (error) {
//       console.error('Error checking for new devices:', error);
//     }
//   }

//   // Subscribe to a single device
//   // async subscribeToDevice(imei) {
//   //   const topics = {
//   //     heartbeat: `iiot-1/standalonesolarpump/${imei}/heartbeat/pub`,
//   //     data: `iiot-1/standalonesolarpump/${imei}/data/pub`,
//   //     onDemand: `iiot-1/standalonesolarpump/${imei}/ondemand/pub`,
//   //     config: `iiot-1/standalonesolarpump/${imei}/config/pub`
//   //   };

//   //   // Register handlers for each topic
//   //   this.registerHandler(topics.onDemand, this.handleOnDemandData.bind(this));
//   //   this.registerHandler(topics.onDemand, this.forwardToWebSocket.bind(this));

//   //   this.registerHandler(topics.config, this.handleConfig.bind(this));
//   //   this.registerHandler(topics.config, this.forwardToWebSocket.bind(this));

//   //   this.registerHandler(topics.heartbeat, this.handleHeartbeat.bind(this));
//   //   this.registerHandler(topics.data, this.handleData.bind(this));

//   //   // Subscribe to topics with a single dispatcher
//   //   try {
//   //     this.emqxClient.subscribe(topics.onDemand, this.dispatchMessage.bind(this));
//   //     this.emqxClient.subscribe(topics.config, this.dispatchMessage.bind(this));
//   //     this.emqxClient.subscribe(topics.heartbeat, this.dispatchMessage.bind(this));
//   //     this.emqxClient.subscribe(topics.data, this.dispatchMessage.bind(this));

//   //     console.log(`Subscribed to topics for new device ${imei}`);
//   //   } catch (error) {
//   //     console.error(`Failed to subscribe to topics for new device ${imei}:`, error);
//   //   }
//   // }

//   async subscribeToDevice(imei) {
//     const topics = {
//       heartbeat: `iiot-1/standalonesolarpump/${imei}/heartbeat/pub`,
//       data: `iiot-1/standalonesolarpump/${imei}/data/pub`,
//       onDemand: `iiot-1/standalonesolarpump/${imei}/ondemand/pub`,
//       config: `iiot-1/standalonesolarpump/${imei}/config/pub`
//     };

//     // handlers (ONLY ONCE)
//     this.registerHandler(topics.data, this.handleData.bind(this));
//     this.registerHandler(topics.heartbeat, this.handleHeartbeat.bind(this));
//     this.registerHandler(topics.onDemand, this.handleOnDemandData.bind(this));
//     this.registerHandler(topics.config, this.handleConfig.bind(this));

//     // subscribe (ONLY ONCE)
//     this.safeSubscribe(topics.data);
//     this.safeSubscribe(topics.heartbeat);
//     this.safeSubscribe(topics.onDemand);
//     this.safeSubscribe(topics.config);

//     console.log(`MQTT subscribed safely for IMEI ${imei}`);
//   }


//   async subscribeToTopics() {
//     const deviceData = (await Device.find().select('imei')).map(device => device.imei);
//     for (const imei of deviceData) {
//       const topics = {
//         heartbeat: `iiot-1/standalonesolarpump/${imei}/heartbeat/pub`,
//         data: `iiot-1/standalonesolarpump/${imei}/data/pub`,
//         onDemand: `iiot-1/standalonesolarpump/${imei}/ondemand/pub`,
//         config: `iiot-1/standalonesolarpump/${imei}/config/pub`
//       };

//       // Register handlers for each topic
//       this.registerHandler(topics.onDemand, this.handleOnDemandData.bind(this));
//       this.registerHandler(topics.onDemand, this.forwardToWebSocket.bind(this));

//       this.registerHandler(topics.config, this.handleConfig.bind(this));
//       this.registerHandler(topics.config, this.forwardToWebSocket.bind(this));

//       this.registerHandler(topics.heartbeat, this.handleHeartbeat.bind(this));
//       this.registerHandler(topics.data, this.handleData.bind(this));

//       // Subscribe to topics with a single dispatcher
//       try {
//         this.emqxClient.subscribe(topics.onDemand, this.dispatchMessage.bind(this));
//         this.emqxClient.subscribe(topics.config, this.dispatchMessage.bind(this));
//         this.emqxClient.subscribe(topics.heartbeat, this.dispatchMessage.bind(this));
//         this.emqxClient.subscribe(topics.data, this.dispatchMessage.bind(this));

//         console.log(`Subscribed to topics for device ${imei}`);
//       } catch (error) {
//         console.error(`Failed to subscribe to topics for device ${imei}:`, error);
//       }
//     }
//   }

//   // Register multiple handlers for a topic
//   // registerHandler(topic, handler) {
//   //   if (!this.topicHandlers.has(topic)) {
//   //     this.topicHandlers.set(topic, []);
//   //   }
//   //   this.topicHandlers.get(topic).push(handler);
//   // }


//   registerHandler(topic, handler) {
//     if (!this.topicHandlers.has(topic)) {
//       this.topicHandlers.set(topic, []);
//     }

//     const handlers = this.topicHandlers.get(topic);

//     if (!handlers.some(h => h.name === handler.name)) {
//       handlers.push(handler);
//     }
//   }

//   // Dispatch message to all registered handlers
//   // dispatchMessage(topic, payload) {
//   //   if (this.topicHandlers.has(topic)) {
//   //     const handlers = this.topicHandlers.get(topic);
//   //     for (const handler of handlers) {
//   //       try {
//   //         handler(topic, payload);
//   //       } catch (error) {
//   //         console.error(`Error in handler for topic ${topic}:`, error);
//   //       }
//   //     }
//   //   }
//   // }

//   dispatchMessage(topic, payload) {
//     console.log('\n================ MESSAGE RECEIVED ================');
//     console.log(" MESSAGE RECEIVED:", topic);
//     console.log('\n================ MESSAGE RECEIVED ================');

//     if (this.topicHandlers.has(topic)) {
//       const handlers = this.topicHandlers.get(topic);
//       for (const handler of handlers) {
//         try {
//           handler(topic, payload);
//         } catch (error) {
//           console.error(`Error in handler for topic ${topic}:`, error);
//         }
//       }
//     }
//   }

//   setupWebSocketServer(server) {
//     this.wsService.init(server);

//     // Send current device data to new clients
//     this.wsService.onConnection((ws) => {
//       this.devices.forEach((data, imei) => {
//         ws.send(JSON.stringify({
//           type: 'device_update',
//           imei,
//           data
//         }));
//       });
//     });
//   }

//   forwardToWebSocket(topic, payload) {
//     try {
//       const imei = this.extractImeiFromTopic(topic);

//       if (!payload || payload.IMEI !== imei) {
//         console.warn(`IMEI mismatch in payload for ${imei}`);
//         return;
//       }

//       // Forward the raw payload directly to WebSocket
//       this.wsService.broadcast('pump-data', {
//         imei,
//         data: payload,
//         timestamp: new Date().toISOString()
//       });

//       console.log(`Forwarded on-demand data to WebSocket for ${imei}`);
//     } catch (error) {
//       console.error('Error forwarding data to WebSocket:', error);
//     }
//   }

//   async handleHeartbeat(topic, payload) {
//     try {
//       const imei = this.extractImeiFromTopic(topic);

//       if (!payload || payload.IMEI !== imei) {
//         console.warn(`IMEI mismatch or missing payload for ${imei}`);
//         return;
//       }

//       // Store device data
//       this.devices.set(imei, payload);

//       const loc = this.extractLatLng(payload);
//       const colorStatus = await this.deviceStatusService.updateDeviceStatus(imei, {
//         ...payload,
//         ...(loc ? { LAT: loc.lat, LONG: loc.lng } : {}),
//       });

//       console.log(`Heartbeat received for ${imei}, converted location:`, loc);
//       this.wsService.broadcast('device-status', {
//         imei,
//         // status: payload.ONLINE === 1 ? 'online' : 'offline',
//         status: Number(payload.ONLINE) === 1 ? 'online' : 'offline',

//         colorStatus,
//         location: loc ?? null,
//         rssi: payload.RSSI,
//         timestamp: payload.TIMESTAMP
//       });


//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//
//       // mqttForwarder.forwardMessage(imei, topic, payload).catch(err => {
//       //   console.warn('mqttForwarder.forwardMessage (heartbeat) failed', err?.message || err);
//       // });
//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//



//     } catch (error) {
//       console.error(`Error processing heartbeat from ${topic}:`, error);
//     }
//   }




//   async handleConfig(topic, payload) {
//     try {
//       const imei = this.extractImeiFromTopic(topic);

//       if (!payload || !payload.timestamp) {
//         console.warn(`Invalid payload or missing timestamp for ${imei}`);
//         return;
//       }

//       // Standard keys that we always expect
//       const standardKeys = ['timestamp', 'type', 'cmd', 'msgid', 'imei'];

//       // Create formatted data with standard fields
//       const formattedData = {
//         imei: imei,
//         timestamp: payload.timestamp,
//         type: payload.type || 'config',
//         command: payload.cmd || '',
//         messageId: payload.msgid || ''
//       };

//       // Process all non-standard keys as parameters
//       Object.keys(payload).forEach(key => {
//         if (!standardKeys.includes(key.toLowerCase())) {
//           const value = !isNaN(payload[key])
//             ? parseFloat(payload[key])
//             : payload[key];

//           // Preserve original key case but ensure consistent format
//           formattedData[key] = value;
//         }
//       });

//       // Store device config data
//       const deviceData = this.devices.get(imei) || {};
//       this.devices.set(imei, {
//         ...deviceData,
//         config: formattedData
//       });

//       // Broadcast to WebSocket clients
//       this.wsService.broadcast('device-config', formattedData);
//       console.log('Broadcasted config data for', imei, 'with', Object.keys(formattedData).length - 4, 'parameters');

//     } catch (error) {
//       console.error(`Error processing config data from ${topic}:`, error);
//     }
//   }

//   async handleOnDemandData(topic, payload) {
//     try {
//       const imei = this.extractImeiFromTopic(topic);
//       if (!payload || payload.IMEI !== imei) return;

//       const loc = this.extractLatLng(payload);

//       // Store device data
//       this.devices.set(imei, payload);

//       // Convert to the format expected by frontend
//       const formattedData = {
//         imei: payload.IMEI,
//         timestamp: payload.TIMESTAMP,
//         vd: parseInt(payload.VD),
//         load: parseInt(payload.LOAD),
//         maxIndex: parseInt(payload.MAXINDEX),
//         index: parseInt(payload.INDEX),
//         stInterval: parseInt(payload.STINTERVAL),
//         msgId: payload.MSGID,
//         date: payload.DATE,
//         asn11: payload.ASN_11,
//         potp: payload.POTP,
//         cotp: payload.COTP,
//         prunst1: payload.PRUNST1,
//         popfreq1: parseFloat(payload.POPFREQ1),
//         popi1: parseFloat(payload.POPI1),
//         popv1: parseFloat(payload.POPV1),
//         popkw1: parseFloat(payload.POPKW1),
//         pdc1v1: parseFloat(payload.PDC1V1),
//         pdc1i1: parseFloat(payload.PDC1I1),
//         pdkwh1: parseFloat(payload.PDKWH1),
//         ptotkwh1: parseFloat(payload.PTOTKWH1),
//         popflw1: parseFloat(payload.POPFLW1),
//         popdwd1: parseFloat(payload.POPDWD1),
//         poptotwd1: parseFloat(payload.POPTOTWD1),
//         pdhr1: parseFloat(payload.PDHR1),
//         ptothr1: parseFloat(payload.PTOTHR1),
//         smainver: parseFloat(payload.CMAINVER),
//         sm66ver: parseFloat(payload.CNXVER),
//         rpm: parseFloat(payload.CRPM),
//         CFLTBIT: parseFloat(payload.CFLTBIT),
//         cinvtemp: parseFloat(payload.CINVTEMP),
//         hstemp: parseFloat(payload.CHSTEMP),
//         sigstr: parseFloat(payload.CSIGSTR),
//         gridvolt: parseFloat(payload.CGRIDVOLT),
//         gridcurr: parseFloat(payload.CGRIDCURR),
//         sdn11: payload.SDN_11,
//         remark: payload.REMARK,
//         data: { ...payload, location: loc ?? null },
//       };

//       // Broadcast to WebSocket clients
//       this.wsService.broadcast('pump-data', formattedData);
//       // console.log('Broadcasted on-demand data to clients for device', imei);

//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//
//       // mqttForwarder.forwardMessage(imei, topic, payload).catch(err => {
//       //   console.warn('mqttForwarder forward error (onDemand):', err?.message || err);
//       // });
//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//


//     } catch (error) {
//       console.error(`Error processing on-demand data from ${topic}:`, error);
//     }
//   }



//   async handleData(topic, payload) {
//     // small helpers
//     const safeNumber = (val, fallback = 0) => {
//       const num = parseFloat(val);
//       return Number.isFinite(num) && !isNaN(num) ? num : fallback;
//     };

//     const parseTimestamp = (val) => {
//       if (val === undefined || val === null || val === '') return null;
//       if (val instanceof Date) return isNaN(val.getTime()) ? null : val;
//       const s = String(val).trim();
//       if (/^[0-9]+$/.test(s)) {
//         const n = Number(s);
//         return s.length <= 10 ? new Date(n * 1000) : new Date(n);
//       }
//       const ymdhms = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}$/;
//       if (ymdhms.test(s)) {
//         const isoLike = s.replace(/\s+/, 'T');
//         const d1 = new Date(isoLike);
//         if (!isNaN(d1.getTime())) return d1;
//         const d2 = new Date(isoLike + 'Z');
//         if (!isNaN(d2.getTime())) return d2;
//       }
//       const dTry = new Date(s);
//       return isNaN(dTry.getTime()) ? null : dTry;
//     };

//     try {
//       const imei = this.extractImeiFromTopic(topic);
//       if (!payload || String(payload.IMEI) !== String(imei)) {
//         console.warn(`IMEI mismatch or missing payload for ${imei} — topic:${topic} payload.IMEI:${payload?.IMEI}`);
//         return;
//       }

//       // parentId lookup with caching
//       let parentId = null;
//       try {
//         const key = String(imei).trim();
//         if (!this.deviceParentMap) this.deviceParentMap = new Map();

//         if (this.deviceParentMap.has(key)) {
//           parentId = this.deviceParentMap.get(key);
//         } else {
//           let deviceDoc = await Device.findOne({ imei: key }).select('parentId serialNo imei').lean();
//           if (!deviceDoc && payload?.ASN_11) {
//             const serial = String(payload.ASN_11).trim();
//             deviceDoc = await Device.findOne({ serialNo: serial }).select('parentId serialNo imei').lean();
//           }
//           if (!deviceDoc) {
//             const alt = key.replace(/^0+/, '');
//             if (alt && alt !== key) {
//               deviceDoc = await Device.findOne({ imei: alt }).select('parentId serialNo imei').lean();
//             }
//           }
//           parentId = deviceDoc?.parentId ?? null;
//           this.deviceParentMap.set(key, parentId);
//         }
//       } catch (err) {
//         console.warn('ParentId lookup failed for imei', imei, err?.message || err);
//         parentId = null;
//       }

//       // parse timestamp and location
//       const parsedTs = parseTimestamp(payload.TIMESTAMP) || new Date();
//       const loc = this.extractLatLng ? this.extractLatLng(payload) : null;

//       // --- STEP 1: Save PumpHistoryData first (always) ---
//       let savedHistory = null;
//       try {
//         const historyDoc = new PumpHistoryDataModel({
//           imei,
//           parentId,
//           timestamp: parsedTs,
//           payload,
//           vd: safeNumber(payload.VD),
//           load: safeNumber(payload.LOAD),
//           popv1: safeNumber(payload.POPV1),
//           popi1: safeNumber(payload.POPI1),
//           popkw1: safeNumber(payload.POPKW1),
//           pdkwh1: safeNumber(payload.PDKWH1),
//           ptotkwh1: safeNumber(payload.PTOTKWH1),
//           popflw1: safeNumber(payload.POPFLW1),
//           rpm: safeNumber(payload.CRPM),
//           cinvtemp: safeNumber(payload.CINVTEMP),
//           hstemp: safeNumber(payload.CHSTEMP),
//           sigstr: safeNumber(payload.CSIGSTR),
//           gridvolt: safeNumber(payload.CGRIDVOLT),
//           gridcurr: safeNumber(payload.CGRIDCURR),
//           // normalize top-level FAULTCODE from payload variants (store for reference)
//           FAULTCODE: safeNumber(payload.CFLTBIT ?? payload.FAULTCODE ?? payload.FAULT_CODE ?? payload.faultCode),
//           location: loc ? { type: 'Point', coordinates: [loc.lng, loc.lat] }
//             : { type: 'Point', coordinates: [safeNumber(payload.CLONG, 0), safeNumber(payload.CLAT, 0)] }
//         });

//         savedHistory = await historyDoc.save();
//         console.log('History saved', imei, savedHistory._id);
//       } catch (e) {
//         if (e.code === 11000) {
//           console.log('Duplicate history ignored for', imei);
//         } else {
//           throw e;
//         }
//       }

//       // --- STEP 2: Normalize fault value (be tolerant to field names) ---
//       let normalizedFault = 0;
//       try {
//         const candidate = payload.CFLTBIT ?? payload.FAULTCODE ?? payload.FAULT_CODE ?? payload.faultCode ?? payload.FaultCode ?? null;
//         const n = Number(candidate);
//         normalizedFault = Number.isFinite(n) && !isNaN(n) ? Math.floor(n) : 0;
//       } catch (err) {
//         normalizedFault = 0;
//       }

//       // As a fallback, if top-level history saved and has FAULTCODE use that
//       if ((!normalizedFault || normalizedFault === 0) && savedHistory && savedHistory.FAULTCODE) {
//         normalizedFault = Number(savedHistory.FAULTCODE) || 0;
//       }

//       // --- STEP 3: If fault present, insert FaultyDeviceData only if missing (idempotent) ---
//       if (normalizedFault > 0) {
//         try {
//           // choose a match key: use imei + timestamp (use savedHistory timestamp if available)
//           const matchTs = (savedHistory && savedHistory.timestamp) ? savedHistory.timestamp : parsedTs;
//           const existing = await FaultyDeviceData.findOne({ imei, timestamp: matchTs }).lean();

//           if (existing) {
//             console.log('FaultyDeviceData already exists for', imei, 'ts=', matchTs.toISOString());
//           } else {
//             const faultyDoc = new FaultyDeviceData({
//               imei,
//               timestamp: matchTs,
//               payload,
//               parentId,
//               vd: safeNumber(payload.VD),
//               load: safeNumber(payload.LOAD),
//               popv1: safeNumber(payload.POPFLW1 ?? payload.POPFLW ?? payload.POPV1), // tolerant
//               popi1: safeNumber(payload.POPI1),
//               popkw1: safeNumber(payload.POPKW1),
//               pdkwh1: safeNumber(payload.PDKWH1),
//               ptotkwh1: safeNumber(payload.PTOTKWH1),
//               popflw1: safeNumber(payload.POPFLW1),
//               rpm: safeNumber(payload.CRPM),
//               cinvtemp: safeNumber(payload.CINVTEMP),
//               hstemp: safeNumber(payload.CHSTEMP),
//               sigstr: safeNumber(payload.CSIGSTR),
//               gridvolt: safeNumber(payload.CGRIDVOLT),
//               gridcurr: safeNumber(payload.CGRIDCURR),
//               FAULTCODE: normalizedFault,
//               location: loc ? { type: 'Point', coordinates: [loc.lng, loc.lat] }
//                 : { type: 'Point', coordinates: [safeNumber(payload.CLONG, 0), safeNumber(payload.CLAT, 0)] }
//             });

//             const createdFault = await faultyDoc.save();
//             console.log('Created FaultyDeviceData for', imei, 'id=', createdFault._id, 'FAULTCODE=', normalizedFault);
//           }
//         } catch (err) {
//           console.error('Failed to create FaultyDeviceData', err);
//         }
//       } else {
//         // no fault — log for debugging if needed (optional)
//         // console.log('No fault bit set for', imei, 'ts=', parsedTs.toISOString());
//       }

//       // --- STEP 4: Update latest PumpData (unchanged) ---
//       try {
//         const computedTs = parsedTs;
//         const numOrUndef = (v) => { const n = typeof v === 'number' ? v : parseFloat(v); return Number.isFinite(n) ? n : undefined; };
//         const intOrUndef = (v) => { const n = typeof v === 'number' ? v : parseInt(v, 10); return Number.isFinite(n) ? n : undefined; };

//         const dataRaw = {
//           parentId,
//           timestamp: computedTs,
//           payload,
//           vd: intOrUndef(payload.VD),
//           load: intOrUndef(payload.LOAD),
//           popv1: numOrUndef(payload.POPFREQ1 ?? payload.POPFREQ ?? payload.POPV1), // tolerant
//           popi1: numOrUndef(payload.POPI1),
//           popkw1: numOrUndef(payload.POPKW1),
//           pdkwh1: numOrUndef(payload.PDKWH1),
//           ptotkwh1: numOrUndef(payload.PTOTKWH1),
//           popflw1: numOrUndef(payload.POPFLW1),
//           rpm: numOrUndef(payload.CRPM),
//           faultCode: numOrUndef(payload.CFLTBIT ?? payload.FAULTCODE ?? payload.FAULT_CODE),
//           cinvtemp: numOrUndef(payload.CINVTEMP),
//           hstemp: numOrUndef(payload.CHSTEMP),
//           sigstr: numOrUndef(payload.CSIGSTR),
//           gridvolt: numOrUndef(payload.CGRIDVOLT),
//           gridcurr: numOrUndef(payload.CGRIDCURR),
//           ...(loc ? { location: { type: 'Point', coordinates: [loc.lng, loc.lat] } } : {})
//         };

//         const dataToSet = Object.fromEntries(Object.entries(dataRaw).filter(([k, v]) => v !== undefined));
//         const pumpData = await PumpData.findOneAndUpdate({ imei }, { $set: dataToSet }, { new: true, upsert: true });
//         this.wsService.broadcast('pump-data', { imei, data: pumpData });


//         //=============== For Two Server Forward ==================//
//         //=============== For Two Server Forward ==================//
//         //=============== For Two Server Forward ==================//
//         // mqttForwarder.forwardMessage(imei, topic, payload).catch(err => {
//         //   console.warn('mqttForwarder forward error (data):', err?.message || err);
//         // });
//         //=============== For Two Server Forward ==================//
//         //=============== For Two Server Forward ==================//
//         //=============== For Two Server Forward ==================//

//       } catch (err) {
//         console.error('Error updating latest pumpData', err);
//       }

//     } catch (error) {
//       console.error(`Unhandled error in handleData for topic ${topic}:`, error);
//     }
//   }












//   // --- Publish helpers ---
//   // async publishRealTimeData(imei, message, deviceData) {
//   //   await this.emqxClient.connect();

//   //   const topic = deviceData?.topic || `iiot-1/standalonesolarpump/${imei}/ondemand/sub`;
//   //   try {
//   //     this.emqxClient.publish(topic, message);
//   //     console.log(`Published real-time data to ${topic}`);

//   //     this.wsService.broadcast('realtime-data', {
//   //       imei,
//   //       data: message,
//   //       timestamp: new Date().toISOString()
//   //     });
//   //   } catch (error) {
//   //     console.error(`Failed to publish real-time data to ${topic}:`, error);
//   //   }
//   // }

//   // async publishOnDemand(imei, message) {
//   //   await this.emqxClient.connect();
//   //   const topic = `iiot-1/standalonesolarpump/${imei}/ondemand/sub`;
//   //   try {
//   //     this.emqxClient.publish(topic, message);
//   //     console.log(`Published on-demand to ${topic}`);
//   //   } catch (error) {
//   //     console.error(`Failed to publish on-demand to ${topic}:`, error);
//   //   }
//   // }

//   async publishRealTimeData(imei, message, deviceData) {
//     const topic =
//       deviceData?.topic ||
//       `iiot-1/standalonesolarpump/${imei}/ondemand/sub`;

//     try {
//       this.emqxClient.publish(topic, message);

//       this.wsService.broadcast('realtime-data', {
//         imei,
//         data: message,
//         timestamp: new Date().toISOString()
//       });
//     } catch (error) {
//       console.error(`Failed to publish real-time data to ${topic}:`, error);
//     }
//   }



//   async publishOnDemand(imei, message) {
//     const topic = `iiot-1/standalonesolarpump/${imei}/ondemand/sub`;

//     try {
//       this.emqxClient.publish(topic, message);
//     } catch (error) {
//       console.error(`Failed to publish on-demand to ${topic}:`, error);
//     }
//   }



//   /**
//    * Creates a real-time data message
//    */
//   createRealTimeMessage(imei, deviceData2) {
//     if (deviceData2?.topic && deviceData2?.type === 'config') {
//       const { topic, imei: _ignore, ...rest } = deviceData2;
//       return rest;
//     } else {
//       return {
//         CMD: deviceData2.CMD,
//         IMEI: deviceData2.IMEI,
//         MSGID: deviceData2.MSGID,
//         SERIALNO: deviceData2.SERIALNO,
//         TIMESTAMP: deviceData2.TIMESTAMP,
//         TYPE: deviceData2.TYPE
//       };
//     }
//   }

//   stopPublishing(imei) {
//     if (this.publishIntervals.has(imei)) {
//       clearInterval(this.publishIntervals.get(imei));
//       this.publishIntervals.delete(imei);
//     }
//   }

//   stopRealTimePublishing(imei) {
//     this.stopPublishing(imei);
//   }

//   startRealTimePublishing(imei, frequency, deviceData, customData = null) {
//     this.stopPublishing(imei);
//     const message = customData || this.createRealTimeMessage(imei, deviceData);
//     this.publishRealTimeData(imei, message, deviceData);

//     if (frequency) {
//       const interval = setInterval(() => {
//         const newMessage = customData || this.createRealTimeMessage(imei, deviceData);
//         this.publishRealTimeData(imei, newMessage, deviceData);
//       }, frequency * 1000);

//       this.publishIntervals.set(imei, interval);
//     }
//   }

//   sendOnDemandRequest(imei, frequency, deviceData, mode = 'ondemand') {
//     this.stopPublishing(imei);

//     if (frequency <= 0) return;

//     if (mode === 'realtime') {
//       this.startRealTimePublishing(imei, frequency, deviceData);
//       return;
//     }

//     const message = deviceData;
//     this.publishOnDemand(imei, message);

//     const interval = setInterval(() => {
//       message.TIMESTAMP = new Date().toISOString();
//       message.MSGID = Math.floor(Math.random() * 1000).toString();
//       this.publishOnDemand(imei, message);
//     }, frequency * 1000);

//     this.publishIntervals.set(imei, interval);
//   }

//   getDeviceData(imei) {
//     return this.devices.get(imei) || null;
//   }

//   getAllDevices() {
//     return Array.from(this.devices.entries()).map(([imei, data]) => ({ imei, data }));
//   }

//   extractImeiFromTopic(topic) {
//     const parts = topic.split('/');
//     if (parts.length >= 3) {
//       return parts[2];
//     }
//     throw new Error(`Invalid topic format: ${topic}`);
//   }
// }


// ============================================================
// ============================================================
// ============================================================
// ============================================================
// ============================================================
// ============================================================
// ============================================================
// ============================================================
// ============================================================
// ============================================================
// ============================================================
// ============================================================



// import EMQXClient from '../config/emqx.js';
// import env from '../config/env.js';
// import Device from '../models/Device.js';
// import PumpData from '../models/PumpData.js';
// import PumpHistoryDataModel from '../models/PumpHistoryData.js';
// import FaultyDeviceData from '../models/FaultyDeviceData.js';
// import DeviceStatusService from './deviceStatus.js';
// import WebSocketService from './websocket.js';


// //=============== For Two Server Forward ==================//
// //=============== For Two Server Forward ==================//
// //=============== For Two Server Forward ==================//
// import mqttForwarder from './mqttForwarder.js';
// //=============== For Two Server Forward ==================//
// //=============== For Two Server Forward ==================//
// //=============== For Two Server Forward ==================//

// export default class MQTTConsumer {
//   constructor() {
//     this.changeStream = null;
//     this.emqxClient = new EMQXClient();
//     this.wsService = new WebSocketService();
//     this.deviceStatusService = new DeviceStatusService();
//     this.devices = new Map();
//     this.publishIntervals = new Map();
//     this.subscribedDevices = new Set();
//     this.subscribedTopics = new Set();
//     this.pollingInterval = null;
//     this.topicHandlers = new Map(); // keep only here
//     // this.subscribeDevices = new Set();
//   }



//   safeSubscribe(topic) {
//     if (this.subscribedTopics.has(topic)) return;
//     this.subscribedTopics.add(topic);
//     // this.emqxClient.subscribe(topic, this.dispatchMessage.bind(this));
//     this.emqxClient.subscribe(topic);
//   }




//   // --- GPS helpers ---
//   // subscribeDevice(imei) {
//   //   if (!imei) {
//   //     console.warn("Cannot subscribe MQTT: IMEI missing");
//   //     return;
//   //   }

//   //   const topic = `iiot-1/standalonesolarpump/${imei}/#`;

//   //   if (this.subscribedDevices.has(imei)) {
//   //     console.log(`MQTT: Already subscribed → ${topic}`);
//   //     return;
//   //   }

//   //   this.emqxClient.subscribe(topic, (err) => {
//   //     if (err) {
//   //       console.error(`Failed to subscribe → ${topic}`, err.message);
//   //     } else {
//   //       this.subscribedDevices.add(imei);
//   //       console.log(`MQTT LIVE SUBSCRIBED → ${topic}`);
//   //     }
//   //   });
//   // }


//   // auto subscribe after register  

//   // async autoSubscribeExistingDevices() {
//   //   const devices = await Device.find({ imei: { $exists: true, $ne: null } });

//   //   for (const d of devices) {
//   //     // this.subscribeDevice(d.imei);
//   //   }

//   //   console.log(`Auto subscribed → ${devices.length} devices`);
//   // }

//   async autoSubscribeExistingDevices() {
//     const devices = await Device.find({ imei: { $exists: true, $ne: null } });

//     for (const d of devices) {
//       await this.subscribeToDevice(d.imei);
//       this.subscribedDevices.add(d.imei);
//     }

//     console.log(`Auto subscribed → ${devices.length} devices`);
//   }


//   dmmToDecimal(val) {
//     console.log("[dmmToDecimal] input:", val);
//     if (val == null) {
//       console.log("[dmmToDecimal] value is null/undefined");
//       return undefined;
//     }
//     if (typeof val === "number" && Number.isFinite(val)) {
//       console.log("[dmmToDecimal] already decimal number:", val);
//       return val;
//     }
//     if (typeof val !== "string") {
//       console.log("[dmmToDecimal] invalid type:", typeof val);
//       return undefined;
//     }
//     let s = val.trim().toUpperCase();
//     if (!s) {
//       console.log("[dmmToDecimal] empty string after trim");
//       return undefined;
//     }
//     let hemi = null;
//     const last = s.slice(-1);
//     if (/[NSEW]/.test(last)) {
//       hemi = last;
//       s = s.slice(0, -1);
//     }
//     console.log("[dmmToDecimal] cleaned string:", s, "hemi:", hemi);
//     s = s.replace(/[^\d.]/g, "");
//     if (!s) {
//       console.log("[dmmToDecimal] no numeric data after cleanup");
//       return undefined;
//     }
//     const num = parseFloat(s);
//     if (!Number.isFinite(num)) {
//       console.log("[dmmToDecimal] parseFloat failed");
//       return undefined;
//     }
//     const parts = s.split(".");
//     console.log("parts length", parts[0].length);
//     if (parts[0].length <= 2) {
//       const result =
//         hemi === "S" || hemi === "W" ? -Math.abs(num) : num;
//       console.log("[dmmToDecimal] decimal detected →", result);
//       return result;
//     }

//     else if (parts[0].length === 3) {
//       console.log("Length 3 for checkhing", num);
//       const degrees = parseInt(num / 10);
//       const minutes = parseFloat(num - degrees * 10);
//       let decimal = parseFloat(degrees + minutes / 60);
//       if (hemi === "S" || hemi === "W") decimal = -decimal;
//       const finalVal = Number(decimal.toFixed(6));
//       console.log("[dmmToDecimal] DMM converted →", finalVal, "(deg:", degrees, "min:", minutes, ")");
//       return finalVal;
//     }

//     else if (parts[0].length === 4) {
//       console.log("Length 4 for checking", num);
//       const degrees = parseInt(num / 100);
//       const minutes = parseFloat(num - degrees * 100);
//       let decimal = parseFloat(degrees + minutes / 60);
//       if (hemi === "S" || hemi === "W") decimal = -decimal;
//       const finalVal = Number(decimal.toFixed(6));
//       console.log("[dmmToDecimal] DMM converted →", finalVal, "(deg:", degrees, "min:", minutes, ")");
//       return finalVal;
//     }
//   }

//   extractLatLng(payload) {
//     // console.log("[extractLatLng] payload:", payload);
//     const rawLat = payload?.CLAT ?? payload?.LAT;
//     const rawLng = payload?.CLONG ?? payload?.LONG;
//     // console.log("[extractLatLng] rawLat:", rawLat, "rawLng:", rawLng);
//     const lat = this.dmmToDecimal(rawLat);
//     const lng = this.dmmToDecimal(rawLng);
//     // console.log("[extractLatLng] parsed lat/lng:", lat, lng);
//     if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
//       // console.log("[extractLatLng] invalid lat/lng");
//       return null;
//     }
//     if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
//       // console.log("[extractLatLng] lat/lng out of range");
//       return null;
//     }
//     const result = { lat, lng };
//     // console.log("[extractLatLng] final result:", result);
//     return result;
//   }






//   async init(server) {
//     try {
//       // Initialize WebSocket first
//       this.wsService.init(server);

//       // Connect to MQTT
//       await this.emqxClient.connect();


//       //  MQTT reconnect → re-subscribe all devices
//       this.emqxClient.client.on('reconnect', async () => {
//         console.log(' MQTT reconnected, re-subscribing all devices');

//         try {
//           //  RESET local cache 
//           this.subscribedTopics.clear();
//           this.subscribedDevices.clear();

//           const devices = await Device.find({
//             imei: { $exists: true, $ne: null }
//           }).select('imei');

//           for (const d of devices) {
//             await this.subscribeToDevice(d.imei);
//             this.subscribedDevices.add(d.imei);
//           }

//           console.log(` Re-subscribed ${devices.length} devices after reconnect`);
//         } catch (err) {
//           console.error(' Re-subscribe failed on reconnect', err);
//         }
//       });



//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//
//       await mqttForwarder.init();
//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//




//       // Start polling for new devices
//       this.startDevicePolling();

//       // add pump history data
//       // this.emqxClient.handleIncomingMessages();

//       this.emqxClient.handleIncomingMessages(
//         this.dispatchMessage.bind(this)
//       );


//       // Subscribe to topics
//       // await this.subscribeToTopics();
//       await this.autoSubscribeExistingDevices();


//       console.log('MQTT Consumers and WebSocket server started successfully');
//     } catch (error) {
//       console.error('Failed to initialize services:', error);
//       throw error;
//     }
//   }

//   // Start polling for new devices
//   startDevicePolling(intervalMs = 30000) { // Check every 30 seconds
//     this.pollingInterval = setInterval(async () => {
//       try {
//         await this.checkForNewDevices();
//       } catch (error) {
//         console.error('Error checking for new devices:', error);
//       }
//     }, intervalMs);

//     // Also check immediately on startup
//     this.checkForNewDevices();
//   }

//   // Stop polling
//   stopDevicePolling() {
//     if (this.pollingInterval) {
//       clearInterval(this.pollingInterval);
//       this.pollingInterval = null;
//     }
//   }

//   // Check for new devices and subscribe to them
//   async checkForNewDevices() {
//     try {
//       const currentDevices = (await Device.find().select('imei')).map(device => device.imei);

//       // Find devices that haven't been subscribed to yet
//       const newDevices = currentDevices.filter(imei => !this.subscribedDevices.has(imei));

//       if (newDevices.length > 0) {
//         console.log(`Found ${newDevices.length} new devices to subscribe to:`, newDevices);

//         for (const imei of newDevices) {
//           await this.subscribeToDevice(imei);
//           this.subscribedDevices.add(imei);
//         }
//       }
//     } catch (error) {
//       console.error('Error checking for new devices:', error);
//     }
//   }

//   // Subscribe to a single device
//   // async subscribeToDevice(imei) {
//   //   const topics = {
//   //     heartbeat: `iiot-1/standalonesolarpump/${imei}/heartbeat/pub`,
//   //     data: `iiot-1/standalonesolarpump/${imei}/data/pub`,
//   //     onDemand: `iiot-1/standalonesolarpump/${imei}/ondemand/pub`,
//   //     config: `iiot-1/standalonesolarpump/${imei}/config/pub`
//   //   };

//   //   // Register handlers for each topic
//   //   this.registerHandler(topics.onDemand, this.handleOnDemandData.bind(this));
//   //   this.registerHandler(topics.onDemand, this.forwardToWebSocket.bind(this));

//   //   this.registerHandler(topics.config, this.handleConfig.bind(this));
//   //   this.registerHandler(topics.config, this.forwardToWebSocket.bind(this));

//   //   this.registerHandler(topics.heartbeat, this.handleHeartbeat.bind(this));
//   //   this.registerHandler(topics.data, this.handleData.bind(this));

//   //   // Subscribe to topics with a single dispatcher
//   //   try {
//   //     this.emqxClient.subscribe(topics.onDemand, this.dispatchMessage.bind(this));
//   //     this.emqxClient.subscribe(topics.config, this.dispatchMessage.bind(this));
//   //     this.emqxClient.subscribe(topics.heartbeat, this.dispatchMessage.bind(this));
//   //     this.emqxClient.subscribe(topics.data, this.dispatchMessage.bind(this));

//   //     console.log(`Subscribed to topics for new device ${imei}`);
//   //   } catch (error) {
//   //     console.error(`Failed to subscribe to topics for new device ${imei}:`, error);
//   //   }
//   // }

//   async subscribeToDevice(imei) {
//     const topics = {
//       heartbeat: `iiot-1/standalonesolarpump/${imei}/heartbeat/pub`,
//       data: `iiot-1/standalonesolarpump/${imei}/data/pub`,
//       onDemand: `iiot-1/standalonesolarpump/${imei}/ondemand/pub`,
//       config: `iiot-1/standalonesolarpump/${imei}/config/pub`
//     };

//     // handlers (ONLY ONCE)
//     this.registerHandler(topics.data, this.handleData.bind(this));
//     this.registerHandler(topics.heartbeat, this.handleHeartbeat.bind(this));
//     this.registerHandler(topics.onDemand, this.handleOnDemandData.bind(this));
//     this.registerHandler(topics.config, this.handleConfig.bind(this));

//     // subscribe (ONLY ONCE)
//     this.safeSubscribe(topics.data);
//     this.safeSubscribe(topics.heartbeat);
//     this.safeSubscribe(topics.onDemand);
//     this.safeSubscribe(topics.config);

//     console.log(`MQTT subscribed safely for IMEI ${imei}`);
//   }


//   async subscribeToTopics() {
//     const deviceData = (await Device.find().select('imei')).map(device => device.imei);
//     for (const imei of deviceData) {
//       const topics = {
//         heartbeat: `iiot-1/standalonesolarpump/${imei}/heartbeat/pub`,
//         data: `iiot-1/standalonesolarpump/${imei}/data/pub`,
//         onDemand: `iiot-1/standalonesolarpump/${imei}/ondemand/pub`,
//         config: `iiot-1/standalonesolarpump/${imei}/config/pub`
//       };

//       // Register handlers for each topic
//       this.registerHandler(topics.onDemand, this.handleOnDemandData.bind(this));
//       this.registerHandler(topics.onDemand, this.forwardToWebSocket.bind(this));

//       this.registerHandler(topics.config, this.handleConfig.bind(this));
//       this.registerHandler(topics.config, this.forwardToWebSocket.bind(this));

//       this.registerHandler(topics.heartbeat, this.handleHeartbeat.bind(this));
//       this.registerHandler(topics.data, this.handleData.bind(this));

//       // Subscribe to topics with a single dispatcher
//       try {
//         this.emqxClient.subscribe(topics.onDemand, this.dispatchMessage.bind(this));
//         this.emqxClient.subscribe(topics.config, this.dispatchMessage.bind(this));
//         this.emqxClient.subscribe(topics.heartbeat, this.dispatchMessage.bind(this));
//         this.emqxClient.subscribe(topics.data, this.dispatchMessage.bind(this));

//         console.log(`Subscribed to topics for device ${imei}`);
//       } catch (error) {
//         console.error(`Failed to subscribe to topics for device ${imei}:`, error);
//       }
//     }
//   }

//   // Register multiple handlers for a topic
//   // registerHandler(topic, handler) {
//   //   if (!this.topicHandlers.has(topic)) {
//   //     this.topicHandlers.set(topic, []);
//   //   }
//   //   this.topicHandlers.get(topic).push(handler);
//   // }


//   registerHandler(topic, handler) {
//     if (!this.topicHandlers.has(topic)) {
//       this.topicHandlers.set(topic, []);
//     }

//     const handlers = this.topicHandlers.get(topic);

//     if (!handlers.some(h => h.name === handler.name)) {
//       handlers.push(handler);
//     }
//   }

//   // Dispatch message to all registered handlers
//   dispatchMessage(topic, payload) {
//     if (this.topicHandlers.has(topic)) {
//       const handlers = this.topicHandlers.get(topic);
//       for (const handler of handlers) {
//         try {
//           handler(topic, payload);
//         } catch (error) {
//           console.error(`Error in handler for topic ${topic}:`, error);
//         }
//       }
//     }
//   }

//   setupWebSocketServer(server) {
//     this.wsService.init(server);

//     // Send current device data to new clients
//     this.wsService.onConnection((ws) => {
//       this.devices.forEach((data, imei) => {
//         ws.send(JSON.stringify({
//           type: 'device_update',
//           imei,
//           data
//         }));
//       });
//     });
//   }

//   forwardToWebSocket(topic, payload) {
//     try {
//       const imei = this.extractImeiFromTopic(topic);

//       if (!payload || payload.IMEI !== imei) {
//         console.warn(`IMEI mismatch in payload for ${imei}`);
//         return;
//       }

//       // Forward the raw payload directly to WebSocket
//       this.wsService.broadcast('pump-data', {
//         imei,
//         data: payload,
//         timestamp: new Date().toISOString()
//       });

//       console.log(`Forwarded on-demand data to WebSocket for ${imei}`);
//     } catch (error) {
//       console.error('Error forwarding data to WebSocket:', error);
//     }
//   }

//   async handleHeartbeat(topic, payload) {
//     try {
//       const imei = this.extractImeiFromTopic(topic);

//       if (!payload || payload.IMEI !== imei) {
//         console.warn(`IMEI mismatch or missing payload for ${imei}`);
//         return;
//       }

//       // Store device data
//       this.devices.set(imei, payload);

//       const loc = this.extractLatLng(payload);
//       const colorStatus = await this.deviceStatusService.updateDeviceStatus(imei, {
//         ...payload,
//         ...(loc ? { LAT: loc.lat, LONG: loc.lng } : {}),
//       });

//       console.log(`Heartbeat received for ${imei}, converted location:`, loc);
//       this.wsService.broadcast('device-status', {
//         imei,
//         // status: payload.ONLINE === 1 ? 'online' : 'offline',
//         status: Number(payload.ONLINE) === 1 ? 'online' : 'offline',

//         colorStatus,
//         location: loc ?? null,
//         rssi: payload.RSSI,
//         timestamp: payload.TIMESTAMP
//       });


//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//
//       // mqttForwarder.forwardMessage(imei, topic, payload).catch(err => {
//       //   console.warn('mqttForwarder.forwardMessage (heartbeat) failed', err?.message || err);
//       // });
//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//



//     } catch (error) {
//       console.error(`Error processing heartbeat from ${topic}:`, error);
//     }
//   }




//   async handleConfig(topic, payload) {
//     try {
//       const imei = this.extractImeiFromTopic(topic);

//       if (!payload || !payload.timestamp) {
//         console.warn(`Invalid payload or missing timestamp for ${imei}`);
//         return;
//       }

//       // Standard keys that we always expect
//       const standardKeys = ['timestamp', 'type', 'cmd', 'msgid', 'imei'];

//       // Create formatted data with standard fields
//       const formattedData = {
//         imei: imei,
//         timestamp: payload.timestamp,
//         type: payload.type || 'config',
//         command: payload.cmd || '',
//         messageId: payload.msgid || ''
//       };

//       // Process all non-standard keys as parameters
//       Object.keys(payload).forEach(key => {
//         if (!standardKeys.includes(key.toLowerCase())) {
//           const value = !isNaN(payload[key])
//             ? parseFloat(payload[key])
//             : payload[key];

//           // Preserve original key case but ensure consistent format
//           formattedData[key] = value;
//         }
//       });

//       // Store device config data
//       const deviceData = this.devices.get(imei) || {};
//       this.devices.set(imei, {
//         ...deviceData,
//         config: formattedData
//       });

//       // Broadcast to WebSocket clients
//       this.wsService.broadcast('device-config', formattedData);
//       console.log('Broadcasted config data for', imei, 'with', Object.keys(formattedData).length - 4, 'parameters');

//     } catch (error) {
//       console.error(`Error processing config data from ${topic}:`, error);
//     }
//   }

//   async handleOnDemandData(topic, payload) {
//     try {
//       const imei = this.extractImeiFromTopic(topic);
//       if (!payload || payload.IMEI !== imei) return;

//       const loc = this.extractLatLng(payload);

//       // Store device data
//       this.devices.set(imei, payload);

//       // Convert to the format expected by frontend
//       const formattedData = {
//         imei: payload.IMEI,
//         timestamp: payload.TIMESTAMP,
//         vd: parseInt(payload.VD),
//         load: parseInt(payload.LOAD),
//         maxIndex: parseInt(payload.MAXINDEX),
//         index: parseInt(payload.INDEX),
//         stInterval: parseInt(payload.STINTERVAL),
//         msgId: payload.MSGID,
//         date: payload.DATE,
//         asn11: payload.ASN_11,
//         potp: payload.POTP,
//         cotp: payload.COTP,
//         prunst1: payload.PRUNST1,
//         popfreq1: parseFloat(payload.POPFREQ1),
//         popi1: parseFloat(payload.POPI1),
//         popv1: parseFloat(payload.POPV1),
//         popkw1: parseFloat(payload.POPKW1),
//         pdc1v1: parseFloat(payload.PDC1V1),
//         pdc1i1: parseFloat(payload.PDC1I1),
//         pdkwh1: parseFloat(payload.PDKWH1),
//         ptotkwh1: parseFloat(payload.PTOTKWH1),
//         popflw1: parseFloat(payload.POPFLW1),
//         popdwd1: parseFloat(payload.POPDWD1),
//         poptotwd1: parseFloat(payload.POPTOTWD1),
//         pdhr1: parseFloat(payload.PDHR1),
//         ptothr1: parseFloat(payload.PTOTHR1),
//         smainver: parseFloat(payload.CMAINVER),
//         sm66ver: parseFloat(payload.CNXVER),
//         rpm: parseFloat(payload.CRPM),
//         CFLTBIT: parseFloat(payload.CFLTBIT),
//         cinvtemp: parseFloat(payload.CINVTEMP),
//         hstemp: parseFloat(payload.CHSTEMP),
//         sigstr: parseFloat(payload.CSIGSTR),
//         gridvolt: parseFloat(payload.CGRIDVOLT),
//         gridcurr: parseFloat(payload.CGRIDCURR),
//         sdn11: payload.SDN_11,
//         remark: payload.REMARK,
//         data: { ...payload, location: loc ?? null },
//       };

//       // Broadcast to WebSocket clients
//       this.wsService.broadcast('pump-data', formattedData);
//       // console.log('Broadcasted on-demand data to clients for device', imei);

//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//
//       // mqttForwarder.forwardMessage(imei, topic, payload).catch(err => {
//       //   console.warn('mqttForwarder forward error (onDemand):', err?.message || err);
//       // });
//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//
//       //=============== For Two Server Forward ==================//


//     } catch (error) {
//       console.error(`Error processing on-demand data from ${topic}:`, error);
//     }
//   }



//   async handleData(topic, payload) {
//     // small helpers
//     const safeNumber = (val, fallback = 0) => {
//       const num = parseFloat(val);
//       return Number.isFinite(num) && !isNaN(num) ? num : fallback;
//     };

//     const parseTimestamp = (val) => {
//       if (val === undefined || val === null || val === '') return null;
//       if (val instanceof Date) return isNaN(val.getTime()) ? null : val;
//       const s = String(val).trim();
//       if (/^[0-9]+$/.test(s)) {
//         const n = Number(s);
//         return s.length <= 10 ? new Date(n * 1000) : new Date(n);
//       }
//       const ymdhms = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}$/;
//       if (ymdhms.test(s)) {
//         const isoLike = s.replace(/\s+/, 'T');
//         const d1 = new Date(isoLike);
//         if (!isNaN(d1.getTime())) return d1;
//         const d2 = new Date(isoLike + 'Z');
//         if (!isNaN(d2.getTime())) return d2;
//       }
//       const dTry = new Date(s);
//       return isNaN(dTry.getTime()) ? null : dTry;
//     };

//     try {
//       const imei = this.extractImeiFromTopic(topic);
//       if (!payload || String(payload.IMEI) !== String(imei)) {
//         console.warn(`IMEI mismatch or missing payload for ${imei} — topic:${topic} payload.IMEI:${payload?.IMEI}`);
//         return;
//       }

//       // parentId lookup with caching
//       let parentId = null;
//       try {
//         const key = String(imei).trim();
//         if (!this.deviceParentMap) this.deviceParentMap = new Map();

//         if (this.deviceParentMap.has(key)) {
//           parentId = this.deviceParentMap.get(key);
//         } else {
//           let deviceDoc = await Device.findOne({ imei: key }).select('parentId serialNo imei').lean();
//           if (!deviceDoc && payload?.ASN_11) {
//             const serial = String(payload.ASN_11).trim();
//             deviceDoc = await Device.findOne({ serialNo: serial }).select('parentId serialNo imei').lean();
//           }
//           if (!deviceDoc) {
//             const alt = key.replace(/^0+/, '');
//             if (alt && alt !== key) {
//               deviceDoc = await Device.findOne({ imei: alt }).select('parentId serialNo imei').lean();
//             }
//           }
//           parentId = deviceDoc?.parentId ?? null;
//           this.deviceParentMap.set(key, parentId);
//         }
//       } catch (err) {
//         console.warn('ParentId lookup failed for imei', imei, err?.message || err);
//         parentId = null;
//       }

//       // parse timestamp and location
//       const parsedTs = parseTimestamp(payload.TIMESTAMP) || new Date();
//       const loc = this.extractLatLng ? this.extractLatLng(payload) : null;

//       // --- STEP 1: Save PumpHistoryData first (always) ---
//       let savedHistory = null;
//       try {
//         const historyDoc = new PumpHistoryDataModel({
//           imei,
//           parentId,
//           timestamp: parsedTs,
//           payload,
//           vd: safeNumber(payload.VD),
//           load: safeNumber(payload.LOAD),
//           popv1: safeNumber(payload.POPV1),
//           popi1: safeNumber(payload.POPI1),
//           popkw1: safeNumber(payload.POPKW1),
//           pdkwh1: safeNumber(payload.PDKWH1),
//           ptotkwh1: safeNumber(payload.PTOTKWH1),
//           popflw1: safeNumber(payload.POPFLW1),
//           rpm: safeNumber(payload.CRPM),
//           cinvtemp: safeNumber(payload.CINVTEMP),
//           hstemp: safeNumber(payload.CHSTEMP),
//           sigstr: safeNumber(payload.CSIGSTR),
//           gridvolt: safeNumber(payload.CGRIDVOLT),
//           gridcurr: safeNumber(payload.CGRIDCURR),
//           // normalize top-level FAULTCODE from payload variants (store for reference)
//           FAULTCODE: safeNumber(payload.CFLTBIT ?? payload.FAULTCODE ?? payload.FAULT_CODE ?? payload.faultCode),
//           location: loc ? { type: 'Point', coordinates: [loc.lng, loc.lat] }
//             : { type: 'Point', coordinates: [safeNumber(payload.CLONG, 0), safeNumber(payload.CLAT, 0)] }
//         });

//         savedHistory = await historyDoc.save();
//         console.log('History saved', imei, savedHistory._id);
//       } catch (e) {
//         if (e.code === 11000) {
//           console.log('Duplicate history ignored for', imei);
//         } else {
//           throw e;
//         }
//       }

//       // --- STEP 2: Normalize fault value (be tolerant to field names) ---
//       let normalizedFault = 0;
//       try {
//         const candidate = payload.CFLTBIT ?? payload.FAULTCODE ?? payload.FAULT_CODE ?? payload.faultCode ?? payload.FaultCode ?? null;
//         const n = Number(candidate);
//         normalizedFault = Number.isFinite(n) && !isNaN(n) ? Math.floor(n) : 0;
//       } catch (err) {
//         normalizedFault = 0;
//       }

//       // As a fallback, if top-level history saved and has FAULTCODE use that
//       if ((!normalizedFault || normalizedFault === 0) && savedHistory && savedHistory.FAULTCODE) {
//         normalizedFault = Number(savedHistory.FAULTCODE) || 0;
//       }

//       // --- STEP 3: If fault present, insert FaultyDeviceData only if missing (idempotent) ---
//       if (normalizedFault > 0) {
//         try {
//           // choose a match key: use imei + timestamp (use savedHistory timestamp if available)
//           const matchTs = (savedHistory && savedHistory.timestamp) ? savedHistory.timestamp : parsedTs;
//           const existing = await FaultyDeviceData.findOne({ imei, timestamp: matchTs }).lean();

//           if (existing) {
//             console.log('FaultyDeviceData already exists for', imei, 'ts=', matchTs.toISOString());
//           } else {
//             const faultyDoc = new FaultyDeviceData({
//               imei,
//               timestamp: matchTs,
//               payload,
//               parentId,
//               vd: safeNumber(payload.VD),
//               load: safeNumber(payload.LOAD),
//               popv1: safeNumber(payload.POPFLW1 ?? payload.POPFLW ?? payload.POPV1), // tolerant
//               popi1: safeNumber(payload.POPI1),
//               popkw1: safeNumber(payload.POPKW1),
//               pdkwh1: safeNumber(payload.PDKWH1),
//               ptotkwh1: safeNumber(payload.PTOTKWH1),
//               popflw1: safeNumber(payload.POPFLW1),
//               rpm: safeNumber(payload.CRPM),
//               cinvtemp: safeNumber(payload.CINVTEMP),
//               hstemp: safeNumber(payload.CHSTEMP),
//               sigstr: safeNumber(payload.CSIGSTR),
//               gridvolt: safeNumber(payload.CGRIDVOLT),
//               gridcurr: safeNumber(payload.CGRIDCURR),
//               FAULTCODE: normalizedFault,
//               location: loc ? { type: 'Point', coordinates: [loc.lng, loc.lat] }
//                 : { type: 'Point', coordinates: [safeNumber(payload.CLONG, 0), safeNumber(payload.CLAT, 0)] }
//             });

//             const createdFault = await faultyDoc.save();
//             console.log('Created FaultyDeviceData for', imei, 'id=', createdFault._id, 'FAULTCODE=', normalizedFault);
//           }
//         } catch (err) {
//           console.error('Failed to create FaultyDeviceData', err);
//         }
//       } else {
//         // no fault — log for debugging if needed (optional)
//         // console.log('No fault bit set for', imei, 'ts=', parsedTs.toISOString());
//       }

//       // --- STEP 4: Update latest PumpData (unchanged) ---
//       try {
//         const computedTs = parsedTs;
//         const numOrUndef = (v) => { const n = typeof v === 'number' ? v : parseFloat(v); return Number.isFinite(n) ? n : undefined; };
//         const intOrUndef = (v) => { const n = typeof v === 'number' ? v : parseInt(v, 10); return Number.isFinite(n) ? n : undefined; };

//         const dataRaw = {
//           parentId,
//           timestamp: computedTs,
//           payload,
//           vd: intOrUndef(payload.VD),
//           load: intOrUndef(payload.LOAD),
//           popv1: numOrUndef(payload.POPFREQ1 ?? payload.POPFREQ ?? payload.POPV1), // tolerant
//           popi1: numOrUndef(payload.POPI1),
//           popkw1: numOrUndef(payload.POPKW1),
//           pdkwh1: numOrUndef(payload.PDKWH1),
//           ptotkwh1: numOrUndef(payload.PTOTKWH1),
//           popflw1: numOrUndef(payload.POPFLW1),
//           rpm: numOrUndef(payload.CRPM),
//           faultCode: numOrUndef(payload.CFLTBIT ?? payload.FAULTCODE ?? payload.FAULT_CODE),
//           cinvtemp: numOrUndef(payload.CINVTEMP),
//           hstemp: numOrUndef(payload.CHSTEMP),
//           sigstr: numOrUndef(payload.CSIGSTR),
//           gridvolt: numOrUndef(payload.CGRIDVOLT),
//           gridcurr: numOrUndef(payload.CGRIDCURR),
//           ...(loc ? { location: { type: 'Point', coordinates: [loc.lng, loc.lat] } } : {})
//         };

//         const dataToSet = Object.fromEntries(Object.entries(dataRaw).filter(([k, v]) => v !== undefined));
//         const pumpData = await PumpData.findOneAndUpdate({ imei }, { $set: dataToSet }, { new: true, upsert: true });
//         this.wsService.broadcast('pump-data', { imei, data: pumpData });


//         //=============== For Two Server Forward ==================//
//         //=============== For Two Server Forward ==================//
//         //=============== For Two Server Forward ==================//
//         // mqttForwarder.forwardMessage(imei, topic, payload).catch(err => {
//         //   console.warn('mqttForwarder forward error (data):', err?.message || err);
//         // });
//         //=============== For Two Server Forward ==================//
//         //=============== For Two Server Forward ==================//
//         //=============== For Two Server Forward ==================//

//       } catch (err) {
//         console.error('Error updating latest pumpData', err);
//       }

//     } catch (error) {
//       console.error(`Unhandled error in handleData for topic ${topic}:`, error);
//     }
//   }












//   // --- Publish helpers ---
//   // async publishRealTimeData(imei, message, deviceData) {
//   //   await this.emqxClient.connect();

//   //   const topic = deviceData?.topic || `iiot-1/standalonesolarpump/${imei}/ondemand/sub`;
//   //   try {
//   //     this.emqxClient.publish(topic, message);
//   //     console.log(`Published real-time data to ${topic}`);

//   //     this.wsService.broadcast('realtime-data', {
//   //       imei,
//   //       data: message,
//   //       timestamp: new Date().toISOString()
//   //     });
//   //   } catch (error) {
//   //     console.error(`Failed to publish real-time data to ${topic}:`, error);
//   //   }
//   // }

//   // async publishOnDemand(imei, message) {
//   //   await this.emqxClient.connect();
//   //   const topic = `iiot-1/standalonesolarpump/${imei}/ondemand/sub`;
//   //   try {
//   //     this.emqxClient.publish(topic, message);
//   //     console.log(`Published on-demand to ${topic}`);
//   //   } catch (error) {
//   //     console.error(`Failed to publish on-demand to ${topic}:`, error);
//   //   }
//   // }

//   async publishRealTimeData(imei, message, deviceData) {
//     const topic =
//       deviceData?.topic ||
//       `iiot-1/standalonesolarpump/${imei}/ondemand/sub`;

//     try {
//       this.emqxClient.publish(topic, message);

//       this.wsService.broadcast('realtime-data', {
//         imei,
//         data: message,
//         timestamp: new Date().toISOString()
//       });
//     } catch (error) {
//       console.error(`Failed to publish real-time data to ${topic}:`, error);
//     }
//   }



//   async publishOnDemand(imei, message) {
//     const topic = `iiot-1/standalonesolarpump/${imei}/ondemand/sub`;

//     try {
//       this.emqxClient.publish(topic, message);
//     } catch (error) {
//       console.error(`Failed to publish on-demand to ${topic}:`, error);
//     }
//   }



//   /**
//    * Creates a real-time data message
//    */
//   createRealTimeMessage(imei, deviceData2) {
//     if (deviceData2?.topic && deviceData2?.type === 'config') {
//       const { topic, imei: _ignore, ...rest } = deviceData2;
//       return rest;
//     } else {
//       return {
//         CMD: deviceData2.CMD,
//         IMEI: deviceData2.IMEI,
//         MSGID: deviceData2.MSGID,
//         SERIALNO: deviceData2.SERIALNO,
//         TIMESTAMP: deviceData2.TIMESTAMP,
//         TYPE: deviceData2.TYPE
//       };
//     }
//   }

//   stopPublishing(imei) {
//     if (this.publishIntervals.has(imei)) {
//       clearInterval(this.publishIntervals.get(imei));
//       this.publishIntervals.delete(imei);
//     }
//   }

//   stopRealTimePublishing(imei) {
//     this.stopPublishing(imei);
//   }

//   startRealTimePublishing(imei, frequency, deviceData, customData = null) {
//     this.stopPublishing(imei);
//     const message = customData || this.createRealTimeMessage(imei, deviceData);
//     this.publishRealTimeData(imei, message, deviceData);

//     if (frequency) {
//       const interval = setInterval(() => {
//         const newMessage = customData || this.createRealTimeMessage(imei, deviceData);
//         this.publishRealTimeData(imei, newMessage, deviceData);
//       }, frequency * 1000);

//       this.publishIntervals.set(imei, interval);
//     }
//   }

//   sendOnDemandRequest(imei, frequency, deviceData, mode = 'ondemand') {
//     this.stopPublishing(imei);

//     if (frequency <= 0) return;

//     if (mode === 'realtime') {
//       this.startRealTimePublishing(imei, frequency, deviceData);
//       return;
//     }

//     const message = deviceData;
//     this.publishOnDemand(imei, message);

//     const interval = setInterval(() => {
//       message.TIMESTAMP = new Date().toISOString();
//       message.MSGID = Math.floor(Math.random() * 1000).toString();
//       this.publishOnDemand(imei, message);
//     }, frequency * 1000);

//     this.publishIntervals.set(imei, interval);
//   }

//   getDeviceData(imei) {
//     return this.devices.get(imei) || null;
//   }

//   getAllDevices() {
//     return Array.from(this.devices.entries()).map(([imei, data]) => ({ imei, data }));
//   }

//   extractImeiFromTopic(topic) {
//     const parts = topic.split('/');
//     if (parts.length >= 3) {
//       return parts[2];
//     }
//     throw new Error(`Invalid topic format: ${topic}`);
//   }
// }






// =============================================
// =============================================
// =============================================
// =============================================
// =============================================
// =============================================
// =============================================
// =============================================
// =============================================
// =============================================
// =============================================
// =============================================
//  1104  ===========================
// =============================================
// =============================================
// =============================================



import EMQXClient from '../config/emqx.js';
import env from '../config/env.js';
import Device from '../models/Device.js';
import PumpData from '../models/PumpData.js';
import PumpHistoryDataModel from '../models/PumpHistoryData.js';
import FaultyDeviceData from '../models/FaultyDeviceData.js';
import DeviceStatusService from './deviceStatus.js';
import WebSocketService from './websocket.js';


//=============== For Two Server Forward ==================//
//=============== For Two Server Forward ==================//
//=============== For Two Server Forward ==================//
import mqttForwarder from './mqttForwarder.js';
//=============== For Two Server Forward ==================//
//=============== For Two Server Forward ==================//
//=============== For Two Server Forward ==================//

export default class MQTTConsumer {
  constructor() {
    this.changeStream = null;
    this.emqxClient = new EMQXClient();
    this.wsService = new WebSocketService();
    // this.reconnectInProgress = false;
    this.deviceStatusService = new DeviceStatusService();
    this.devices = new Map();
    this.publishIntervals = new Map();
    this.subscribedDevices = new Set();
    this.subscribedTopics = new Set();
    this.pollingInterval = null;
    this.topicHandlers = new Map(); // keep only here
    // this.subscribeDevices = new Set();
    this.boundDispatch = this.dispatchMessage.bind(this);
    this.handleDataBound = this.handleData.bind(this);
    this.handleHeartbeatBound = this.handleHeartbeat.bind(this);
    this.handleOnDemandBound = this.handleOnDemandData.bind(this);
    this.handleConfigBound = this.handleConfig.bind(this);
  }


  safePublish(topic, message) {
    const client = this.emqxClient.client;

    if (!client || !client.connected) {
      console.log('⚠️ MQTT not connected');
      return;
    }

    try {
      const payload =
        typeof message === 'string'
          ? message
          : JSON.stringify(message);

      client.publish(topic, payload, { qos: 1 });

    } catch (err) {
      console.error('❌ Publish error:', err);
    }
  }
  safeSubscribe(topic) {
    if (this.subscribedTopics.has(topic)) return;
    this.subscribedTopics.add(topic);
    // this.emqxClient.subscribe(topic, this.dispatchMessage.bind(this));
    this.emqxClient.subscribe(topic);
  }




  // --- GPS helpers ---
  // subscribeDevice(imei) {
  //   if (!imei) {
  //     console.warn("Cannot subscribe MQTT: IMEI missing");
  //     return;
  //   }

  //   const topic = `iiot-1/standalonesolarpump/${imei}/#`;

  //   if (this.subscribedDevices.has(imei)) {
  //     console.log(`MQTT: Already subscribed → ${topic}`);
  //     return;
  //   }

  //   this.emqxClient.subscribe(topic, (err) => {
  //     if (err) {
  //       console.error(`Failed to subscribe → ${topic}`, err.message);
  //     } else {
  //       this.subscribedDevices.add(imei);
  //       console.log(`MQTT LIVE SUBSCRIBED → ${topic}`);
  //     }
  //   });
  // }


  // auto subscribe after register  

  // async autoSubscribeExistingDevices() {
  //   const devices = await Device.find({ imei: { $exists: true, $ne: null } });

  //   for (const d of devices) {
  //     // this.subscribeDevice(d.imei);
  //   }

  //   console.log(`Auto subscribed → ${devices.length} devices`);
  // }

  async autoSubscribeExistingDevices() {
    const devices = await Device.find({ imei: { $exists: true, $ne: null } });

    for (const d of devices) {
      await this.subscribeToDevice(d.imei);
      this.subscribedDevices.add(d.imei);
    }

    console.log(`Auto subscribed → ${devices.length} devices`);
  }


  dmmToDecimal(val) {
    console.log("[dmmToDecimal] input:", val);
    if (val == null) {
      console.log("[dmmToDecimal] value is null/undefined");
      return undefined;
    }
    if (typeof val === "number" && Number.isFinite(val)) {
      console.log("[dmmToDecimal] already decimal number:", val);
      return val;
    }
    if (typeof val !== "string") {
      console.log("[dmmToDecimal] invalid type:", typeof val);
      return undefined;
    }
    let s = val.trim().toUpperCase();
    if (!s) {
      console.log("[dmmToDecimal] empty string after trim");
      return undefined;
    }
    let hemi = null;
    const last = s.slice(-1);
    if (/[NSEW]/.test(last)) {
      hemi = last;
      s = s.slice(0, -1);
    }
    console.log("[dmmToDecimal] cleaned string:", s, "hemi:", hemi);
    s = s.replace(/[^\d.]/g, "");
    if (!s) {
      console.log("[dmmToDecimal] no numeric data after cleanup");
      return undefined;
    }
    const num = parseFloat(s);
    if (!Number.isFinite(num)) {
      console.log("[dmmToDecimal] parseFloat failed");
      return undefined;
    }
    const parts = s.split(".");
    console.log("parts length", parts[0].length);
    if (parts[0].length <= 2) {
      const result =
        hemi === "S" || hemi === "W" ? -Math.abs(num) : num;
      console.log("[dmmToDecimal] decimal detected →", result);
      return result;
    }

    else if (parts[0].length === 3) {
      console.log("Length 3 for checkhing", num);
      const degrees = parseInt(num / 10);
      const minutes = parseFloat(num - degrees * 10);
      let decimal = parseFloat(degrees + minutes / 60);
      if (hemi === "S" || hemi === "W") decimal = -decimal;
      const finalVal = Number(decimal.toFixed(6));
      console.log("[dmmToDecimal] DMM converted →", finalVal, "(deg:", degrees, "min:", minutes, ")");
      return finalVal;
    }

    else if (parts[0].length === 4) {
      console.log("Length 4 for checking", num);
      const degrees = parseInt(num / 100);
      const minutes = parseFloat(num - degrees * 100);
      let decimal = parseFloat(degrees + minutes / 60);
      if (hemi === "S" || hemi === "W") decimal = -decimal;
      const finalVal = Number(decimal.toFixed(6));
      console.log("[dmmToDecimal] DMM converted →", finalVal, "(deg:", degrees, "min:", minutes, ")");
      return finalVal;
    }
  }

  extractLatLng(payload) {
    // console.log("[extractLatLng] payload:", payload);
    const rawLat = payload?.CLAT ?? payload?.LAT;
    const rawLng = payload?.CLONG ?? payload?.LONG;
    // console.log("[extractLatLng] rawLat:", rawLat, "rawLng:", rawLng);
    const lat = this.dmmToDecimal(rawLat);
    const lng = this.dmmToDecimal(rawLng);
    // console.log("[extractLatLng] parsed lat/lng:", lat, lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      // console.log("[extractLatLng] invalid lat/lng");
      return null;
    }
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      // console.log("[extractLatLng] lat/lng out of range");
      return null;
    }
    const result = { lat, lng };
    // console.log("[extractLatLng] final result:", result);
    return result;
  }






  async init(server) {
    try {
      // Initialize WebSocket first
      this.wsService.init(server);

      // Connect to MQTT
      await this.emqxClient.connect();
      this.emqxClient.handleIncomingMessages(this.boundDispatch);
      const client = this.emqxClient.client;
      // ✅ CONNECT
      client.on('connect', async () => {
        console.log('✅ MQTT connected');
        await this.resubscribeAllDevices();
      });

      // ✅ RECONNECT (ONLY ONE HANDLER)
      client.on('reconnect', async () => {
        console.log('🔄 MQTT reconnecting...');
        await this.resubscribeAllDevices();
      });

      // ✅ OTHER EVENTS (ONLY LOGGING)
      client.on('close', () => {
        console.log('❌ MQTT connection closed');
      });

      client.on('offline', () => {
        console.log('⚠️ MQTT offline');
      });

      client.on('error', (err) => {
        console.error('❌ MQTT error:', err.message);
      });

      client.on('end', () => {
        console.log('⚠️ MQTT ended');
      });

      //=============== For Two Server Forward ==================//
      await mqttForwarder.init();
      //========================================================//

      // Start polling for new devices
      this.startDevicePolling();



      // Initial subscribe
      await this.autoSubscribeExistingDevices();

      console.log('🚀 MQTT Consumers and WebSocket server started successfully');

    } catch (error) {
      console.error('❌ Failed to initialize services:', error);
      throw error;
    }
    setInterval(async () => {
      const client = this.emqxClient.client;

      if (!client || !client.connected) {
        console.log('🚨 MQTT disconnected, reconnecting...');

        try {
          if (client) {
            client.end(true);
          }
        } catch (e) { }

        await this.emqxClient.connect();
      }
    }, 30000);
  }


  //     setInterval(async () => {
  //     const client = this.emqxClient.client;
  //     if ((!client || !client.connected) && !this.reconnectInProgress) {
  //       this.reconnectInProgress = true;
  //       console.log('MQTT disconnected, reconnecting...');
  //       try {
  //         if (client) {
  //           client.end(true);
  //         }
  //         await this.emqxClient.connect();
  //         console.log('MQTT reconnect success');
  //       } catch (err) {
  //         console.error('MQTT reconnect failed:', err.message);
  //       } finally {
  //         this.reconnectInProgress = false;
  //       }
  //     }
  //   }, 30000);
  // }



  async resubscribeAllDevices() {
    try {
      this.subscribedTopics.clear();
      this.subscribedDevices.clear();

      const devices = await Device.find({
        imei: { $exists: true, $ne: null }
      }).select('imei');

      for (const d of devices) {
        await this.subscribeToDevice(d.imei);
        this.subscribedDevices.add(d.imei);
      }

      console.log(`✅ Re-subscribed ${devices.length} devices`);
    } catch (err) {
      console.error('❌ Re-subscribe failed', err);
    }
  }



  // Start polling for new devices
  startDevicePolling(intervalMs = 30000) { // Check every 30 seconds
    this.pollingInterval = setInterval(async () => {
      try {
        await this.checkForNewDevices();
      } catch (error) {
        console.error('Error checking for new devices:', error);
      }
    }, intervalMs);

    // Also check immediately on startup
    this.checkForNewDevices();
  }

  // Stop polling
  stopDevicePolling() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }

  // Check for new devices and subscribe to them
  async checkForNewDevices() {
    try {
      const currentDevices = (await Device.find().select('imei')).map(device => device.imei);

      // Find devices that haven't been subscribed to yet
      const newDevices = currentDevices.filter(imei => !this.subscribedDevices.has(imei));

      if (newDevices.length > 0) {
        console.log(`Found ${newDevices.length} new devices to subscribe to:`, newDevices);

        for (const imei of newDevices) {
          await this.subscribeToDevice(imei);
          this.subscribedDevices.add(imei);
        }
      }
    } catch (error) {
      console.error('Error checking for new devices:', error);
    }
  }

  // Subscribe to a single device
  // async subscribeToDevice(imei) {
  //   const topics = {
  //     heartbeat: `iiot-1/standalonesolarpump/${imei}/heartbeat/pub`,
  //     data: `iiot-1/standalonesolarpump/${imei}/data/pub`,
  //     onDemand: `iiot-1/standalonesolarpump/${imei}/ondemand/pub`,
  //     config: `iiot-1/standalonesolarpump/${imei}/config/pub`
  //   };

  //   // Register handlers for each topic
  //   this.registerHandler(topics.onDemand, this.handleOnDemandData.bind(this));
  //   this.registerHandler(topics.onDemand, this.forwardToWebSocket.bind(this));

  //   this.registerHandler(topics.config, this.handleConfig.bind(this));
  //   this.registerHandler(topics.config, this.forwardToWebSocket.bind(this));

  //   this.registerHandler(topics.heartbeat, this.handleHeartbeat.bind(this));
  //   this.registerHandler(topics.data, this.handleData.bind(this));

  //   // Subscribe to topics with a single dispatcher
  //   try {
  //     this.emqxClient.subscribe(topics.onDemand, this.dispatchMessage.bind(this));
  //     this.emqxClient.subscribe(topics.config, this.dispatchMessage.bind(this));
  //     this.emqxClient.subscribe(topics.heartbeat, this.dispatchMessage.bind(this));
  //     this.emqxClient.subscribe(topics.data, this.dispatchMessage.bind(this));

  //     console.log(`Subscribed to topics for new device ${imei}`);
  //   } catch (error) {
  //     console.error(`Failed to subscribe to topics for new device ${imei}:`, error);
  //   }
  // }

  async subscribeToDevice(imei) {
    // const topics = {
    //   heartbeat: `iiot-1/standalonesolarpump/${imei}/heartbeat/pub`,
    //   data: `iiot-1/standalonesolarpump/${imei}/data/pub`,
    //   onDemand: `iiot-1/standalonesolarpump/${imei}/ondemand/pub`,
    //   config: `iiot-1/standalonesolarpump/${imei}/config/pub`
    // };

    const topics = {
      heartbeat: `rtsg-1/ongridrooftop/${imei}/heartbeat/pub`,
      data: `rtsg-1/ongridrooftop/${imei}/data/pub`,
      onDemand: `rtsg-1/ongridrooftop/${imei}/ondemand/pub`,
      config: `rtsg-1/ongridrooftop/${imei}/config/pub`
    };

    // handlers (ONLY ONCE)
    this.registerHandler(topics.data, this.handleDataBound);
    this.registerHandler(topics.heartbeat, this.handleHeartbeatBound);
    this.registerHandler(topics.onDemand, this.handleOnDemandBound);
    this.registerHandler(topics.config, this.handleConfigBound);

    // subscribe (ONLY ONCE)
    this.safeSubscribe(topics.data);
    this.safeSubscribe(topics.heartbeat);
    this.safeSubscribe(topics.onDemand);
    this.safeSubscribe(topics.config);

    console.log(`MQTT subscribed safely for IMEI ${imei}`);
  }


  // async subscribeToTopics() {
  //   const deviceData = (await Device.find().select('imei')).map(device => device.imei);
  //   for (const imei of deviceData) {
  //     const topics = {
  //       heartbeat: `iiot-1/standalonesolarpump/${imei}/heartbeat/pub`,
  //       data: `iiot-1/standalonesolarpump/${imei}/data/pub`,
  //       onDemand: `iiot-1/standalonesolarpump/${imei}/ondemand/pub`,
  //       config: `iiot-1/standalonesolarpump/${imei}/config/pub`
  //     };

  //     // Register handlers for each topic
  //     this.registerHandler(topics.onDemand, this.handleOnDemandData.bind(this));
  //     this.registerHandler(topics.onDemand, this.forwardToWebSocket.bind(this));

  //     this.registerHandler(topics.config, this.handleConfig.bind(this));
  //     this.registerHandler(topics.config, this.forwardToWebSocket.bind(this));

  //     this.registerHandler(topics.heartbeat, this.handleHeartbeat.bind(this));
  //     this.registerHandler(topics.data, this.handleData.bind(this));

  //     // Subscribe to topics with a single dispatcher
  //     try {
  //       this.emqxClient.subscribe(topics.onDemand, this.dispatchMessage.bind(this));
  //       this.emqxClient.subscribe(topics.config, this.dispatchMessage.bind(this));
  //       this.emqxClient.subscribe(topics.heartbeat, this.dispatchMessage.bind(this));
  //       this.emqxClient.subscribe(topics.data, this.dispatchMessage.bind(this));

  //       console.log(`Subscribed to topics for device ${imei}`);
  //     } catch (error) {
  //       console.error(`Failed to subscribe to topics for device ${imei}:`, error);
  //     }
  //   }
  // }

  // Register multiple handlers for a topic
  // registerHandler(topic, handler) {
  //   if (!this.topicHandlers.has(topic)) {
  //     this.topicHandlers.set(topic, []);
  //   }
  //   this.topicHandlers.get(topic).push(handler);
  // }


  registerHandler(topic, handler) {
    if (!this.topicHandlers.has(topic)) {
      this.topicHandlers.set(topic, []);
    }

    const handlers = this.topicHandlers.get(topic);

    if (!handlers.includes(handler)) {
      handlers.push(handler);
    }
  }

  // Dispatch message to all registered handlers
  dispatchMessage(topic, payload) {
    console.log("\n========== MQTT MESSAGE RECEIVED ==========");
    console.log("MQTT TOPIC:", topic);
    console.log("PAYLOAD TYPE:", typeof payload);
    console.log("COMPLETE MQTT PAYLOAD:");
    console.log(JSON.stringify(payload, null, 2));
    console.log("===========================================\n");
    if (this.topicHandlers.has(topic)) {
      const handlers = this.topicHandlers.get(topic);
      for (const handler of handlers) {
        try {
          handler(topic, payload);
        } catch (error) {
          console.error(`Error in handler for topic ${topic}:`, error);
        }
      }
    }
  }

  setupWebSocketServer(server) {
    this.wsService.init(server);

    // Send current device data to new clients
    this.wsService.onConnection((ws) => {
      this.devices.forEach((data, imei) => {
        ws.send(JSON.stringify({
          type: 'device_update',
          imei,
          data
        }));
      });
    });
  }

  forwardToWebSocket(topic, payload) {
    try {
      const imei = this.extractImeiFromTopic(topic);

      if (!payload || payload.IMEI !== imei) {
        console.warn(`IMEI mismatch in payload for ${imei}`);
        return;
      }

      // Forward the raw payload directly to WebSocket
      this.wsService.broadcast('pump-data', {
        imei,
        data: payload,
        timestamp: new Date().toISOString()
      });

      console.log(`Forwarded on-demand data to WebSocket for ${imei}`);
    } catch (error) {
      console.error('Error forwarding data to WebSocket:', error);
    }
  }

  async handleHeartbeat(topic, payload) {
    try {
      const imei = this.extractImeiFromTopic(topic);

      if (!payload || payload.IMEI !== imei) {
        console.warn(`IMEI mismatch or missing payload for ${imei}`);
        return;
      }

      // Store device data
      this.devices.set(imei, payload);

      const loc = this.extractLatLng(payload);
      const colorStatus = await this.deviceStatusService.updateDeviceStatus(imei, {
        ...payload,
        ...(loc ? { LAT: loc.lat, LONG: loc.lng } : {}),
      });

      console.log(`Heartbeat received for ${imei}, converted location:`, loc);
      this.wsService.broadcast('device-status', {
        imei,
        // status: payload.ONLINE === 1 ? 'online' : 'offline',
        status: Number(payload.ONLINE) === 1 ? 'online' : 'offline',
        load: payload.LOAD,

        colorStatus,
        location: loc ?? null,
        rssi: payload.RSSI,
        timestamp: payload.TIMESTAMP
      });


      //=============== For Two Server Forward ==================//
      //=============== For Two Server Forward ==================//
      //=============== For Two Server Forward ==================//
      // mqttForwarder.forwardMessage(imei, topic, payload).catch(err => {
      //   console.warn('mqttForwarder.forwardMessage (heartbeat) failed', err?.message || err);
      // });
      //=============== For Two Server Forward ==================//
      //=============== For Two Server Forward ==================//
      //=============== For Two Server Forward ==================//



    } catch (error) {
      console.error(`Error processing heartbeat from ${topic}:`, error);
    }
  }




  async handleConfig(topic, payload) {
    try {
      const imei = this.extractImeiFromTopic(topic);

      if (!payload || !payload.timestamp) {
        console.warn(`Invalid payload or missing timestamp for ${imei}`);
        return;
      }

      // Standard keys that we always expect
      const standardKeys = ['timestamp', 'type', 'cmd', 'msgid', 'imei'];

      // Create formatted data with standard fields
      const formattedData = {
        imei: imei,
        timestamp: payload.timestamp,
        type: payload.type || 'config',
        command: payload.cmd || '',
        messageId: payload.msgid || ''
      };

      // Process all non-standard keys as parameters
      Object.keys(payload).forEach(key => {
        if (!standardKeys.includes(key.toLowerCase())) {
          const value = !isNaN(payload[key])
            ? parseFloat(payload[key])
            : payload[key];

          // Preserve original key case but ensure consistent format
          formattedData[key] = value;
        }
      });

      // Store device config data
      const deviceData = this.devices.get(imei) || {};
      this.devices.set(imei, {
        ...deviceData,
        config: formattedData
      });

      // Broadcast to WebSocket clients
      this.wsService.broadcast('device-config', formattedData);
      console.log('Broadcasted config data for', imei, 'with', Object.keys(formattedData).length - 4, 'parameters');

    } catch (error) {
      console.error(`Error processing config data from ${topic}:`, error);
    }
  }

  async handleOnDemandData(topic, payload) {
    try {
      console.log("\n========== ON DEMAND DATA ==========");
      console.log("TOPIC:", topic);
      console.log("DEVICE IMEI:", this.extractImeiFromTopic(topic));

      console.log("RAW MQTT DATA:");
      console.log(JSON.stringify(payload, null, 2));

      console.log("PAYLOAD IMEI:", payload?.IMEI);
      console.log("====================================");
      const imei = this.extractImeiFromTopic(topic);
      if (!payload || payload.IMEI !== imei) return;

      const loc = this.extractLatLng(payload);

      // Store device data
      this.devices.set(imei, payload);

      // Convert to the format expected by frontend
      // on demand data fram

      const formattedData = {
        vd: parseInt(payload.VD),
        timestamp: payload.TIMESTAMP,
        maxIndex: parseInt(payload.MAXINDEX),
        index: parseInt(payload.INDEX),
        load: parseInt(payload.LOAD),
        stInterval: parseInt(payload.STINTERVAL),
        msgId: payload.MSGID,
        date: payload.DATE,
        imei: payload.IMEI,
        asn31: payload.ASN_31,
        ist: payload.IST,

        // PV DATA
        dcv1: parseFloat(payload.DCV1),
        dci1: parseFloat(payload.DCI1),
        dckw1: parseFloat(payload.DCKW1),

        // ENERGY DATA
        vn: parseFloat(payload.VN),
        i: parseFloat(payload.I),
        pow: parseFloat(payload.POW),
        tkwh: parseFloat(payload.TKWH),
        ton: parseFloat(payload.TON),
        lkwh: parseFloat(payload.LKWH),
        lon: parseFloat(payload.LON),
        temp: parseFloat(payload.TEMP),
        freq: parseFloat(payload.FREQ),
        pf: parseFloat(payload.PF),
        apow: parseFloat(payload.APOW),
        rpow: parseFloat(payload.RPOW),

        // FAULT DATA
        ft1: parseFloat(payload.FT1),
        ft2: parseFloat(payload.FT2),
        ft3: parseFloat(payload.FT3),
        ft4: parseFloat(payload.FT4),
        ft5: parseFloat(payload.FT5),

        // MONTHLY ENERGY
        cmgenen: parseFloat(payload.CMGENEN),

        // GRID DATA - IMPORTANT FIX
        cgridvol: parseFloat(payload.CGRIDVOL),
        cgridcur: parseFloat(payload.CGRIDCUR),
        cgridpow: parseFloat(payload.CGRIDPOW),
        cgridfreq: parseFloat(payload.CGRIDFREQ),

        // COMPLETE RAW PAYLOAD
        data: {
          ...payload,
          location: loc ?? null
        }
      };

      console.log("FINAL WEBSOCKET FORMATTED DATA:", formattedData);

      this.wsService.broadcast('pump-data', formattedData);


      console.log("\n========== WEBSOCKET OUTGOING ==========");

      console.log("EVENT NAME:", "pump-data");

      console.log("WEBSOCKET COMPLETE DATA:");
      console.log(JSON.stringify(formattedData, null, 2));

      console.log("PV POWER:", formattedData.dckw1);
      console.log("PV VOLTAGE:", formattedData.dcv1);
      console.log("PV CURRENT:", formattedData.dci1);

      console.log("TODAY ENERGY:", formattedData.tkwh);
      console.log("LIFETIME ENERGY:", formattedData.lkwh);

      console.log("GRID POWER:", formattedData.cgridpow);
      console.log("GRID VOLTAGE:", formattedData.cgridvol);
      console.log("GRID CURRENT:", formattedData.cgridcur);
      console.log("GRID FREQUENCY:", formattedData.cgridfreq);

      console.log("INVERTER TEMP:", formattedData.temp);
      console.log("========================================\n");

      this.wsService.broadcast('pump-data', formattedData);

      console.log("WEBSOCKET BROADCAST EXECUTED");

      // Broadcast to WebSocket clients
      this.wsService.broadcast('pump-data', formattedData);
      // console.log('Broadcasted on-demand data to clients for device', imei);

      //=============== For Two Server Forward ==================//
      //=============== For Two Server Forward ==================//
      //=============== For Two Server Forward ==================//
      // mqttForwarder.forwardMessage(imei, topic, payload).catch(err => {
      //   console.warn('mqttForwarder forward error (onDemand):', err?.message || err);
      // });
      //=============== For Two Server Forward ==================//
      //=============== For Two Server Forward ==================//
      //=============== For Two Server Forward ==================//


    } catch (error) {
      console.error(`Error processing on-demand data from ${topic}:`, error);
    }
  }



  async handleData(topic, payload) {
    // small helpers
    const safeNumber = (val, fallback = 0) => {
      const num = parseFloat(val);
      return Number.isFinite(num) && !isNaN(num) ? num : fallback;
    };

    const parseTimestamp = (val) => {
      if (val === undefined || val === null || val === '') return null;
      if (val instanceof Date) return isNaN(val.getTime()) ? null : val;
      const s = String(val).trim();
      if (/^[0-9]+$/.test(s)) {
        const n = Number(s);
        return s.length <= 10 ? new Date(n * 1000) : new Date(n);
      }
      const ymdhms = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}$/;
      if (ymdhms.test(s)) {
        const isoLike = s.replace(/\s+/, 'T');
        const d1 = new Date(isoLike);
        if (!isNaN(d1.getTime())) return d1;
        const d2 = new Date(isoLike + 'Z');
        if (!isNaN(d2.getTime())) return d2;
      }
      const dTry = new Date(s);
      return isNaN(dTry.getTime()) ? null : dTry;
    };

    try {
      const imei = this.extractImeiFromTopic(topic);
      if (!payload || String(payload.IMEI) !== String(imei)) {
        console.warn(`IMEI mismatch or missing payload for ${imei} — topic:${topic} payload.IMEI:${payload?.IMEI}`);
        return;
      }

      // parentId lookup with caching
      let parentId = null;
      try {
        const key = String(imei).trim();
        if (!this.deviceParentMap) this.deviceParentMap = new Map();

        if (this.deviceParentMap.has(key)) {
          parentId = this.deviceParentMap.get(key);
        } else {
          let deviceDoc = await Device.findOne({ imei: key }).select('parentId serialNo imei').lean();
          if (!deviceDoc && payload?.ASN_31) {
            const serial = String(payload.ASN_31).trim();
            deviceDoc = await Device.findOne({ serialNo: serial }).select('parentId serialNo imei').lean();
          }
          if (!deviceDoc) {
            const alt = key.replace(/^0+/, '');
            if (alt && alt !== key) {
              deviceDoc = await Device.findOne({ imei: alt }).select('parentId serialNo imei').lean();
            }
          }
          parentId = deviceDoc?.parentId ?? null;
          this.deviceParentMap.set(key, parentId);
        }
      } catch (err) {
        console.warn('ParentId lookup failed for imei', imei, err?.message || err);
        parentId = null;
      }

      // parse timestamp and location
      const parsedTs = parseTimestamp(payload.TIMESTAMP) || new Date();
      const loc = this.extractLatLng ? this.extractLatLng(payload) : null;

      // --- STEP 1: Save PumpHistoryData first (always) ---
      let savedHistory = null;

      // PumpHistoryDataModel
      try {
        const historyDoc = new PumpHistoryDataModel({
          payload: payload,
          vd: safeNumber(payload.VD),
          timestamp: payload.TIMESTAMP,
          maxIndex: safeNumber(payload.MAXINDEX),
          index: safeNumber(payload.INDEX),
          load: safeNumber(payload.LOAD),
          stInterval: safeNumber(payload.STINTERVAL),
          msgId: payload.MSGID,
          date: payload.DATE,
          imei: payload.IMEI,
          asn31: payload.ASN_31,
          ist: payload.IST,
          dcv1: payload.DCV1,
          dci1: payload.DCI1,
          dckw1: payload.DCKW1,
          vn: safeNumber(payload.VN),
          i: safeNumber(payload.I),
          pow: safeNumber(payload.POW),
          tkwh: safeNumber(payload.TKWH),
          ton: safeNumber(payload.TON),
          lkwh: safeNumber(payload.LKWH),
          lon: safeNumber(payload.LON),
          temp: safeNumber(payload.TEMP),
          freq: safeNumber(payload.FREQ),
          pf: safeNumber(payload.PF),
          apow: safeNumber(payload.APOW),
          rpow: safeNumber(payload.RPOW),

          ft1: safeNumber(payload.FT1),
          ft2: safeNumber(payload.FT2),
          ft3: safeNumber(payload.FT3),
          ft4: safeNumber(payload.FT4),
          ft5: safeNumber(payload.FT5),

          location: loc
            ? {
              type: 'Point',
              coordinates: [loc.lng, loc.lat]
            }
            : {
              type: 'Point',
              coordinates: [
                safeNumber(payload.CLONG, 0),
                safeNumber(payload.CLAT, 0)
              ]
            }
        });
        savedHistory = await historyDoc.save();
        console.log('History saved', imei, savedHistory._id);
      } catch (e) {
        if (e.code === 11000) {
          console.log('Duplicate history ignored for', imei);
        } else {
          throw e;
        }
      }

      // --- STEP 2: Normalize fault value (be tolerant to field names) ---

      // --- STEP 2: Check inverter fault values ---

      const inverterFaults = [
        { key: 'FT5', raw: payload.FT5 }
      ];

      // Only evaluate fields that are actually present and numeric
      const validFaults = inverterFaults
        .filter(({ raw }) =>
          raw !== undefined &&
          raw !== null &&
          String(raw).trim() !== '' &&
          Number.isFinite(Number(raw))
        )
        .map(({ key, raw }) => ({
          key,
          value: Number(raw)
        }));

      // Non-zero means fault; zero means no fault
      const activeFaults = validFaults.filter(
        fault => fault.value !== 0
      );

      // --- STEP 3: Save FaultyDeviceData if any fault exists ---
      if (activeFaults.length > 0) {
        try {
          const matchTs =
            savedHistory?.timestamp || parsedTs;

          const existing = await FaultyDeviceData.findOne({
            imei,
            timestamp: matchTs
          }).lean();

          if (existing) {
            console.log(
              'FaultyDeviceData already exists for',
              imei,
              'ts=',
              matchTs.toISOString()
            );
          } else {
            const faultyDoc = new FaultyDeviceData({
              imei,
              timestamp: matchTs,
              payload,
              parentId,

              vd: safeNumber(payload.VD),
              load: safeNumber(payload.LOAD),
              serialNo: payload.ASN_31 ?? null,

              ist1: safeNumber(payload.IST1),
              ifreq1: safeNumber(payload.IFREQ1),
              ipf1: safeNumber(payload.IPF1),

              idc1v1: safeNumber(payload.IDC1V1),
              idc1i1: safeNumber(payload.IDC1I1),
              idc1kw1: safeNumber(payload.IDC1KW1),

              idc2v1: safeNumber(payload.IDC2V1),
              idc2i1: safeNumber(payload.IDC2I1),
              idc2kw1: safeNumber(payload.IDC2KW1),

              idc3v1: safeNumber(payload.IDC3V1),
              idc3i1: safeNumber(payload.IDC3I1),
              idc3kw1: safeNumber(payload.IDC3KW1),

              idc4v1: safeNumber(payload.IDC4V1),
              idc4i1: safeNumber(payload.IDC4I1),
              idc4kw1: safeNumber(payload.IDC4KW1),

              irphv1: safeNumber(payload.IRPHV1),
              irphi1: safeNumber(payload.IRPHI1),
              irphkw1: safeNumber(payload.IRPHKW1),

              iyphv1: safeNumber(payload.IYPHV1),
              iyphi1: safeNumber(payload.IYPHI1),
              iyphkw1: safeNumber(payload.IYPHKW1),

              ibphv1: safeNumber(payload.IBPHV1),
              ibphi1: safeNumber(payload.IBPHI1),
              ibphkw1: safeNumber(payload.IBPHKW1),

              ikw1: safeNumber(payload.IKW1),
              itkwh1: safeNumber(payload.ITKWH1),
              iton1: safeNumber(payload.ITON1),
              ilkwh1: safeNumber(payload.ILKWH1),
              ilon1: safeNumber(payload.ILON1),

              itemp1: safeNumber(payload.ITEMP1),

              ift11: safeNumber(payload.IFT11),
              ift21: safeNumber(payload.IFT21),
              ift31: safeNumber(payload.IFT31),
              ift41: safeNumber(payload.IFT41),
              ift51: safeNumber(payload.IFT51),

              ikva1: safeNumber(payload.IKVA1),
              ikvar1: safeNumber(payload.IKVAR1),

              // Keep FAULTCODE & ft5 for compatibility
              ft5: activeFaults[0].value,
              FAULTCODE: activeFaults[0].value,

              location: loc
                ? {
                  type: 'Point',
                  coordinates: [loc.lng, loc.lat]
                }
                : {
                  type: 'Point',
                  coordinates: [
                    safeNumber(payload.CLONG, 0),
                    safeNumber(payload.CLAT, 0)
                  ]
                }
            });

            const createdFault = await faultyDoc.save();

            this.wsService.broadcast('pump-fault-data', {
              imei,
              faults: [createdFault],
            });

            console.log(
              'Created inverter FaultyDeviceData',
              imei,
              'id=',
              createdFault._id,
              'active faults=',
              activeFaults.map(f => `${f.key}:${f.value}`).join(', ')
            );
          }
        } catch (err) {
          console.error(
            'Failed to create inverter FaultyDeviceData',
            err
          );
        }
      } else {
        console.log(
          'No inverter fault detected for',
          imei,
          'ts=',
          parsedTs.toISOString()
        );
      }


      // --- STEP 4: Update latest PumpData (unchanged) ---
      try {
        const computedTs = parsedTs;
        const numOrUndef = (v) => { const n = typeof v === 'number' ? v : parseFloat(v); return Number.isFinite(n) ? n : undefined; };
        const intOrUndef = (v) => { const n = typeof v === 'number' ? v : parseInt(v, 10); return Number.isFinite(n) ? n : undefined; };

        const dataRaw = {
          parentId,
          timestamp: computedTs,
          payload,

          vd: intOrUndef(payload.VD),
          load: intOrUndef(payload.LOAD),

          // Inverter identification
          serialNo: payload.ASN_31,

          // Inverter status and frequency
          ist1: numOrUndef(payload.IST1),
          ifreq1: numOrUndef(payload.IFREQ1),
          ipf1: numOrUndef(payload.IPF1),

          // DC-1
          idc1v1: numOrUndef(payload.IDC1V1),
          idc1i1: numOrUndef(payload.IDC1I1),
          idc1kw1: numOrUndef(payload.IDC1KW1),

          // DC-2
          idc2v1: numOrUndef(payload.IDC2V1),
          idc2i1: numOrUndef(payload.IDC2I1),
          idc2kw1: numOrUndef(payload.IDC2KW1),

          // DC-3
          idc3v1: numOrUndef(payload.IDC3V1),
          idc3i1: numOrUndef(payload.IDC3I1),
          idc3kw1: numOrUndef(payload.IDC3KW1),

          // DC-4
          idc4v1: numOrUndef(payload.IDC4V1),
          idc4i1: numOrUndef(payload.IDC4I1),
          idc4kw1: numOrUndef(payload.IDC4KW1),

          // R-phase
          irphv1: numOrUndef(payload.IRPHV1),
          irphi1: numOrUndef(payload.IRPHI1),
          irphkw1: numOrUndef(payload.IRPHKW1),

          // Y-phase
          iyphv1: numOrUndef(payload.IYPHV1),
          iyphi1: numOrUndef(payload.IYPHI1),
          iyphkw1: numOrUndef(payload.IYPHKW1),

          // B-phase
          ibphv1: numOrUndef(payload.IBPHV1),
          ibphi1: numOrUndef(payload.IBPHI1),
          ibphkw1: numOrUndef(payload.IBPHKW1),

          // Power and energy
          ikw1: numOrUndef(payload.IKW1),
          itkwh1: numOrUndef(payload.ITKWH1),
          iton1: numOrUndef(payload.ITON1),
          ilkwh1: numOrUndef(payload.ILKWH1),
          ilon1: numOrUndef(payload.ILON1),

          // Temperature
          itemp1: numOrUndef(payload.ITEMP1),

          // Fault fields
          ift11: numOrUndef(payload.IFT11),
          ift21: numOrUndef(payload.IFT21),
          ift31: numOrUndef(payload.IFT31),
          ift41: numOrUndef(payload.IFT41),
          ift51: numOrUndef(payload.IFT51),

          // Apparent and reactive power
          ikva1: numOrUndef(payload.IKVA1),
          ikvar1: numOrUndef(payload.IKVAR1),

          ...(loc
            ? {
              location: {
                type: 'Point',
                coordinates: [loc.lng, loc.lat]
              }
            }
            : {})
        };

        const dataToSet = Object.fromEntries(
          Object.entries(dataRaw).filter(([, v]) => v !== undefined)
        );

        const pumpData = await PumpData.findOneAndUpdate(
          { imei },
          { $set: dataToSet },
          { new: true, upsert: true }
        );

        this.wsService.broadcast('pump-data', {
          imei,
          data: pumpData
        });


        //=============== For Two Server Forward ==================//
        //=============== For Two Server Forward ==================//
        //=============== For Two Server Forward ==================//
        // mqttForwarder.forwardMessage(imei, topic, payload).catch(err => {
        //   console.warn('mqttForwarder forward error (data):', err?.message || err);
        // });
        //=============== For Two Server Forward ==================//
        //=============== For Two Server Forward ==================//
        //=============== For Two Server Forward ==================//

      } catch (err) {
        console.error('Error updating latest pumpData', err);
      }

    } catch (error) {
      console.error(`Unhandled error in handleData for topic ${topic}:`, error);
    }
  }












  // --- Publish helpers ---
  // async publishRealTimeData(imei, message, deviceData) {
  //   await this.emqxClient.connect();

  //   const topic = deviceData?.topic || `iiot-1/standalonesolarpump/${imei}/ondemand/sub`;
  //   try {
  //     this.emqxClient.publish(topic, message);
  //     console.log(`Published real-time data to ${topic}`);

  //     this.wsService.broadcast('realtime-data', {
  //       imei,
  //       data: message,
  //       timestamp: new Date().toISOString()
  //     });
  //   } catch (error) {
  //     console.error(`Failed to publish real-time data to ${topic}:`, error);
  //   }
  // }

  // async publishOnDemand(imei, message) {
  //   await this.emqxClient.connect();
  //   const topic = `iiot-1/standalonesolarpump/${imei}/ondemand/sub`;
  //   try {
  //     this.emqxClient.publish(topic, message);
  //     console.log(`Published on-demand to ${topic}`);
  //   } catch (error) {
  //     console.error(`Failed to publish on-demand to ${topic}:`, error);
  //   }
  // }

  async publishRealTimeData(imei, message, deviceData) {
    const topic =
      deviceData?.topic ||
      `rtsg-1/ongridrooftop/${imei}/ondemand/sub`;

    try {
      this.safePublish(topic, message);   // ✅ correct

      this.wsService.broadcast('realtime-data', {
        imei,
        data: message,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error(`Failed to publish real-time data to ${topic}:`, error);
    }
  }



  async publishOnDemand(imei, message) {
    const topic = `rtsg-1/ongridrooftop/${imei}/ondemand/sub`;

    try {
      this.safePublish(topic, message);
    } catch (error) {
      console.error(`Failed to publish on-demand to ${topic}:`, error);
    }
  }


  /**
   * Creates a real-time data message
   */
  createRealTimeMessage(imei, deviceData2) {
    if (deviceData2?.topic && deviceData2?.type === 'config') {
      const { topic, imei: _ignore, ...rest } = deviceData2;
      return rest;
    } else {
      return {
        CMD: deviceData2.CMD,
        IMEI: deviceData2.IMEI,
        MSGID: deviceData2.MSGID,
        SERIALNO: deviceData2.SERIALNO,
        TIMESTAMP: deviceData2.TIMESTAMP,
        TYPE: deviceData2.TYPE
      };
    }
  }

  stopPublishing(imei) {
    if (this.publishIntervals.has(imei)) {
      clearInterval(this.publishIntervals.get(imei));
      this.publishIntervals.delete(imei);
    }
  }

  stopRealTimePublishing(imei) {
    this.stopPublishing(imei);
  }

  startRealTimePublishing(imei, frequency, deviceData, customData = null) {
    this.stopPublishing(imei);
    const message = customData || this.createRealTimeMessage(imei, deviceData);
    this.publishRealTimeData(imei, message, deviceData);

    if (frequency) {
      const interval = setInterval(() => {
        const newMessage = customData || this.createRealTimeMessage(imei, deviceData);
        this.publishRealTimeData(imei, newMessage, deviceData);
      }, frequency * 1000);

      this.publishIntervals.set(imei, interval);
    }
  }

  sendOnDemandRequest(imei, frequency, deviceData, mode = 'ondemand') {
    this.stopPublishing(imei);

    if (frequency <= 0) return;

    if (mode === 'realtime') {
      this.startRealTimePublishing(imei, frequency, deviceData);
      return;
    }

    const message = deviceData;
    this.publishOnDemand(imei, message);

    const interval = setInterval(() => {
      message.TIMESTAMP = new Date().toISOString();
      message.MSGID = Math.floor(Math.random() * 1000).toString();
      this.publishOnDemand(imei, message);
    }, frequency * 1000);

    this.publishIntervals.set(imei, interval);
  }

  getDeviceData(imei) {
    return this.devices.get(imei) || null;
  }

  getAllDevices() {
    return Array.from(this.devices.entries()).map(([imei, data]) => ({ imei, data }));
  }

  extractImeiFromTopic(topic) {
    const parts = topic.split('/');
    if (parts.length >= 3) {
      return parts[2];
    }
    throw new Error(`Invalid topic format: ${topic}`);
  }
}


