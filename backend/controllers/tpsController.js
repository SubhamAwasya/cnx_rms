// backend/controllers/tpsController.js
import Tps from '../models/TpsData.js';
import Device from '../models/Device.js';
import XLSX from "xlsx";
import fs from "fs";
import jwt from "jsonwebtoken";

export const createTps = async (req, res) => {
  try {
    const payload = req.body;
    // Optional: validate fields here
    const doc = new Tps(payload);
    await doc.save();
    return res.status(201).json({ success: true, data: doc });
  } catch (err) {
    console.error('createTps error', err);
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: 'IMEI already exists' });
    }
    return res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
};


// export const getAllTps = async (req, res) => {
//   try {

//     const tpsList = await Tps.find().sort({ createdAt: -1 }).lean();

//     const devices = await Device.find().lean();

//     console.log("DEVICE COUNT =", devices.length);
//     console.log("FIRST DEVICE =", devices[0]);
//     console.log("FIRST TPS =", tpsList[0]);

//     const deviceMap = {};

//     devices.forEach((d) => {
//       console.log(d.imei, d.ServerIndex);
//       deviceMap[d.imei] = d.ServerIndex;
//     });

//     const finalData = tpsList.map((item) => ({
//       ...item,
//       ServerIndex: deviceMap[item.imei1] ?? null,
//     }));

//     console.log("FIRST RESULT =", finalData[0]);

//     return res.json({
//       success: true,
//       data: finalData,
//     });

//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({
//       success: false,
//       message: err.message,
//     });
//   }
// };

export const getAllTps = async (req, res) => {
  try {
    /* ================= AUTH ================= */

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authorization token required",
      });
    }

    const token = authHeader.replace("Bearer ", "");

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    const role = String(decoded.role || "").toLowerCase();

    const adminId = decoded.adminId || null;

    const customerId =
      decoded.customerId ||
      decoded.customerID ||
      decoded.custId ||
      null;

    const endUserImei = decoded.imei || null;

    /* ================= ROLE BASED IMEI LIST ================= */

    let imeiList = null;

    // IT ADMIN → ALL DEVICES
    if (role === "itadmin") {
      imeiList = null;
    }

    // END USER → ONLY TOKEN IMEI
    else if (role === "enduser") {
      if (!endUserImei) {
        return res.status(400).json({
          success: false,
          message: "IMEI missing in token",
        });
      }

      imeiList = [String(endUserImei).trim()];
    }

    // ADMIN / CUSTOMER USER
    else {
      const deviceQuery = {};

      if (role === "admin") {
        if (!adminId) {
          return res.status(400).json({
            success: false,
            message: "Admin ID missing in token",
          });
        }

        deviceQuery["currentDeviceOwner.ownerId"] = adminId;
      }

      if (role === "customeruser") {
        if (!customerId) {
          return res.status(400).json({
            success: false,
            message: "Customer ID missing in token",
          });
        }

        deviceQuery["currentDeviceCustomer.CustomerId"] = customerId;
      }

      const assignedDevices = await Device.find(deviceQuery)
        .select("imei")
        .lean();

      imeiList = assignedDevices
        .map((d) => String(d.imei || "").trim())
        .filter(Boolean);

      // No devices assigned
      if (imeiList.length === 0) {
        return res.json({
          success: true,
          data: [],
          totalItems: 0,
        });
      }
    }

    /* ================= TPS FILTER ================= */

    const tpsQuery = {};

    // IT ADMIN → no IMEI restriction
    if (Array.isArray(imeiList)) {
      tpsQuery.imei1 = {
        $in: imeiList,
      };
    }

    /* ================= GET TPS ================= */

    const tpsList = await Tps.find(tpsQuery)
      .sort({ createdAt: -1 })
      .lean();

    /* ================= DEVICE SERVER INDEX ================= */

    const devices = await Device.find(
      Array.isArray(imeiList)
        ? { imei: { $in: imeiList } }
        : {}
    )
      .select("imei ServerIndex")
      .lean();

    const deviceMap = {};

    devices.forEach((d) => {
      deviceMap[String(d.imei).trim()] = d.ServerIndex;
    });

    /* ================= FINAL DATA ================= */

    const finalData = tpsList.map((item) => ({
      ...item,
      ServerIndex:
        deviceMap[String(item.imei1).trim()] ?? null,
    }));

    return res.json({
      success: true,
      data: finalData,
      totalItems: finalData.length,
    });

  } catch (err) {
    console.error("getAllTps error", err);

    return res.status(500).json({
      success: false,
      message: err.message || "Server error",
    });
  }
};


export const getTps = async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await Tps.findById(id).lean();
    if (!doc) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, data: doc });
  } catch (err) {
    console.error('getTps error', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const updateTps = async (req, res) => {
  try {
    const { id } = req.params;
    const update = req.body;
    const doc = await Tps.findByIdAndUpdate(id, update, { new: true }).lean();
    if (!doc) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, data: doc });
  } catch (err) {
    console.error('updateTps error', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteTps = async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await Tps.findByIdAndDelete(id).lean();
    if (!doc) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    console.error('deleteTps error', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};



export const deleteTpsByImei = async (req, res) => {
  try {
    const { imei } = req.params;

    if (!imei) {
      return res.status(400).json({
        success: false,
        message: "IMEI is required",
      });
    }

    const deleted = await Tps.findOneAndDelete({ imei1: imei });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "TPS record not found with this IMEI",
      });
    }

    return res.status(200).json({
      success: true,
      message: "TPS record deleted successfully",
      data: deleted,
    });

  } catch (error) {
    console.error("Delete TPS Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while deleting TPS",
    });
  }
};

export const bulkImportTps = async (req, res) => {
  try {
    const rows = req.body;

    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No data provided",
      });
    }

    const validData = [];
    const errors = [];

    const imeiSet = new Set();
    const serialSet = new Set();

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNum = i + 2;

      const {
        imei1,
        serialno1,
        host1,
        port1,
        clientID1,
        username1,
        password1,
      } = row;

      // Required validation
      if (!imei1 || !serialno1 || !host1 || !port1 || !clientID1) {
        errors.push(`Row ${rowNum}: Required fields missing`);
        continue;
      }

      // File duplicate check
      if (imeiSet.has(imei1)) {
        errors.push(`Row ${rowNum}: Duplicate IMEI in file`);
        continue;
      }

      if (serialSet.has(serialno1)) {
        errors.push(`Row ${rowNum}: Duplicate Serial in file`);
        continue;
      }

      imeiSet.add(imei1);
      serialSet.add(serialno1);

      validData.push({
        imei1: String(imei1).trim(),
        serialno1: String(serialno1).trim(),
        host1: String(host1).trim(),
        port1: Number(port1),
        clientID1: String(clientID1).trim(),
        username1: username1 ? String(username1).trim() : "",
        password1: password1 ? String(password1).trim() : "",
      });
    }

    // DB duplicate check
    const existing = await Tps.find({
      $or: [
        { imei1: { $in: validData.map(d => d.imei1) } },
        { serialno1: { $in: validData.map(d => d.serialno1) } },
      ],
    });

    const existingImei = new Set(existing.map(e => e.imei1));
    const existingSerial = new Set(existing.map(e => e.serialno1));

    const finalData = [];

    validData.forEach((row) => {
      if (existingImei.has(row.imei1)) {
        errors.push(`IMEI already exists: ${row.imei1}`);
      } else if (existingSerial.has(row.serialno1)) {
        errors.push(`Serial already exists: ${row.serialno1}`);
      } else {
        finalData.push(row);
      }
    });

    if (finalData.length > 0) {
      await Tps.insertMany(finalData);
    }

    return res.status(200).json({
      success: true,
      totalRows: rows.length,
      successCount: finalData.length,
      errorCount: errors.length,
      errors,
    });

  } catch (error) {
    console.error("Bulk TPS import error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error during bulk import",
    });
  }
};






// ================= DOWNLOAD TEMPLATE =================
export const downloadTpsTemplate = (req, res) => {
  const templateData = [
    {
      IMEI: "123456789012345",
      SerialNo: "SER001",
      Host: "broker.hivemq.com",
      Port: 1883,
      ClientID: "device001",
      Username: "user1",
      Password: "pass1",
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(templateData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "TPS Template");

  const filePath = "tps_import_template.xlsx";
  XLSX.writeFile(workbook, filePath);

  res.download(filePath, () => {
    fs.unlinkSync(filePath);
  });
};



// export const getTpsClientDetails = async (req, res) => {
//   try {
//     const { IMEI_No, Serial_No } = req.body;

//     if (!Serial_No && !IMEI_No) {
//       return res.status(400).json({
//         success: false,
//         message: 'Serial_No or IMEI_No required'
//       });
//     }

//     // 1️ Find device
//     let device = null;

//     if (IMEI_No) {
//       device = await Device.findOne({ imei: IMEI_No });
//     }

//     if (!device && Serial_No) {
//       device = await Device.findOne({ serialNo: Serial_No });
//     }

//     if (!device) {
//       return res.status(404).json({
//         success: false,
//         message: 'Device not found'
//       });
//     }

//     // 2 Find TPS mapping
//     const tps = await Tps.findOne({
//       $or: [
//         { imei1: device.imei },
//         { serialno1: device.serialNo }
//       ]
//     }).lean();

//     if (!tps) {
//       return res.status(200).json({
//         success: false,
//         message: 'TPS not configured for this device'
//       });
//     }

//     // 3️ Return TPS MQTT credentials
//     return res.status(200).json({
//       clientId: tps.clientID1,
//       ip: tps.host1,
//       port: tps.port1,
//       username: tps.username1,
//       password: tps.password1
//     });

//   } catch (err) {
//     console.error('getTpsClientDetails error:', err);
//     return res.status(500).json({
//       success: false,
//       message: 'Internal server error'
//     });
//   }
// };



