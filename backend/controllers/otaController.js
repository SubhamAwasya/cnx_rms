import EMQXClient from '../config/emqx.js';
import Device from '../models/Device.js';
import PumpHistoryData from '../models/PumpHistoryData.js';
import ZeroVersionDevice from '../models/ZeroVersionDevice.js';
import OneZeroOneVersionDevice from "../models/OneZeroOneVersionDevice.js";

const OTA_BASE_PATH = 'SILVER/SVFD/IPM';
const MAX_RETRY = 4;
const OFFLINE_THRESHOLD_MS = 12 * 60 * 1000;
const ENGINE_TICK_MS = 10 * 1000;

let emqxClientInstance = null;
let otaEngineInterval = null;

/* ================= IN-MEMORY OTA STATE ================= */
export const otaState = {};
/**
 * otaState[imei] = {
 *   targetVersion,
 *   retryCount,
 *   lastVersionSeen,
 *   otaCycle,
 *   status,
 *   otaInitiatedAt,
 *   lastHistoryTs
 * }
 */
/* ================= MQTT CLIENT ================= */

const getClient = async () => {
  if (!emqxClientInstance) {
    emqxClientInstance = new EMQXClient();
    await emqxClientInstance.connect();
    console.log('EMQX connected');
  }
  return emqxClientInstance;
};

/* ================= HELPERS ================= */

const isOffline = (ts) =>
  !ts || Date.now() - new Date(ts).getTime() > OFFLINE_THRESHOLD_MS;

const normalize = (v) =>
  String(v ?? '').trim().replace(/^0+/, '').replace(/\.0+$/, '');

/* ================= OTA SEND ================= */

const sendOTA = async (imei, currentVersion) => {
  const client = await getClient();

  //  FOLDER LOGIC
  const versionNum = Math.round(parseFloat(currentVersion) * 100);
  const folder = String(versionNum).padStart(4, '0');

  const path = `${OTA_BASE_PATH}/${folder}/output.pack`;

  console.log('================ OTA PATH BUILD ================');
  console.log('IMEI           :', imei);
  console.log('Current Version:', currentVersion);
  console.log('Version Num    :', versionNum);
  console.log('Folder         :', folder);
  console.log('OTA Path       :', path);
  console.log('================================================');

  await client.publish(`${imei}/MainOTA`, {
    MainOTAPath: path,
  });
  console.log(' OTA SENT');
};


/* ================= AUTO OTA ENGINE ================= */

// const startAutoOtaEngine = () => {
//   setInterval(async () => {
//     console.log('\n================ OTA ENGINE TICK ================');
//     console.log('Tracked devices:', Object.keys(otaState).length);

//     for (const imei of Object.keys(otaState)) {
//       const state = otaState[imei];
//       if (!state) continue;

//       console.log('\n CHECK DEVICE:', imei);
//       console.log('STATE:', state);

//       /* FINAL */
//       if (state.status === 'DONE' || state.status === 'FAILED') continue;

//       /* OFFLINE */
//       const device = await Device.findOne({ imei });
//       if (!device || isOffline(device.lastHeartbeat)) continue;

//       /* HISTORY */
//       const history = await PumpHistoryData.findOne({ imei }).sort({ timestamp: -1 });
//       if (!history) continue;

//       const payload = history.payload || {};
//       const normCur = normalize(payload.CNXVER || payload.CMAINVER);
//       const normTar = normalize(state.targetVersion);



//       /* ===== SAVE 0.01 VERSION DURING OTA ===== */
//       const curVersionNum = parseFloat(payload.CNXVER || payload.CMAINVER);

//       if (!isNaN(curVersionNum) && curVersionNum === 0.01) {
//         await ZeroVersionDevice.findOneAndUpdate(
//           { imei },
//           {
//             imei,
//             version: '0.01',
//             lastSeen: history.timestamp,
//           },
//           { upsert: true, new: true }
//         );

//         console.log('OTA TIME 0.01 DEVICE UPSERTED:', imei);
//       }


//       /* ===== SAVE 1.01 VERSION DURING OTA ===== */
//       if (!isNaN(curVersionNum) && curVersionNum === 1.01) {
//         await OneZeroOneVersionDevice.findOneAndUpdate(
//           { imei },
//           {
//             imei,
//             version: "1.01",
//             lastSeen: history.timestamp,
//           },
//           { upsert: true, new: true }
//         );

//         console.log("OTA TIME 1.01 DEVICE UPSERTED:", imei);
//       }


//       /* DONE */
//       if (normCur && normCur === normTar) {
//         state.status = 'DONE';
//         console.log(' DONE');
//         continue;
//       }

//       /* WAIT */
//       if (
//         state.lastHistoryTs &&
//         history.timestamp <= state.lastHistoryTs
//       ) {
//         console.log(' WAIT FOR NEW HISTORY');
//         continue;
//       }

//       /* SAME VERSION */
//       if (state.lastVersionSeen === normCur) {
//         state.retryCount += 1;

//         if (state.retryCount >= MAX_RETRY) {
//           state.status = 'FAILED';
//           console.log('FAILED');
//           continue;
//         }

//         //  SAME VERSION → OTA AGAIN (NO cycle/time change)
//         await sendOTA(imei, normCur);
//         state.lastHistoryTs = history.timestamp;
//         console.log(' SAME VERSION OTA');
//         continue;
//       }

//       /* VERSION CHANGED */
//       state.lastVersionSeen = normCur;
//       state.retryCount = 0;
//       state.otaCycle += 1;

//       await sendOTA(imei, normCur);

//       state.status = `OTA_INITIATED_${state.otaCycle}`;
//       state.otaInitiatedAt = new Date();
//       state.lastHistoryTs = history.timestamp;

//       console.log(`NEW CYCLE → ${state.status}`);
//     }
//   }, ENGINE_TICK_MS);
// };


const startAutoOtaEngine = () => {

  // already running
  if (otaEngineInterval) return;
  otaEngineInterval = setInterval(async () => {

    console.log('\n================ OTA ENGINE TICK ================');
    console.log('Tracked devices:', Object.keys(otaState).length);

    for (const imei of Object.keys(otaState)) {

      const state = otaState[imei];
      if (!state) continue;

      console.log('\n CHECK DEVICE:', imei);
      console.log('STATE:', state);

      /* FINAL */
      if (state.status === 'DONE' || state.status === 'FAILED') continue;

      /* OFFLINE */
      const device = await Device.findOne({ imei });
      if (!device || isOffline(device.lastHeartbeat)) continue;

      /* HISTORY */
      const history = await PumpHistoryData
        .findOne({ imei })
        .sort({ timestamp: -1 });
      if (!history) continue;
      const payload = history.payload || {};
      const normCur = normalize(
        payload.CNXVER || payload.CMAINVER
      );

      const normTar = normalize(state.targetVersion);

      /* ===== SAVE 0.01 VERSION DURING OTA ===== */

      const curVersionNum = parseFloat(
        payload.CNXVER || payload.CMAINVER
      );

      if (!isNaN(curVersionNum) && curVersionNum === 0.01) {
        await ZeroVersionDevice.findOneAndUpdate(
          { imei },
          {
            imei,
            version: '0.01',
            lastSeen: history.timestamp,
          },
          { upsert: true, new: true }
        );

        console.log('OTA TIME 0.01 DEVICE UPSERTED:', imei);
      }

      /* ===== SAVE 1.01 VERSION DURING OTA ===== */

      if (!isNaN(curVersionNum) && curVersionNum === 1.01) {
        await OneZeroOneVersionDevice.findOneAndUpdate(
          { imei },
          {
            imei,
            version: "1.01",
            lastSeen: history.timestamp,
          },
          { upsert: true, new: true }
        );
        console.log("OTA TIME 1.01 DEVICE UPSERTED:", imei);
      }

      /* DONE */

      if (normCur && normCur === normTar) {
        state.status = 'DONE';
        console.log(' DONE');
        continue;
      }

      /* WAIT */

      if (
        state.lastHistoryTs &&
        history.timestamp <= state.lastHistoryTs
      ) {
        console.log(' WAIT FOR NEW HISTORY');
        continue;
      }

      /* SAME VERSION */

      if (state.lastVersionSeen === normCur) {
        state.retryCount += 1;
        if (state.retryCount >= MAX_RETRY) {
          state.status = 'FAILED';
          console.log('FAILED');
          continue;
        }

        // SAME VERSION → OTA AGAIN

        await sendOTA(imei, normCur);
        state.lastHistoryTs = history.timestamp;
        console.log(' SAME VERSION OTA');
        continue;
      }

      /* VERSION CHANGED */

      state.lastVersionSeen = normCur;
      state.retryCount = 0;
      state.otaCycle += 1;
      await sendOTA(imei, normCur);
      state.status = `OTA_INITIATED_${state.otaCycle}`;
      state.otaInitiatedAt = new Date();
      state.lastHistoryTs = history.timestamp;
      console.log(`NEW CYCLE → ${state.status}`);
    }
  }, ENGINE_TICK_MS);
};
/* ================= START ================= */

startAutoOtaEngine();


export const startAutoOtaEngineApi = async (req, res) => {
  try {

    startAutoOtaEngine();

    console.log('OTA ENGINE STARTED AGAIN');

    res.json({
      success: true,
      message: 'OTA Engine started'
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      success: false,
      message: 'Failed to start OTA engine'
    });
  }
};

export const stopAutoOtaEngine = async (req, res) => {
  try {

    if (!otaEngineInterval) {
      return res.json({
        success: false,
        message: 'OTA Engine already stopped'
      });
    }

    clearInterval(otaEngineInterval);

    otaEngineInterval = null;

    console.log('OTA ENGINE STOPPED');

    res.json({
      success: true,
      message: 'OTA Engine stopped successfully'
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      success: false,
      message: 'Failed to stop OTA engine'
    });
  }
};

/* ================= BULK API ================= */

export const bulkOTA = async (req, res) => {
  const { devices } = req.body;

  for (const { imei, targetVersion } of devices) {
    otaState[imei] = {
      targetVersion,
      retryCount: 0,
      lastVersionSeen: null,
      otaCycle: 0,
      status: 'PENDING',
      otaInitiatedAt: null,
      lastHistoryTs: null,
    };
  }
  res.json({ success: true });
};

/* ================= STATE API ================= */

export const getOtaState = (req, res) => {
  const out = {};
  for (const imei in otaState) {
    out[imei] = {
      status: otaState[imei].status,
      retryCount: otaState[imei].retryCount,
      otaInitiatedAt: otaState[imei].otaInitiatedAt,
    };
  }
  res.json({ success: true, data: out });
};

/* ================= SAVE 0.01 VERSION DEVICES ================= */


export const getZeroVersionDevices = async (req, res) => {
  const list = await ZeroVersionDevice.find().sort({ updatedAt: -1 });
  res.json({
    success: true,
    data: list,
  });
};


/* ================= SAVE 1.01 VERSION DEVICES ================= */


export const getOneZeroOneVersionDevices = async (req, res) => {
  const list = await OneZeroOneVersionDevice.find().sort({ updatedAt: -1 });
  res.json({
    success: true,
    data: list,
  });
};









// import EMQXClient from '../config/emqx.js';
// import Device from '../models/Device.js';
// import PumpHistoryData from '../models/PumpHistoryData.js';
// import ZeroVersionDevice from '../models/ZeroVersionDevice.js';
// import OneZeroOneVersionDevice from "../models/OneZeroOneVersionDevice.js";



// const OTA_BASE_PATH = 'SILVER/SVFD/IPM';
// const MAX_RETRY = 4;
// const OFFLINE_THRESHOLD_MS = 12 * 60 * 1000;
// const ENGINE_TICK_MS = 10 * 1000;

// let emqxClientInstance = null;
// let otaEngineInterval = null;

// /* ================= IN-MEMORY OTA STATE ================= */
// export const otaState = {};
// /**
//  * otaState[imei] = {
//  *   targetVersion,
//  *   retryCount,
//  *   lastVersionSeen,
//  *   otaCycle,
//  *   status,
//  *   otaInitiatedAt,
//  *   lastHistoryTs
//  * }
//  */
// /* ================= MQTT CLIENT ================= */

// const getClient = async () => {
//   if (!emqxClientInstance) {
//     emqxClientInstance = new EMQXClient();
//     await emqxClientInstance.connect();
//     console.log('EMQX connected');
//   }
//   return emqxClientInstance;
// };

// /* ================= HELPERS ================= */

// const isOffline = (ts) =>
//   !ts || Date.now() - new Date(ts).getTime() > OFFLINE_THRESHOLD_MS;

// const normalize = (v) =>
//   String(v ?? '').trim().replace(/^0+/, '').replace(/\.0+$/, '');

// /* ================= OTA SEND ================= */

// // const sendOTA = async (imei, currentVersion) => {
// //   const client = await getClient();

// //   //  FOLDER LOGIC
// //   const versionNum = Math.round(parseFloat(currentVersion) * 100);
// //   const folder = String(versionNum).padStart(4, '0');

// //   const path = `${OTA_BASE_PATH}/${folder}/output.pack`;

// //   console.log('================ OTA PATH BUILD ================');
// //   console.log('IMEI           :', imei);
// //   console.log('Current Version:', currentVersion);
// //   console.log('Version Num    :', versionNum);
// //   console.log('Folder         :', folder);
// //   console.log('OTA Path       :', path);
// //   console.log('================================================');

// //   await client.publish(`${imei}/MainOTA`, {
// //     MainOTAPath: path,
// //   });
// //   console.log(' OTA SENT');
// // };

// const sendOTA = async (imei, currentVersion, targetVersion, device) => {
//   const client = await getClient();
//   console.log('RAW DEVICE:', device);
//   // 🔹 DEVICE CHECK
//   if (!device) {
//     console.log('DEVICE NOT FOUND:', imei);
//     return;
//   }

//   // FIND OWNER
//   const ownerId = device?.currentDeviceOwner?.ownerId;

//   let ownerFolder = 'UNKNOWN';

//   if (ownerId === 'CASTNXADM001') {
//     ownerFolder = 'CASTNX';
//   } else if (ownerId === 'SILVERADM001') {
//     ownerFolder = 'SILVER';
//   }

//   // FIND DEVICE TYPE
//   const deviceType = device.deviceType || 'UNKNOWN_DEVICE';

//   //  VERSION SAFE PARSE (important fix)
//   const currentNum = Math.round((parseFloat(currentVersion) || 0) * 100);
//   const targetNum = Math.round((parseFloat(targetVersion) || 0) * 100);

//   const currentFolder = String(currentNum).padStart(4, '0');
//   const targetFolder = String(targetNum).padStart(4, '0');

//   //  FINAL PATH
//   const path = `${ownerFolder}/${deviceType}/${currentFolder}/${targetFolder}/output.pack`;

//   console.log('================ OTA PATH BUILD ================');
//   console.log('IMEI            :', imei);
//   console.log('Owner           :', ownerFolder);
//   console.log('Device Type     :', deviceType);
//   console.log('Current Version :', currentVersion);
//   console.log('Target Version  :', targetVersion);
//   console.log('Current Folder  :', currentFolder);
//   console.log('Target Folder   :', targetFolder);
//   console.log('OTA Path        :', path);
//   console.log('================================================');

//   // SEND OTA
//   await client.publish(`${imei}/MainOTA`, {
//     MainOTAPath: path,
//   });

//   console.log('OTA SENT');
// };

// /* ================= AUTO OTA ENGINE ================= */

// // const startAutoOtaEngine = () => {
// //   setInterval(async () => {
// //     console.log('\n================ OTA ENGINE TICK ================');
// //     console.log('Tracked devices:', Object.keys(otaState).length);

// //     for (const imei of Object.keys(otaState)) {
// //       const state = otaState[imei];
// //       if (!state) continue;

// //       console.log('\n CHECK DEVICE:', imei);
// //       console.log('STATE:', state);

// //       /* FINAL */
// //       if (state.status === 'DONE' || state.status === 'FAILED') continue;

// //       /* OFFLINE */
// //       const device = await Device.findOne({ imei });
// //       if (!device || isOffline(device.lastHeartbeat)) continue;

// //       /* HISTORY */
// //       const history = await PumpHistoryData.findOne({ imei }).sort({ timestamp: -1 });
// //       if (!history) continue;

// //       const payload = history.payload || {};
// //       const normCur = normalize(payload.CNXVER || payload.CMAINVER);
// //       const normTar = normalize(state.targetVersion);



// //       /* ===== SAVE 0.01 VERSION DURING OTA ===== */
// //       const curVersionNum = parseFloat(payload.CNXVER || payload.CMAINVER);

// //       if (!isNaN(curVersionNum) && curVersionNum === 0.01) {
// //         await ZeroVersionDevice.findOneAndUpdate(
// //           { imei },
// //           {
// //             imei,
// //             version: '0.01',
// //             lastSeen: history.timestamp,
// //           },
// //           { upsert: true, new: true }
// //         );

// //         console.log('OTA TIME 0.01 DEVICE UPSERTED:', imei);
// //       }


// //       /* ===== SAVE 1.01 VERSION DURING OTA ===== */
// //       if (!isNaN(curVersionNum) && curVersionNum === 1.01) {
// //         await OneZeroOneVersionDevice.findOneAndUpdate(
// //           { imei },
// //           {
// //             imei,
// //             version: "1.01",
// //             lastSeen: history.timestamp,
// //           },
// //           { upsert: true, new: true }
// //         );

// //         console.log("OTA TIME 1.01 DEVICE UPSERTED:", imei);
// //       }


// //       /* DONE */
// //       if (normCur && normCur === normTar) {
// //         state.status = 'DONE';
// //         console.log(' DONE');
// //         continue;
// //       }

// //       /* WAIT */
// //       if (
// //         state.lastHistoryTs &&
// //         history.timestamp <= state.lastHistoryTs
// //       ) {
// //         console.log(' WAIT FOR NEW HISTORY');
// //         continue;
// //       }

// //       /* SAME VERSION */
// //       if (state.lastVersionSeen === normCur) {
// //         state.retryCount += 1;

// //         if (state.retryCount >= MAX_RETRY) {
// //           state.status = 'FAILED';
// //           console.log('FAILED');
// //           continue;
// //         }

// //         //  SAME VERSION → OTA AGAIN (NO cycle/time change)
// //         // await sendOTA(imei, normCur);
// //         // await sendOTA(imei, normCur, state.targetVersion);
// //         await sendOTA(imei, normCur, state.targetVersion, device);
// //         state.lastHistoryTs = history.timestamp;
// //         console.log(' SAME VERSION OTA');
// //         continue;
// //       }

// //       /* VERSION CHANGED */
// //       state.lastVersionSeen = normCur;
// //       state.retryCount = 0;
// //       state.otaCycle += 1;

// //       // await sendOTA(imei, normCur);
// //       // await sendOTA(imei, normCur, state.targetVersion);
// //       await sendOTA(imei, normCur, state.targetVersion, device);
// //       state.status = `OTA_INITIATED_${state.otaCycle}`;
// //       state.otaInitiatedAt = new Date();
// //       state.lastHistoryTs = history.timestamp;

// //       console.log(`NEW CYCLE → ${state.status}`);
// //     }
// //   }, ENGINE_TICK_MS);
// // };

// const startAutoOtaEngine = () => {
//   // PREVENT MULTIPLE INTERVALS
//   if (otaEngineInterval) {
//     console.log('OTA ENGINE ALREADY RUNNING');
//     return;
//   }
//   console.log('OTA ENGINE STARTED');
//   otaEngineInterval = setInterval(async () => {
//     console.log('\n================ OTA ENGINE TICK ================');
//     console.log('Tracked devices:', Object.keys(otaState).length);
//     for (const imei of Object.keys(otaState)) {
//       const state = otaState[imei];
//       if (!state) continue;
//       console.log('\n CHECK DEVICE:', imei);
//       console.log('STATE:', state);

//       /* FINAL */
//       if (
//         state.status === 'DONE' ||
//         state.status === 'FAILED'
//       ) {
//         continue;
//       }

//       /* OFFLINE */

//       const device = await Device.findOne({ imei });
//       if (!device || isOffline(device.lastHeartbeat)) {
//         continue;
//       }

//       /* HISTORY */
//       const history = await PumpHistoryData
//         .findOne({ imei })
//         .sort({ timestamp: -1 });

//       if (!history) continue;

//       const payload = history.payload || {};

//       const normCur = normalize(
//         payload.CNXVER || payload.CMAINVER
//       );

//       const normTar = normalize(
//         state.targetVersion
//       );

//       /* ===== SAVE 0.01 VERSION DURING OTA ===== */
//       const curVersionNum = parseFloat(
//         payload.CNXVER || payload.CMAINVER
//       );
//       if (
//         !isNaN(curVersionNum) &&
//         curVersionNum === 0.01
//       ) {
//         await ZeroVersionDevice.findOneAndUpdate(
//           { imei },
//           {
//             imei,
//             version: '0.01',
//             lastSeen: history.timestamp,
//           },
//           {
//             upsert: true,
//             new: true
//           }
//         );
//         console.log(
//           'OTA TIME 0.01 DEVICE UPSERTED:',
//           imei
//         );
//       }

//       /* ===== SAVE 1.01 VERSION DURING OTA ===== */

//       if (
//         !isNaN(curVersionNum) &&
//         curVersionNum === 1.01
//       ) {
//         await OneZeroOneVersionDevice.findOneAndUpdate(
//           { imei },
//           {
//             imei,
//             version: '1.01',
//             lastSeen: history.timestamp,
//           },
//           {
//             upsert: true,
//             new: true
//           }
//         );
//         console.log(
//           'OTA TIME 1.01 DEVICE UPSERTED:',
//           imei
//         );
//       }

//       /* DONE */
//       if (normCur && normCur === normTar) {
//         state.status = 'DONE';
//         console.log('DONE');
//         continue;
//       }

//       /* WAIT FOR NEW HISTORY */
//       if (
//         state.lastHistoryTs &&
//         history.timestamp <= state.lastHistoryTs
//       ) {
//         console.log('WAIT FOR NEW HISTORY');
//         continue;
//       }

//       /* SAME VERSION */
//       if (state.lastVersionSeen === normCur) {
//         state.retryCount += 1;
//         if (state.retryCount >= MAX_RETRY) {
//           state.status = 'FAILED';
//           console.log('FAILED');
//           continue;
//         }
//         // SAME VERSION → SEND OTA AGAIN
//         await sendOTA(
//           imei,
//           normCur,
//           state.targetVersion,
//           device
//         );
//         state.lastHistoryTs = history.timestamp;
//         console.log('SAME VERSION OTA');
//         continue;
//       }

//       /* VERSION CHANGED */
//       state.lastVersionSeen = normCur;
//       state.retryCount = 0;
//       state.otaCycle += 1;
//       await sendOTA(
//         imei,
//         normCur,
//         state.targetVersion,
//         device
//       );
//       state.status = `OTA_INITIATED_${state.otaCycle}`;
//       state.otaInitiatedAt = new Date();
//       state.lastHistoryTs = history.timestamp;
//       console.log(
//         `NEW CYCLE → ${state.status}`
//       );
//     }
//   }, ENGINE_TICK_MS);
// };

// /* ================= START ================= */


// startAutoOtaEngine();


// export const startAutoOtaEngineApi = async (req, res) => {
//   try {

//     startAutoOtaEngine();

//     res.json({
//       success: true,
//       message: 'OTA Engine started successfully'
//     });

//   } catch (err) {

//     console.error(err);

//     res.status(500).json({
//       success: false,
//       message: 'Failed to start OTA engine'
//     });
//   }
// };

// export const stopAutoOtaEngine = async (req, res) => {
//   try {

//     if (!otaEngineInterval) {
//       return res.json({
//         success: false,
//         message: 'OTA Engine already stopped'
//       });
//     }

//     clearInterval(otaEngineInterval);

//     otaEngineInterval = null;

//     console.log('OTA ENGINE STOPPED');

//     res.json({
//       success: true,
//       message: 'OTA Engine stopped successfully'
//     });

//   } catch (err) {

//     console.error(err);

//     res.status(500).json({
//       success: false,
//       message: 'Failed to stop OTA engine'
//     });
//   }
// };

// /* ================= BULK API ================= */

// export const bulkOTA = async (req, res) => {
//   const { devices } = req.body;

//   for (const { imei, targetVersion } of devices) {
//     otaState[imei] = {
//       targetVersion,
//       retryCount: 0,
//       lastVersionSeen: null,
//       otaCycle: 0,
//       status: 'PENDING',
//       otaInitiatedAt: null,
//       lastHistoryTs: null,
//     };
//   }
//   res.json({ success: true });
// };

// /* ================= STATE API ================= */

// export const getOtaState = (req, res) => {
//   const out = {};
//   for (const imei in otaState) {
//     out[imei] = {
//       status: otaState[imei].status,
//       retryCount: otaState[imei].retryCount,
//       otaInitiatedAt: otaState[imei].otaInitiatedAt,
//     };
//   }
//   res.json({ success: true, data: out });
// };

// /* ================= SAVE 0.01 VERSION DEVICES ================= */


// export const getZeroVersionDevices = async (req, res) => {
//   const list = await ZeroVersionDevice.find().sort({ updatedAt: -1 });
//   res.json({
//     success: true,
//     data: list,
//   });
// };


// /* ================= SAVE 1.01 VERSION DEVICES ================= */


// export const getOneZeroOneVersionDevices = async (req, res) => {
//   const list = await OneZeroOneVersionDevice.find().sort({ updatedAt: -1 });
//   res.json({
//     success: true,
//     data: list,
//   });
// };