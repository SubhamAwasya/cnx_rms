// import express from 'express';
// import cors from 'cors';
// import connectDB from './config/database.js';
// import MQTTConsumer from './services/mqttConsumer.js';
// import WebSocketService from './services/websocket.js';
// import apiRoutes from './routes/api.js';
// import userRoutes from './routes/user.js'
// import env from './config/env.js';
// import http from 'http';

// const app = express();

// app.use(cors());
// app.use(express.json());

// app.use('/api', apiRoutes);
// app.use('/api/user', userRoutes);

// app.get('/health', (req, res) => {
//   res.status(200).json({ status: 'OK' });
// });

// const initializeServices = async () => {
//   await connectDB();
  
//   const mqttConsumer = new MQTTConsumer();
//   await mqttConsumer.init();
  
//   const wsService = new WebSocketService();
  
//   return { wsService };
// };

// export { app, initializeServices };
















// backend/app.js
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import logger from './logger.js';          // winston logger (adjust path if needed)
import MQTTConsumer from './services/mqttConsumer.js';
import WebSocketService from './services/websocket.js';
import apiRoutes from './routes/api.js';
import userRoutes from './routes/user.js';
import tpsRoutes from './routes/tpsRoutes.js';
import env from './config/env.js';
import adminUserRoutes from './routes/adminUserRoutes.js';
import customerUserRoutes from "./routes/customerUserRoutes.js";
import deviceRoutes from "./routes/deviceRoutes.js"
import mobileRoutes from './routes/mobileroutes.js';
import otaRoutes from './routes/otaRoutes.js';
import endUserRoutes from "./routes/endUserRoutes.js";
import dummyRoutes from "./routes/dummyRoutes.js"
import UploadExcelRoutes from "./routes/uploadExcelRoutes.js"
import rmsRoutes from "./routes/rmsRoutes.js"
import deviceVersionRoutes from "./routes/deviceVersionRoutes.js";
import customerDataRoutes from "./routes/customerDataRoutes.js"; 

import path from "path";

const app = express();

import {
  buildTelemetry,
  generateTimestamps,
  updateTotalWater,
  updateTotalEnergy,
  updateTotalRunHours,
  getIntervalWater,
  generateTodayIntervalEnergy,
  generateDailyRunHours,
} from "./services/pump.service.js";

import {telemetryrouter} from "./routes/telemetryRoutes.js";

// basic middlewares
app.use(cors());
app.use(express.json());


app.use(
  "/uploads",
  express.static(path.join(process.cwd(), "uploads"))
);
// morgan -> winston: send HTTP access logs to winston
app.use(morgan('combined', {
  stream: {
    write: (message) => {
      // morgan writes a trailing newline -> trim
      logger.info(message.trim());
    }
  },
  skip: (req, res) => process.env.NODE_ENV === 'test'
}));

// routes
app.use('/api', apiRoutes);
app.use("/api/customer", customerDataRoutes); 
app.use('/api/user', userRoutes);
app.use('/api/tps', tpsRoutes);
app.use('/api/admin', adminUserRoutes);
app.use("/api/customers", customerUserRoutes);
app.use("/api/owner", deviceRoutes);
app.use('/api/mobile', mobileRoutes);
app.use('/api/ota', otaRoutes);
app.use("/api/end-user", endUserRoutes);
app.use("/api", dummyRoutes);
app.use('/api/excel', UploadExcelRoutes);
app.use("/api/rms", rmsRoutes);
app.use("/api/device-version", deviceVersionRoutes);
app.use("/api", telemetryrouter);
// health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

/**
 * initializeServices
 *
 * NOTE: don't call connectDB() here if you already call it from server.js
 * (server.js in your repo calls connectDB() before initializeServices).
 * Keep initializeServices for other inits (mqtt, ws caches, etc).
 */
// keep this in backend/app.js
const initializeServices = async () => {
  // Do NOT call connectDB() or call server-bound init() here.
  // Only construct lightweight service objects if you need them.
  // Heavy initialization that requires the http server (websocket/mqtt with ws)
  // must be done in server.js after creating the `server` object.

  // Create instances (no .init with server here)
  try {
    const mqttConsumer = new MQTTConsumer(); // don't call mqttConsumer.init(server) here
    const wsService = new WebSocketService(); // don't call wsService.init(server) here

    // Return instances so server.js can optionally get them if needed
    return { mqttConsumer, wsService };
  } catch (err) {
    // don't crash startup; log and return empty object
    logger.warn('initializeServices warning:', err);
    return {};
  }
};


export { app, initializeServices };
