// import Device from '../models/Device.js';

// export default class DeviceStatusService {
//   constructor() {
//     this.deviceStatusMap = new Map();
//   }

//   async updateDeviceStatus(imei, payload) {
//     try {
//       const colorStatus = this.calculateColorStatus(payload);

//       const updateData = {
//         lastHeartbeat: new Date(),
//         rssi: payload.RSSI,
//         location: {
//           type: 'Point',
//           coordinates: [parseFloat(payload.LONG), parseFloat(payload.LAT)]
//         },
//         colorStatus,
//         lastData: payload
//       };

//       if (payload.ONLINE === 1) {
//         updateData.status = 'online';
//       } else {
//         updateData.status = 'offline';
//       }

//       if (payload.LOAD === 1) {
//         updateData.motorStatus = 'on';
//       } else if (payload.VD === 1) {
//         updateData.motorStatus = 'fault';
//       } else {
//         updateData.motorStatus = 'off';
//       }

//       await Device.findOneAndUpdate(
//         { imei },
//         updateData,
//         { upsert: true, new: true }
//       );

//       return colorStatus;
//     } catch (error) {
//       console.error(`Error updating device status for IMEI ${imei}:`, error);
//       throw error;
//     }
//   }

//   calculateColorStatus(payload) {
//     // Check if payload is valid
//     if (!payload || typeof payload !== 'object') {
//         return 'grey'; // or some default color
//     }

//     // Check fault code first (highest priority)
//     if (payload.FAULTCODE !== 0) {
//         return 'red';
//     }

//     // Handle offline cases
//     if (payload.ONLINE !== 1) {
//         try {
//             const lastHeartbeatTime = new Date(payload.TIMESTAMP);
//             if (isNaN(lastHeartbeatTime.getTime())) {
//                 return 'grey'; // invalid timestamp
//             }

//             const hoursSinceLastUpdate = (new Date() - lastHeartbeatTime) / (1000 * 60 * 60);
//             return hoursSinceLastUpdate <= 24 ? 'orange' : 'grey';
//         } catch (e) {
//             return 'grey'; // error parsing timestamp
//         }
//     }

//     // Handle online cases
//     if (payload.LOAD === 1 && payload.ONLINE === 1) {
//         return 'green';
//     }
//     if (payload.LOAD === 0 && payload.ONLINE === 1) {
//         return 'blue';
//     }

//     // Default case
//     return 'grey';
// }

//   async getDeviceStatus(imei) {
//     return Device.findOne({ imei });
//   }

//   async getDeviceList() {
//     return Device.findAll();
//   }

//   async getAllDevicesStatus(userId) {
//     if(userId){
//       return Device.find({parentId:userId});
//     }else{
//       return Device.find({});
//     }
//   }
// }














// // services/deviceStatus.service.js
// import Device from '../models/Device.js';

// export default class DeviceStatusService {
//   constructor() {
//     this.deviceStatusMap = new Map();
//   }

//   async updateDeviceStatus(imei, payload) {
//     try {
//       const colorStatus = this.calculateColorStatus(payload);

//       const updateData = {
//         lastHeartbeat: new Date(),
//         rssi: payload.RSSI,
//         location: {
//           type: 'Point',
//           coordinates: [
//             payload.LONG ? parseFloat(payload.LONG) : 0,
//             payload.LAT ? parseFloat(payload.LAT) : 0
//           ]
//         },
//         colorStatus,
//         lastData: payload
//       };

//       if (payload.ONLINE === 1) updateData.status = 'online';
//       else updateData.status = 'offline';

//       if (payload.LOAD === 1) updateData.motorStatus = 'on';
//       else if (payload.VD === 1) updateData.motorStatus = 'fault';
//       else updateData.motorStatus = 'off';

//       await Device.findOneAndUpdate(
//         { imei },
//         { $set: updateData, $setOnInsert: { imei } },
//         { upsert: true, new: true }
//       );

//       return colorStatus;
//     } catch (error) {
//       console.error(`Error updating device status for IMEI ${imei}:`, error);
//       throw error;
//     }
//   }

//   calculateColorStatus(payload) {
//     if (!payload || typeof payload !== 'object') return 'grey';

//     if (payload.FAULTCODE !== undefined && Number(payload.FAULTCODE) !== 0) return 'red';

//     if (payload.ONLINE !== 1) {
//       try {
//         let ts = payload.TIMESTAMP;
//         if (typeof ts === 'string') ts = ts.replace(' ', 'T');
//         const lastHeartbeatTime = new Date(ts);
//         if (isNaN(lastHeartbeatTime.getTime())) return 'grey';
//         const hoursSinceLastUpdate = (Date.now() - lastHeartbeatTime.getTime()) / (1000 * 60 * 60);
//         return hoursSinceLastUpdate <= 24 ? 'orange' : 'grey';
//       } catch (e) {
//         return 'grey';
//       }
//     }

//     if (Number(payload.LOAD) === 1 && payload.ONLINE === 1) return 'green';
//     if ((Number(payload.LOAD) === 0 || payload.LOAD === 0) && payload.ONLINE === 1) return 'blue';

//     return 'grey';
//   }

//   async getDeviceStatus(imei) {
//     return Device.findOne({ imei }).lean();
//   }

//   async getDeviceList() {
//     return Device.find({}).lean();
//   }

//   /**
//    * getAllDevicesStatus(filter)
//    * Accepts:
//    *  - null => return all devices (admin)
//    *  - string => legacy: treat as parentId
//    *  - object => { parentId?, customerId?, userId? }
//    */
//   async getAllDevicesStatus(filter = null) {
//     try {
//       const query = {};

//       // Legacy: if someone passed a primitive string/number treat it as parentId
//       if (filter && (typeof filter === 'string' || typeof filter === 'number')) {
//         query.parentId = String(filter);
//       } else if (filter && typeof filter === 'object') {
//         if (filter.parentId) query.parentId = String(filter.parentId);
//         if (filter.customerId) query['currentDeviceCustomer.CustomerId'] = String(filter.customerId);
//         if (filter.userId) query['currentDeviceOwner.userId'] = String(filter.userId);
//       }
//       // if filter === null or empty query -> returns all devices

//       const devices = await Device.find(query).lean();
//       return devices;
//     } catch (err) {
//       console.error('Error in getAllDevicesStatus service:', err);
//       throw err;
//     }
//   }
// }










// // services/deviceStatus.service.js
// import Device from '../models/Device.js';

// export default class DeviceStatusService {
//   constructor() {
//     this.deviceStatusMap = new Map();
//   }

//   async updateDeviceStatus(imei, payload) {
//     try {
//       if (!imei) throw new Error("IMEI required");

//       const serial = String(imei).trim();
//       if (!serial) throw new Error("Invalid IMEI");

//       // ====== MAIN FIX: Find device by IMEI OR by serialNo ======
//       let device = await Device.findOne({
//         $or: [{ imei: serial }, { serialNo: serial }]
//       });

//       // If device EXISTS → always set imei correctly
//       if (device) {
//         if (!device.imei || device.imei !== serial) {
//           device.imei = serial; // <-- correct mapping
//         }
//       }

//       // If device does NOT exist → create with serial as serialNo
//       if (!device) {
//         device = new Device({
//           imei: serial,
//           serialNo: serial,
//           deviceType: "Unknown", // fallback
//           status: "offline",
//           motorStatus: "off"
//         });
//       }

//       // ===== calculate color =====
//       const colorStatus = this.calculateColorStatus(payload);

//       // ===== update fields =====
//       device.lastHeartbeat = new Date();
//       device.rssi = payload.RSSI ?? null;
//       device.colorStatus = colorStatus;
//       device.lastData = payload;

//       device.location = {
//         type: "Point",
//         coordinates: [
//           payload.LONG ? parseFloat(payload.LONG) : 0,
//           payload.LAT ? parseFloat(payload.LAT) : 0
//         ]
//       };

//       device.status = payload.ONLINE === 1 ? "online" : "offline";

//       if (payload.LOAD === 1) device.motorStatus = "on";
//       else if (payload.VD === 1) device.motorStatus = "fault";
//       else device.motorStatus = "off";

//       // ===== SAVE =====
//       await device.save();

//       return colorStatus;
//     } catch (err) {
//       console.error(`Error updating device status for IMEI ${imei}:`, err);
//       throw err;
//     }
//   }

//   calculateColorStatus(payload) {
//     if (!payload) return "grey";

//     if (payload.FAULTCODE && Number(payload.FAULTCODE) !== 0) return "red";

//     if (payload.ONLINE !== 1) {
//       try {
//         let ts = payload.TIMESTAMP;
//         if (typeof ts === "string") ts = ts.replace(" ", "T");

//         const last = new Date(ts);
//         if (isNaN(last.getTime())) return "grey";

//         const hrs = (Date.now() - last.getTime()) / (1000 * 60 * 60);
//         return hrs <= 24 ? "orange" : "grey";
//       } catch {
//         return "grey";
//       }
//     }

//     if (payload.LOAD == 1 && payload.ONLINE == 1) return "green";
//     if (payload.ONLINE == 1) return "blue";

//     return "grey";
//   }

//   async getDeviceStatus(imei) {
//     return Device.findOne({ $or: [{ imei }, { serialNo: imei }] }).lean();
//   }

//   async getDeviceList() {
//     return Device.find({}).lean();
//   }

//   async getAllDevicesStatus(filter = null) {
//     try {
//       const query = {};

//       if (filter && typeof filter === "string") {
//         query.parentId = filter;
//       } else if (filter && typeof filter === "object") {
//         if (filter.parentId) query.parentId = String(filter.parentId);
//         if (filter.customerId)
//           query["currentDeviceCustomer.CustomerId"] = String(filter.customerId);
//         if (filter.userId)
//           query["currentDeviceOwner.userId"] = String(filter.userId);
//       }

//       return await Device.find(query).lean();
//     } catch (err) {
//       console.error("Error in getAllDevicesStatus service:", err);
//       throw err;
//     }
//   }
// }









// // services/deviceStatus.service.js
// import Device from '../models/Device.js';
// import mongoose from 'mongoose';

// function looksLikeObjectId(s) {
//   return typeof s === 'string' && /^[0-9a-fA-F]{24}$/.test(s);
// }

// export default class DeviceStatusService {
//   constructor() {
//     this.deviceStatusMap = new Map();
//   }

//   async updateDeviceStatus(rawImei, payload) {
//     try {
//       if (!rawImei) throw new Error('IMEI required');
//       const imeiStr = String(rawImei).trim();
//       if (!imeiStr) throw new Error('Invalid IMEI');

//       const colorStatus = this.calculateColorStatus(payload);

//       const updateData = {
//         lastHeartbeat: new Date(),
//         rssi: payload.RSSI ?? null,
//         location: {
//           type: 'Point',
//           coordinates: [
//             payload.LONG ? parseFloat(payload.LONG) : 0,
//             payload.LAT ? parseFloat(payload.LAT) : 0
//           ]
//         },
//         colorStatus,
//         lastData: payload
//       };

//       // status / motor fields
//       updateData.status = payload.ONLINE === 1 ? 'online' : 'offline';
//       if (payload.LOAD === 1) updateData.motorStatus = 'on';
//       else if (payload.VD === 1) updateData.motorStatus = 'fault';
//       else updateData.motorStatus = 'off';

//       // 1) Try to find existing device by imei field
//       let device = await Device.findOne({ imei: imeiStr }).lean();

//       // 2) if not found, try find by serialNo matching the incoming imei string
//       if (!device) {
//         device = await Device.findOne({ serialNo: imeiStr }).lean();
//       }

//       // 3) if still not found and raw looks like ObjectId -> try find by _id
//       if (!device && looksLikeObjectId(imeiStr)) {
//         try {
//           device = await Device.findById(imeiStr).lean();
//         } catch (e) {
//           device = null;
//         }
//       }

//       // 4) If still not found, try to find by any known alt fields in payload (asn11 etc)
//       if (!device) {
//         const altSerial = payload?.ASN_11 || payload?.SERIALNO || payload?.serialNo || payload?.asn;
//         if (altSerial) {
//           device = await Device.findOne({ serialNo: String(altSerial).trim() }).lean();
//         }
//       }

//       // If a device exists, update it (no upsert)
//       if (device) {
//         // build safe update object
//         const setObj = Object.assign({}, updateData);
//         // ensure we don't accidentally overwrite good serialNo with null
//         if (!device.serialNo && imeiStr) {
//           // if device has no serialNo, but imeiStr looks like a serial => set both
//           setObj.serialNo = imeiStr;
//         }
//         // If device had an imei null and incoming seems to be actual imei (numeric length) set imei
//         if ((!device.imei || device.imei === null) && /^[0-9]{8,20}$/.test(imeiStr)) {
//           setObj.imei = imeiStr;
//         }

//         await Device.findByIdAndUpdate(device._id, { $set: setObj }, { new: true, runValidators: false }).lean();
//         return colorStatus;
//       }

//       // If device not found anywhere => create new device doc but be careful about unique serialNo index
//       const newDoc = {
//         imei: imeiStr,
//         serialNo: imeiStr, // fallback: set serialNo same as imei to avoid null duplicates
//         lastHeartbeat: new Date(),
//         rssi: payload.RSSI ?? null,
//         location: {
//           type: 'Point',
//           coordinates: [
//             payload.LONG ? parseFloat(payload.LONG) : 0,
//             payload.LAT ? parseFloat(payload.LAT) : 0
//           ]
//         },
//         colorStatus,
//         lastData: payload,
//         status: payload.ONLINE === 1 ? 'online' : 'offline',
//         motorStatus: (payload.LOAD === 1) ? 'on' : (payload.VD === 1 ? 'fault' : 'off')
//       };

//       // Try upsert with cautious handling of duplicate key errors (race)
//       try {
//         await Device.findOneAndUpdate(
//           { $or: [{ imei: imeiStr }, { serialNo: imeiStr }] },
//           { $set: newDoc, $setOnInsert: { createdAt: new Date() } },
//           { upsert: true, new: true, setDefaultsOnInsert: true }
//         ).lean();
//         return colorStatus;
//       } catch (err) {
//         if (err && err.code === 11000) {
//           // race / duplicate key: retry simple update on serialNo
//           const retry = await Device.findOneAndUpdate(
//             { serialNo: imeiStr },
//             { $set: updateData },
//             { new: true, runValidators: false }
//           ).lean();
//           if (retry) return colorStatus;

//           // final fallback: insert document with randomized serial fallback (avoid null conflict)
//           const altSerial = `${imeiStr}-${Date.now()}`;
//           await Device.create(Object.assign({}, newDoc, { serialNo: altSerial }));
//           return colorStatus;
//         }
//         throw err;
//       }

//     } catch (error) {
//       console.error(`Error updating device status for IMEI ${rawImei}:`, error);
//       throw error;
//     }
//   }

//   calculateColorStatus(payload) {
//     if (!payload || typeof payload !== 'object') return 'grey';
//     if (payload.FAULTCODE !== undefined && Number(payload.FAULTCODE) !== 0) return 'red';
//     if (payload.ONLINE !== 1) {
//       try {
//         let ts = payload.TIMESTAMP;
//         if (typeof ts === 'string') ts = ts.replace(' ', 'T');
//         const lastHeartbeatTime = new Date(ts);
//         if (isNaN(lastHeartbeatTime.getTime())) return 'grey';
//         const hoursSinceLastUpdate = (Date.now() - lastHeartbeatTime.getTime()) / (1000 * 60 * 60);
//         return hoursSinceLastUpdate <= 24 ? 'orange' : 'grey';
//       } catch (e) {
//         return 'grey';
//       }
//     }
//     if (Number(payload.LOAD) === 1 && payload.ONLINE === 1) return 'green';
//     if ((Number(payload.LOAD) === 0 || payload.LOAD === 0) && payload.ONLINE === 1) return 'blue';
//     return 'grey';
//   }

//   async getDeviceStatus(imei) {
//     return Device.findOne({ $or: [{ imei }, { serialNo: imei }] }).lean();
//   }

//   async getDeviceList() {
//     return Device.find({}).lean();
//   }

//   async getAllDevicesStatus(filter = null) {
//     try {
//       const query = {};
//       if (filter && (typeof filter === 'string' || typeof filter === 'number')) {
//         query.parentId = String(filter);
//       } else if (filter && typeof filter === 'object') {
//         if (filter.parentId) query.parentId = String(filter.parentId);
//         if (filter.customerId) query['currentDeviceCustomer.CustomerId'] = String(filter.customerId);
//         if (filter.userId) query['currentDeviceOwner.userId'] = String(filter.userId);
//       }
//       const devices = await Device.find(query).lean();
//       return devices;
//     } catch (err) {
//       console.error('Error in getAllDevicesStatus service:', err);
//       throw err;
//     }
//   }
// }





// services/deviceStatus.service.js
import Device from '../models/Device.js';

export default class DeviceStatusService {
  constructor() {
    this.deviceStatusMap = new Map();
  }

  async updateDeviceStatus(imei, payload) {
    try {
      const colorStatus = this.calculateColorStatus(payload);

      const updateData = {
        lastHeartbeat: new Date(),
        rssi: payload.RSSI,
        location: {
          type: 'Point',
          coordinates: [
            payload.LONG ? parseFloat(payload.LONG) : 0,
            payload.LAT ? parseFloat(payload.LAT) : 0
          ]
        },
        colorStatus,
        lastData: payload
      };
      if (Number(payload.ONLINE) === 1) {
        updateData.status = 'online';
      } else {
        updateData.status = 'offline';
      }

      // const isOnline = Number(payload.ONLINE) === 1;

      // updateData.status = isOnline ? 'online' : 'offline';


      if (payload.LOAD === 1) updateData.motorStatus = 'on';
      else if (payload.VD === 1) updateData.motorStatus = 'fault';
      else updateData.motorStatus = 'off';

      await Device.findOneAndUpdate(
        { imei },
        { $set: updateData, $setOnInsert: { imei } },
        { upsert: true, new: true }
      );

      return colorStatus;
    } catch (error) {
      console.error(`Error updating device status for IMEI ${imei}:`, error);
      throw error;
    }
  }


  //   calculateColorStatus(payload) {
  //     if (!payload || typeof payload !== 'object') return 'grey';

  //     const isOnline = Number(payload.ONLINE) === 1;
  //     const load = Number(payload.LOAD);
  //     const faultCode = Number(payload.FAULTCODE || 0);

  //     if (faultCode !== 0) return 'red';

  //     if (!isOnline) {
  //         const timestamp = payload.TIMESTAMP
  //             ? new Date(payload.TIMESTAMP)
  //             : null;

  //         if (timestamp && !isNaN(timestamp.getTime())) {
  //             const age = Date.now() - timestamp.getTime();
  //             return age <= 24 * 60 * 60 * 1000 ? 'orange' : 'grey';
  //         }

  //         return 'grey';
  //     }

  //     if (load === 1) return 'green';
  //     if (load === 0) return 'blue';

  //     return 'grey';
  // }


  calculateColorStatus(payload) {
    if (!payload || typeof payload !== 'object') return 'grey';

    if (payload.FAULTCODE !== undefined && Number(payload.FAULTCODE) !== 0) return 'red';

    if (payload.ONLINE !== 1) {
      try {
        let ts = payload.TIMESTAMP;
        if (typeof ts === 'string') ts = ts.replace(' ', 'T');
        const lastHeartbeatTime = new Date(ts);
        if (isNaN(lastHeartbeatTime.getTime())) return 'grey';
        const hoursSinceLastUpdate = (Date.now() - lastHeartbeatTime.getTime()) / (1000 * 60 * 60);
        return hoursSinceLastUpdate <= 24 ? 'orange' : 'grey';
      } catch (e) {
        return 'grey';
      }
    }

    if (Number(payload.LOAD) === 1 && payload.ONLINE === 1) return 'green';
    if ((Number(payload.LOAD) === 0 || payload.LOAD === 0) && payload.ONLINE === 1) return 'blue';

    return 'grey';
  }



  async getDeviceStatus(imei) {
    return Device.findOne({ imei }).lean();
  }


  async getDeviceList() {
    return Device.find({}).lean();
  }

  /**
   * getAllDevicesStatus(filter)
   * Accepts:
   *  - null => return all devices (admin)
   *  - string => legacy: treat as parentId
   *  - object => { parentId?, customerId?, userId? }
   */
  async getAllDevicesStatus(filter = null) {
    try {
      let query = {};

      if (!filter) {
        query = {}; // itAdmin / superadmin → all devices
      }
      else if (typeof filter === "object") {
        if (filter.ownerId) {
          query["currentDeviceOwner.ownerId"] = String(filter.ownerId);
        }
        if (filter.customerId) {
          query["currentDeviceCustomer.CustomerId"] = String(filter.customerId);
        }
        if (filter.parentId) {
          query.parentId = String(filter.parentId);
        }
      }

      // console.log(" FINAL DEVICE QUERY =>", query);

      return await Device.find(query).lean();
    } catch (err) {
      console.error("❌ getAllDevicesStatus SERVICE ERROR:", err);
      throw err;
    }
  }

}
