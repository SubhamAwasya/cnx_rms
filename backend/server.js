// import http from 'http';
// import { app, initializeServices } from './app.js';
// import env from './config/env.js';
// import MQTTConsumer from './services/mqttConsumer.js';
// import connectDB from './config/database.js';
// import { initializeMQTTConsumer } from './services/mqttConsumerManager.js';


// const startServer = async () => {
//   try {  

//     await connectDB()

//     const server = http.createServer(app);
//     if(env.DEVSERVER){
//       server.listen(env.PORT, '0.0.0.0', () => {
//       console.log(`Server running on port ${env.PORT}`);
//     });
//     }else{
//       server.listen(env.PORT, () => {
//       console.log(`Server running on port ${env.PORT}`);
//     });
//     }

//     // const mqttConsumer = new MQTTConsumer();
//     // await mqttConsumer.init(server);
//     initializeMQTTConsumer(server);
//     // Handle shutdown gracefully
//     process.on('SIGTERM', () => {
//       console.log('SIGTERM received. Shutting down gracefully...');
//       server.close(() => {
//         console.log('Server closed');
//         process.exit(0);
//       });
//     });

//     process.on('SIGINT', async () => {
//       console.log('Shutting down server...');
//       server.close(() => {
//         console.log('Server closed');
//         process.exit(0);
//       });
//     });
//   } catch (error) {
//     console.error('Failed to start server:', error);
//     process.exit(1);
//   }
// };

// startServer();





















// import http from 'http';
// import { app, initializeServices } from './app.js';
// import env from './config/env.js';
// import connectDB from './config/database.js';
// import { getMQTTConsumerInstance } from './services/mqttConsumerManager.js';

// const startServer = async () => {
//   try {
//     await connectDB();

//     // optional app level init
//     if (typeof initializeServices === 'function') {
//       try {
//         await initializeServices();
//         console.log('App services initialized');
//       } catch (err) {
//         console.warn('initializeServices warning:', err);
//       }
//     }

//     const server = http.createServer(app);
//     const host = env.DEVSERVER ? '0.0.0.0' : undefined;

//     server.listen(env.PORT, host, () => {
//       console.log(`Server running on port ${env.PORT}`);
//     });

//     // Initialize and await MQTTConsumer init so caches & ws are ready
//     try {
//       const mqttInstance = getMQTTConsumerInstance();
//       await mqttInstance.init(server);
//       console.log('MQTTConsumer initialized and ready');
//     } catch (err) {
//       console.error('Failed to initialize MQTTConsumer:', err);
//     }

//     // graceful shutdown
//     process.on('SIGTERM', () => {
//       console.log('SIGTERM received. Shutting down gracefully...');
//       try {
//         const mqtt = getMQTTConsumerInstance();
//         if (mqtt && typeof mqtt.stopDevicePolling === 'function') mqtt.stopDevicePolling();
//       } catch (e) { console.warn('mqtt stop error', e); }
//       server.close(() => {
//         console.log('Server closed');
//         process.exit(0);
//       });
//     });

//     process.on('SIGINT', () => {
//       console.log('SIGINT received. Shutting down...');
//       try {
//         const mqtt = getMQTTConsumerInstance();
//         if (mqtt && typeof mqtt.stopDevicePolling === 'function') mqtt.stopDevicePolling();
//       } catch (e) { console.warn('mqtt stop error', e); }
//       server.close(() => {
//         console.log('Server closed');
//         process.exit(0);
//       });
//     });

//     // handle unhandled rejections
//     process.on('unhandledRejection', (reason) => {
//       console.error('Unhandled Rejection:', reason);
//     });

//     process.on('uncaughtException', (err) => {
//       console.error('Uncaught Exception:', err);
//       // optionally exit after logging
//     });

//   } catch (error) {
//     console.error('Failed to start server:', error);
//     process.exit(1);
//   }
// };

// startServer();














// server.js
import http from 'http';
import { app, initializeServices } from './app.js';
import env from './config/env.js';
import connectDB from './config/database.js';
import cron from "node-cron";
import { syncMaharashtraRMS } from "./services/maharashtraRmsService.js";
import { getMQTTConsumerInstance } from './services/mqttConsumerManager.js'
import logger from './logger.js'; // <-- adjust path if needed

const FORCE_EXIT_TIMEOUT_MS = 10000; // force exit if graceful shutdown hangs

const startServer = async () => {
  try {
    await connectDB();
    logger.info('Database connected');

    // optional app level init
    if (typeof initializeServices === 'function') {
      try {
        await initializeServices();
        logger.info('App services initialized');
      } catch (err) {
        logger.warn('initializeServices warning:', err);
      }
    }

    const server = http.createServer(app);
    const host = env.DEVSERVER ? '0.0.0.0' : undefined;

    // server.listen(env.PORT, host, () => {
    //   logger.info(`Server running on port ${env.PORT}`);
    // });

    server.listen(env.PORT, host, async () => {
      logger.info(`Server running on port ${env.PORT}`);

      // Run once on server start
      try {
        logger.info("Running RMS Sync on server startup...");
        await syncMaharashtraRMS();
        logger.info("Startup RMS Sync Completed");
      } catch (err) {
        logger.error("Startup RMS Sync Failed:", err);
      }
    });
    // Run RMS sync every day at 6 AM
    cron.schedule("0 4 * * *", async () => {

      logger.info("Running scheduled Maharashtra RMS Sync (4 AM)");

      try {
        await syncMaharashtraRMS();
        logger.info("Maharashtra RMS Sync Completed");
      } catch (err) {
        logger.error("Scheduled RMS Sync Failed:", err);
      }

    });

    // Initialize and await MQTTConsumer init so caches & ws are ready
    const mqttInstance = getMQTTConsumerInstance(); // or however you obtain the instance
    try {
      await mqttInstance.init(server); // pass the http server so websocket attach works
      logger.info('MQTTConsumer initialized and ready');
    } catch (err) {
      logger.error('Failed to initialize MQTTConsumer:', err);
    }

    // Graceful shutdown helper
    const gracefulShutdown = (signal) => {
      return async () => {
        logger.info(`${signal} received. Starting graceful shutdown...`);

        // stop MQTT polling if available
        try {
          const mqtt = getMQTTConsumerInstance();
          if (mqtt && typeof mqtt.stopDevicePolling === 'function') {
            logger.info('Stopping MQTT device polling...');
            await Promise.resolve(mqtt.stopDevicePolling()); // support async or sync
            logger.info('MQTT device polling stopped');
          }
        } catch (e) {
          logger.warn('mqtt stop error', e);
        }

        // stop accepting new connections and close server
        try {
          logger.info('Closing HTTP server...');
          const closePromise = new Promise((resolve) => {
            server.close((err) => {
              if (err) {
                logger.error('Error while closing server:', err);
              } else {
                logger.info('HTTP server closed');
              }
              resolve();
            });
          });

          // Wait for either close to finish or force exit timeout
          await Promise.race([
            closePromise,
            new Promise((resolve) => setTimeout(resolve, FORCE_EXIT_TIMEOUT_MS))
          ]);
        } catch (err) {
          logger.error('Error during server close:', err);
        } finally {
          logger.info('Shutdown complete. Exiting process.');
          // small delay to let logs flush, then exit
          setTimeout(() => process.exit(0), 200);
        }
      };
    };

    process.on('SIGTERM', gracefulShutdown('SIGTERM'));
    process.on('SIGINT', gracefulShutdown('SIGINT'));

    // handle unhandled rejections
    process.on('unhandledRejection', async (reason, promise) => {
      logger.error('Unhandled Rejection at:', { promise, reason });
      // attempt graceful shutdown
      try {
        await gracefulShutdown('unhandledRejection')();
      } catch (e) {
        logger.error('Error during graceful shutdown after unhandledRejection', e);
        setTimeout(() => process.exit(1), 200);
      }
    });

    process.on('uncaughtException', async (err) => {
      logger.error('Uncaught Exception:', err);
      // attempt graceful shutdown, then exit non-zero
      try {
        await gracefulShutdown('uncaughtException')();
      } catch (e) {
        logger.error('Error during graceful shutdown after uncaughtException', e);
      } finally {
        // keep non-zero exit code for monitoring systems
        setTimeout(() => process.exit(1), 200);
      }
    });


    // process.on('SIGTERM', gracefulShutdown('SIGTERM'));
    // process.on('SIGINT', gracefulShutdown('SIGINT'));

    // process.on('unhandledRejection', (reason, promise) => {
    //   logger.error('Unhandled Rejection at:', {
    //     promise,
    //     reason
    //   });

    //   console.log(' Unhandled rejection ignored, server still running');
    // });

    // process.on('uncaughtException', (err) => {
    //   logger.error('Uncaught Exception:', err);

    //   console.log(' Uncaught exception handled, server still running');
    // });


  } catch (error) {
    // fatal startup error
    logger.error('Failed to start server:', error);
    // small delay to flush logs, then exit non-zero
    setTimeout(() => process.exit(1), 200);
  }
};

startServer();










// for two server froward
// for two server froward
// for two server froward
// for two server froward
// for two server froward


// // server.js
// import http from 'http';
// import { app, initializeServices } from './app.js';
// import env from './config/env.js';
// import connectDB from './config/database.js';
// import { getMQTTConsumerInstance } from './services/mqttConsumerManager.js';
// import mqttForwarder from './services/mqttForwarder.js'; // NEW: optional forwarder service
// import logger from './logger.js'; // <-- adjust path if needed

// const FORCE_EXIT_TIMEOUT_MS = 10000; // force exit if graceful shutdown hangs

// const startServer = async () => {
//   try {
//     await connectDB();
//     logger.info('Database connected');

//     // optional app level init
//     if (typeof initializeServices === 'function') {
//       try {
//         await initializeServices();
//         logger.info('App services initialized');
//       } catch (err) {
//         logger.warn('initializeServices warning:', err);
//       }
//     }

//     const server = http.createServer(app);
//     const host = env.DEVSERVER ? '0.0.0.0' : undefined;

//     server.listen(env.PORT, host, () => {
//       logger.info(`Server running on port ${env.PORT}`);
//     });

//     // Initialize and await MQTTConsumer init so caches & ws are ready
//     const mqttInstance = getMQTTConsumerInstance(); // or however you obtain the instance
//     try {
//       await mqttInstance.init(server); // pass the http server so websocket attach works
//       logger.info('MQTTConsumer initialized and ready');

//       // Initialize mqttForwarder if available (it will load TPS cache / open connections)
//       // NOTE: mqttForwarder.init is optional — if the module doesn't exist or fails, we catch and log.
//       try {
//         if (mqttForwarder && typeof mqttForwarder.init === 'function') {
//           await mqttForwarder.init();
//           logger.info('mqttForwarder initialized');
//         }
//       } catch (fwdErr) {
//         logger.warn('mqttForwarder init warning:', fwdErr);
//       }
//     } catch (err) {
//       logger.error('Failed to initialize MQTTConsumer:', err);
//     }

//     // Graceful shutdown helper
//     const gracefulShutdown = (signal) => {
//       return async () => {
//         logger.info(`${signal} received. Starting graceful shutdown...`);

//         // stop MQTT polling if available
//         try {
//           const mqtt = getMQTTConsumerInstance();
//           if (mqtt && typeof mqtt.stopDevicePolling === 'function') {
//             logger.info('Stopping MQTT device polling...');
//             await Promise.resolve(mqtt.stopDevicePolling()); // support async or sync
//             logger.info('MQTT device polling stopped');
//           }
//         } catch (e) {
//           logger.warn('mqtt stop error', e);
//         }

//         // try to close forwarder connections (if implemented)
//         try {
//           if (mqttForwarder && typeof mqttForwarder.closeAll === 'function') {
//             logger.info('Closing mqttForwarder connections...');
//             await Promise.resolve(mqttForwarder.closeAll());
//             logger.info('mqttForwarder closed');
//           }
//         } catch (e) {
//           logger.warn('mqttForwarder close error', e);
//         }

//         // stop accepting new connections and close server
//         try {
//           logger.info('Closing HTTP server...');
//           const closePromise = new Promise((resolve) => {
//             server.close((err) => {
//               if (err) {
//                 logger.error('Error while closing server:', err);
//               } else {
//                 logger.info('HTTP server closed');
//               }
//               resolve();
//             });
//           });

//           // Wait for either close to finish or force exit timeout
//           await Promise.race([
//             closePromise,
//             new Promise((resolve) => setTimeout(resolve, FORCE_EXIT_TIMEOUT_MS))
//           ]);
//         } catch (err) {
//           logger.error('Error during server close:', err);
//         } finally {
//           logger.info('Shutdown complete. Exiting process.');
//           // small delay to let logs flush, then exit
//           setTimeout(() => process.exit(0), 200);
//         }
//       };
//     };

//     process.on('SIGTERM', gracefulShutdown('SIGTERM'));
//     process.on('SIGINT', gracefulShutdown('SIGINT'));

//     // handle unhandled rejections
//     process.on('unhandledRejection', async (reason, promise) => {
//       logger.error('Unhandled Rejection at:', { promise, reason });
//       // attempt graceful shutdown
//       try {
//         await gracefulShutdown('unhandledRejection')();
//       } catch (e) {
//         logger.error('Error during graceful shutdown after unhandledRejection', e);
//         setTimeout(() => process.exit(1), 200);
//       }
//     });

//     process.on('uncaughtException', async (err) => {
//       logger.error('Uncaught Exception:', err);
//       // attempt graceful shutdown, then exit non-zero
//       try {
//         await gracefulShutdown('uncaughtException')();
//       } catch (e) {
//         logger.error('Error during graceful shutdown after uncaughtException', e);
//       } finally {
//         // keep non-zero exit code for monitoring systems
//         setTimeout(() => process.exit(1), 200);
//       }
//     });

//   } catch (error) {
//     // fatal startup error
//     logger.error('Failed to start server:', error);
//     // small delay to flush logs, then exit non-zero
//     setTimeout(() => process.exit(1), 200);
//   }
// };

// startServer();
