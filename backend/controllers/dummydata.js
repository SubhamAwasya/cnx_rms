import Tps from "../models/TpsData.js";
import { excelImeiMap } from "../services/excelMapping.js";
import { getNextRowByExcelKey } from "../services/excelStore.js";

export const getDummyDataByImei = async (req, res) => {
  try {
    console.log("getDummyDataByImei route hit");

    const deviceImei = String(req.body.IMEI_No);
    console.log("Request IMEI:", deviceImei);

    if (!deviceImei) {
      console.log("IMEI missing in request body");
      return res.status(400).json({ message: "IMEI required" });
    }

    /* ---------- FIND EXCEL FOR DEVICE IMEI ---------- */
    const excelKey = Object.keys(excelImeiMap)
      .find(key => excelImeiMap[key] === deviceImei);

    console.log("Mapped Excel Key:", excelKey);

    if (!excelKey) {
      console.log("No Excel mapped for this IMEI");
      return res.status(404).json({
        message: "No Excel mapped for this IMEI"
      });
    }

    /* ---------- GET NEXT EXCEL ROW ---------- */
    const excelRowRaw = getNextRowByExcelKey(excelKey);
    // console.log("Raw Excel Row:", excelRowRaw);

    if (!excelRowRaw) {
      console.log("All rows consumed for Excel:", excelKey);
      return res.status(404).json({
        message: "All rows consumed for this Excel"
      });
    }

    /* ---------- STRING NORMALIZATION ---------- */
    const excelRow = {
      ...excelRowRaw,
      IMEI: String(excelRowRaw.IMEI),
      DATE: String(excelRowRaw.DATE)
    };

    const excelImei = String(excelRow.IMEI);
    console.log("Excel IMEI:", excelImei);

    /* ---------- TPS DATA (EXCEL IMEI BASED) ---------- */
    const tpsDoc = await Tps.findOne({ imei1: excelImei }).lean();
    // console.log("TPS Document:", tpsDoc);

    const tps = tpsDoc ? {
      clientId: tpsDoc.clientID1,
      username: tpsDoc.username1,
      password: tpsDoc.password1,
      ip: tpsDoc.host1,
      port: tpsDoc.port1
    } : { clientId: "NULL" };

    // console.log("Final TPS Object:", tps);

    /* ---------- FINAL RESPONSE ---------- */
    const response = {
      imei: excelImei,
      tps,
      data: excelRow
    };

    console.log("Response Sent:", response);

    res.json(response);

  } catch (err) {
    console.error("Error in getDummyDataByImei:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ================================== Full JSON =======================
// ================================== Full JSON =======================
// ================================== Full JSON =======================
// ================================== Full JSON =======================

// import Tps from "../models/TpsData.js";
// import { excelImeiMap } from "../services/excelMapping.js";
// import { getNextImeiGroup } from "../services/excelStore.js";
// export const getDummyDataByImei = async (req, res) => {
//   try {
//     console.log("getDummyDataByImei route hit");

//     const deviceImei = String(req.body.IMEI_No);
//     console.log("Request IMEI:", deviceImei);

//     if (!deviceImei) {
//       console.log("IMEI missing in request body");
//       return res.status(400).json({ message: "IMEI required" });
//     }

//     /* ---------- FIND EXCEL FOR DEVICE IMEI ---------- */
//     const excelKey = Object.keys(excelImeiMap)
//       .find(key => excelImeiMap[key] === deviceImei);

//     console.log("Mapped Excel Key:", excelKey);

//     if (!excelKey) {
//       console.log("No Excel mapped for this IMEI");
//       return res.status(404).json({
//         message: "No Excel mapped for this IMEI"
//       });
//     }

//     /* ---------- GET NEXT EXCEL ROW ---------- */
//     const excelRowsRaw = getNextImeiGroup(excelKey);

//     if (!excelRowsRaw.length) {
//       return res.status(404).json({
//         message: "All IMEI groups consumed"
//       });
//     }
//     /* ---------- STRING NORMALIZATION ---------- */
//     const excelRows = excelRowsRaw.map(row => ({
//       ...row,
//       IMEI: String(row.IMEI),
//       DATE: String(row.DATE)
//     }));

//     const excelImei = String(excelRows[0].IMEI);
//     console.log("Excel IMEI:", excelImei);

//     /* ---------- TPS DATA (EXCEL IMEI BASED) ---------- */
//     const tpsDoc = await Tps.findOne({ imei1: excelImei }).lean();
//     // console.log("TPS Document:", tpsDoc);

//     const tps = tpsDoc ? {
//       clientId: tpsDoc.clientID1,
//       username: tpsDoc.username1,
//       password: tpsDoc.password1,
//       ip: tpsDoc.host1,
//       port: tpsDoc.port1
//     } : { clientId: "NULL" };


//     /* ---------- FINAL RESPONSE ---------- */
//     const response = {
//       imei: excelImei,
//       tps
//     };

//     excelRows.forEach((row, index) => {
//       if (index === 0) {
//         response["data"] = row;
//       } else {
//         response[`data${index}`] = row;
//       }
//     });

//     console.log("Response Sent:", response);

//     res.json(response);

//   } catch (err) {
//     console.error("Error in getDummyDataByImei:", err);
//     res.status(500).json({ message: "Internal server error" });
//   }
// };
