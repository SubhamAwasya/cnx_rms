import axios from "axios";
import RmsDevice from "../models/RmsDevice.js";
import Tps from "../models/TpsData.js";

const LOGIN_URL =
    "https://rmsreg-webapi.mahadiscom.in/RMSAppSecurity/rms/auth/signin";

const DATA_URL =
    "https://rmsreg-webapi.mahadiscom.in/RMSAppSecurity/rms/mtskpy/getData";

const USERNAME = "silverconsumer";
const PASSWORD = "vGW8pbU7";

export const syncMaharashtraRMS = async () => {

    try {


        console.log("Starting Maharashtra RMS Sync");

        // LOGIN
        const loginRes = await axios.post(LOGIN_URL, {
            username: USERNAME,
            password: PASSWORD
        });

        const token = loginRes.data.access_token;

        console.log("Token received");

        // GET DEVICES YOUR DB
        const devices = await RmsDevice.find({
            state: { $regex: "Mahar", $options: "i" }
        });

        for (const device of devices) {

            try {

                const res = await axios.get(`${DATA_URL}?imei=${device.imei}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = res.data?.data;

                if (!data) continue;

                // SPLIT HOST + PORT
                const [host, port] = data.brokerUrl.split(":");

                await Tps.findOneAndUpdate(

                    { imei1: device.imei },

                    {
                        imei1: device.imei,
                        serialno1: device.serialNo,
                        host1: host,
                        port1: Number(port),
                        clientID1: data.clientId,
                        username1: data.username,
                        password1: data.password
                    },

                    { upsert: true, new: true }

                );

                console.log(`Saved TPS for ${device.imei}`);
            } catch (err) {
                console.log(`Failed for IMEI ${device.imei}`);
            }
        }
        console.log("RMS Sync Completed");
    } catch (err) {
        console.error("RMS Sync Error", err);
    }
};




// ============================ (1) ============================

// backend/config/rmsConfig.js
// export const rmsConfig = {
//   Maharashtra: {
//     loginUrl: "https://rmsreg-webapi.mahadiscom.in/RMSAppSecurity/rms/auth/signin",
//     dataUrl: "https://rmsreg-webapi.mahadiscom.in/RMSAppSecurity/rms/mtskpy/getData",
//     username: "silverconsumer",
//     password: "vGW8pbU7"
//   },

//   Haryana: {
//     loginUrl: "https://pmkrms.hareda.gov.in/api/login",
//     dataUrl: "https://pmkrms.hareda.gov.in/api/device",
//     username: "xxxxx",
//     password: "xxxxx"
//   },

//   Rajasthan: {
//     loginUrl: "https://pmkrmsrj.hkapl.in/api/login",
//     dataUrl: "https://pmkrmsrj.hkapl.in/api/device",
//     username: "xxxxx",
//     password: "xxxxx"
//   },

//   Gujarat: {
//     loginUrl: "https://pmkrms.guvnl.com/api/login",
//     dataUrl: "https://pmkrms.guvnl.com/api/device",
//     username: "xxxxx",
//     password: "xxxxx"
//   }
// };





// ============================ (2) ============================

// services/rmsSyncService.js

// import axios from "axios";
// import RmsDevice from "../models/RmsDevice.js";
// import Tps from "../models/Tps.js";
// import { rmsConfig } from "../config/rmsConfig.js";

// export const syncAllStatesRMS = async () => {

//   try {
//     console.log("Starting RMS Sync for All States");
//     const states = Object.keys(rmsConfig);
//     for (const state of states) {
//       const config = rmsConfig[state];
//       console.log(`Syncing state: ${state}`);

//       // LOGIN
//       const loginRes = await axios.post(config.loginUrl, {
//         username: config.username,
//         password: config.password
//       });
//       const token = loginRes.data.access_token;
//       const devices = await RmsDevice.find({
//         state: { $regex: state, $options: "i" }
//       });
//       for (const device of devices) {
//         try {
//           const res = await axios.get(`${config.dataUrl}?imei=${device.imei}`, {
//             headers: {
//               Authorization: `Bearer ${token}`
//             }
//           });
//           const data = res.data?.data;
//           if (!data) continue;
//           const [host, port] = data.brokerUrl.split(":");
//           await Tps.findOneAndUpdate(
//             { imei1: device.imei },
//             {
//               imei1: device.imei,
//               serialno1: device.serialNo,
//               host1: host,
//               port1: Number(port),
//               clientID1: data.clientId,
//               username1: data.username,
//               password1: data.password
//             },
//             { upsert: true, new: true }
//           );
//           console.log(`Saved TPS for ${device.imei}`);
//         } catch (err) {
//           console.log(`Failed for IMEI ${device.imei}`);
//         }
//       }
//     }
//     console.log("RMS Sync Completed");
//   } catch (err) {
//     console.error("RMS Sync Error", err);
//   }
// };



// ============================ (3) ============================

// server.js

// import { syncAllStatesRMS } from "./services/rmsSyncService.js";

// cron.schedule("0 4 * * *", async () => {
//   logger.info("Running RMS Sync for all states (4 AM)");
//   try {
//     await syncAllStatesRMS();
//   } catch (err) {
//     logger.error("RMS Sync Failed:", err);
//   }
// });