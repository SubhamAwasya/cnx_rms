
// import FaultyDeviceData from '../models/FaultyDeviceData.js';

// const FAULT_MAP = {
//   1: 'DC Bus Over Voltage',
//   2: 'DC Bus Under Voltage',
//   4: 'VFD Over Temperature',
//   8: 'Output Over Voltage',
//   16: 'Output Overload',
//   32: 'Output Short Circuit',
//   64: 'Load Dry Run',
//   128: 'Input Unbalance',
//   256: 'Output Open',
//   512: 'High Inrush Current',
//   1024: 'Low Power',
// };

// const getFaultDescription = (code) =>
//   FAULT_MAP[Number(code)] || 'Unknown Fault';

// const getSeverity = (code) =>
//   [1, 2, 4, 8, 16, 32].includes(Number(code))
//     ? 'CRITICAL'
//     : 'WARNING';

// export const getFaultHistoryForMobile = async (req, res) => {
//   try {
//     const { imei } = req.params;
//     const { page = 1, limit = 10, search, fromDate, toDate } = req.query;

//     if (!imei) {
//       return res.status(400).json({ ok: false, message: 'IMEI required' });
//     }

//     const query = { imei };

//     /* ===== DATE FILTER (REAL DEVICE TIME) ===== */
//     if (fromDate || toDate) {
//       query.timestamp = {};
//       if (fromDate) query.timestamp.$gte = new Date(fromDate);
//       if (toDate) {
//         const end = new Date(toDate);
//         end.setDate(end.getDate() + 1);
//         query.timestamp.$lte = end;
//       }
//     }

//     /* ===== SEARCH (FAULT CODE ONLY) ===== */
//     if (search !== undefined && search !== '') {
//       const code = Number(search);
//       if (!Number.isNaN(code)) {
//         query.FAULTCODE = code;
//       }
//     }

//     const skip = (Number(page) - 1) * Number(limit);

//     const data = await FaultyDeviceData.find(query)
//       .sort({ timestamp: -1 })
//       .skip(skip)
//       .limit(Number(limit))
//       .lean();

//     const total = await FaultyDeviceData.countDocuments(query);

//     return res.json({
//       ok: true,
//       page: Number(page),
//       limit: Number(limit),
//       total,
//       data: data.map(f => ({
//         imei: f.imei,
//         faultCode: f.FAULTCODE,
//         message: getFaultDescription(f.FAULTCODE),
//         severity: getSeverity(f.FAULTCODE),
//         timestamp: f.timestamp,
//       })),
//     });

//   } catch (err) {
//     console.error('❌ Mobile Fault API Error:', err);
//     return res.status(500).json({ ok: false, message: 'Server error' });
//   }
// };


import jwt from "jsonwebtoken";
import FaultyDeviceData from "../models/FaultyDeviceData.js";

const FAULT_MAP = {
  1: "DC Bus Over Voltage",
  2: "DC Bus Under Voltage",
  4: "VFD Over Temperature",
  8: "Output Over Voltage",
  16: "Output Overload",
  32: "Output Short Circuit",
  64: "Load Dry Run",
  128: "Input Unbalance",
  256: "Output Open",
  512: "High Inrush Current",
  1024: "Low Power",
};

const getFaultDescription = (code) =>
  FAULT_MAP[Number(code)] || "Unknown Fault";

const getSeverity = (code) =>
  [1, 2, 4, 8, 16, 32].includes(Number(code))
    ? "CRITICAL"
    : "WARNING";

export const getFaultHistoryForMobile = async (req, res) => {
  try {
    /* ================= AUTH ================= */
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authorization token required" });
    }

    const token = authHeader.replace("Bearer ", "");
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    const role = String(decoded.role || "").toLowerCase();
    const tokenImei = decoded.imei || null;

    /* ================= IMEI VALIDATION ================= */
    const { imei } = req.params;

    if (!imei) {
      return res.status(400).json({
        ok: false,
        message: "IMEI required",
      });
    }

    // 🔒 END USER → only own IMEI allowed
    if (role === "enduser") {
      if (!tokenImei || String(tokenImei) !== String(imei)) {
        return res.status(403).json({
          ok: false,
          message: "Not authorised for this IMEI",
        });
      }
    }

    /* ================= QUERY PARAMS ================= */
    const { page = 1, limit = 10, search, fromDate, toDate } = req.query;

    const query = { imei };

    /* ===== DATE FILTER (REAL DEVICE TIME) ===== */
    if (fromDate || toDate) {
      query.timestamp = {};
      if (fromDate) query.timestamp.$gte = new Date(fromDate);
      if (toDate) {
        const end = new Date(toDate);
        end.setDate(end.getDate() + 1);
        query.timestamp.$lte = end;
      }
    }

    /* ===== SEARCH (FAULT CODE ONLY) ===== */
    if (search !== undefined && search !== "") {
      const code = Number(search);
      if (!Number.isNaN(code)) {
        query.FAULTCODE = code;
      }
    }

    const skip = (Number(page) - 1) * Number(limit);

    /* ================= FETCH ================= */
    const data = await FaultyDeviceData.find(query)
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean();

    const total = await FaultyDeviceData.countDocuments(query);

    return res.json({
      ok: true,
      page: Number(page),
      limit: Number(limit),
      total,
      data: data.map((f) => ({
        imei: f.imei,
        faultCode: f.FAULTCODE,
        message: getFaultDescription(f.FAULTCODE),
        severity: getSeverity(f.FAULTCODE),
        timestamp: f.timestamp,
      })),
    });
  } catch (err) {
    console.error("❌ Mobile Fault History Error:", err);
    return res.status(500).json({
      ok: false,
      message: "Server error",
    });
  }
};
