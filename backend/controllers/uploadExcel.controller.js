// import XLSX from "xlsx";
// import path from "path";
// import { addExcel } from "../services/excelStore.js";

// export const uploadExcel = (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({ message: "File missing" });
//     }

//     // EXCEL KEY FROM FILE NAME
//     // EXCEL_1.xlsx → EXCEL_1
//     const excelKey = path.parse(req.file.originalname).name;

//     const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
//     const sheet = workbook.Sheets[workbook.SheetNames[0]];
//     // const rows = XLSX.utils.sheet_to_json(sheet);

//     const rows = XLSX.utils.sheet_to_json(sheet, {
//       defval: ""   
//     });
//     addExcel(excelKey, rows);

//     res.json({
//       success: true,
//       excelKey,
//       rowsLoaded: rows.length
//     });

//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Excel upload failed" });
//   }
// };

import XLSX from "xlsx";
import path from "path";
import { addExcel,getExcelHitCounts } from "../services/excelStore.js";


export const getExcelStats = (req, res) => {

  const stats = getExcelHitCounts();

  res.json({
    success: true,
    data: stats
  });
};

export const uploadExcel = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "File missing" });
    }

    // EXCEL KEY FROM FILE NAME
    // EXCEL_1.xlsx → EXCEL_1
    const excelKey = path.parse(req.file.originalname).name;

    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];

    // READ + CLEAN DATA
    const rows = XLSX.utils.sheet_to_json(sheet, {
      defval: "",
      raw: false
    }).map(row => {
      // REMOVE __EMPTY columns
      Object.keys(row).forEach(key => {
        if (key.startsWith("__EMPTY")) {
          delete row[key];
        }
      });
      return row;
    });

    addExcel(excelKey, rows);

    res.json({
      success: true,
      excelKey,
      rowsLoaded: rows.length
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Excel upload failed" });
  }
};












// const validHeaders = [
//   "VD","TIMESTAMP","MAXINDEX","INDEX","LOAD","STINTERVAL",
//   "MSGID","DATE","IMEI","ASN_11","POTP","COTP","PRUNST1",
//   "POPFREQ1","POPI1","POPV1","POPKW1","PDC1V1","PDC1I1",
//   "PREFFREQ1","PDCVOC1","PDKWH1","PTOTKWH1","POPFLW1",
//   "POPDWD1","POPTOTWD1","PMAXFREQ1","PFREQLSP1","PFREQHSP1",
//   "PCNTRMODE1","PMAXDCV1","PMAXDCI1","PMAXKW1","PMAXFLW1",
//   "PDHR1","PTOTHR1"
// ];

// const rawRows = XLSX.utils.sheet_to_json(sheet, {
//   defval: "",
//   raw: false
// });

// const rows = rawRows.map(row => {
//   const cleanRow = {};

//   validHeaders.forEach(header => {
//     cleanRow[header] = row[header] ?? "";
//   });

//   return cleanRow;
// });