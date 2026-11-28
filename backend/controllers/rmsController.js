// import XLSX from "xlsx";
// import RmsDevice from "../models/RmsDevice.js";
// import { stateMapping } from "../utils/stateMapping.js";
// import { syncMaharashtraRMS } from "../services/maharashtraRmsService.js";

// export const uploadRmsExcel = async (req, res) => {
//   try {
//     const file = req.file;

//     if (!file) {
//       return res.status(400).json({ message: "Excel file required" });
//     }

//     const workbook = XLSX.readFile(file.path);
//     const sheet = workbook.Sheets[workbook.SheetNames[0]];
//     const data = XLSX.utils.sheet_to_json(sheet);

//     const records = [];

//     for (const row of data) {
//       const imei = row.IMEI;
//       const serialNo = row.SerialNo;
//       const state = row.State;

//       const mapping = stateMapping[state];
//       if (!mapping) continue;

//       records.push({
//         imei,
//         serialNo,
//         state,
//         nodalAgency: mapping.nodalAgency,
//         url: mapping.url,
//         hostUrl: mapping.hostUrl,
//         partyName: mapping.partyName,
//       });
//     }

//     // Insert into DB
//     const inserted = await RmsDevice.insertMany(records, { ordered: false });

//     console.log(`Inserted ${inserted.length} RMS devices`);

//     // Immediately call RMS API after upload
//     try {
//       console.log("Calling RMS API after Excel upload...");
//       await syncMaharashtraRMS();
//       console.log("RMS API sync completed");
//     } catch (err) {
//       console.error("RMS sync failed after upload", err);
//     }

//     res.json({
//       message: "Excel uploaded and RMS sync triggered",
//       count: inserted.length,
//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Upload failed" });
//   }
// };


import XLSX from "xlsx";
import RmsDevice from "../models/RmsDevice.js";
import { stateMapping } from "../utils/stateMapping.js";
import { syncMaharashtraRMS } from "../services/maharashtraRmsService.js";

export const uploadRmsExcel = async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "Excel file required" });
    }

    const workbook = XLSX.readFile(file.path);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(sheet);

    const newRecords = [];

    // Step 1: DB se existing IMEI & SerialNo 
    const existingDevices = await RmsDevice.find({}, { imei: 1, serialNo: 1 });

    const existingIMEI = new Set(existingDevices.map(d => d.imei));
    const existingSerial = new Set(existingDevices.map(d => d.serialNo));

    for (const row of data) {
      const imei = row.IMEI;
      const serialNo = row.SerialNo;
      const state = row.State;

      const mapping = stateMapping[state];
      if (!mapping) continue;

      // Step 2: Skip duplicates
      if (existingIMEI.has(imei) || existingSerial.has(serialNo)) {
        console.log(`Skipped duplicate: ${imei}`);
        continue;
      }

      newRecords.push({
        imei,
        serialNo,
        state,
        nodalAgency: mapping.nodalAgency,
        url: mapping.url,
        hostUrl: mapping.hostUrl,
        partyName: mapping.partyName,
      });
    }

    // Step 3: Insert only new records
    let inserted = [];
    if (newRecords.length > 0) {
      inserted = await RmsDevice.insertMany(newRecords);
    }

    console.log(`Inserted ${inserted.length} new devices`);

    // Step 4: RMS API call only if new data added
    if (inserted.length > 0) {
      try {
        console.log("Calling RMS API after Excel upload...");
        await syncMaharashtraRMS();
        console.log("RMS API sync completed");
      } catch (err) {
        console.error("RMS sync failed after upload", err);
      }
    }

    res.json({
      message: "Upload completed",
      inserted: inserted.length,
      skipped: data.length - inserted.length
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Upload failed" });
  }
};