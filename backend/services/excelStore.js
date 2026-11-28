//execlStore.js
// const excelStore = {};
// // {
// //   EXCEL_1: { rows: [...], pointer: 0 },
// //   EXCEL_2: { rows: [...], pointer: 0 }
// // }

// export const addExcel = (excelKey, rows) => {
//   excelStore[excelKey] = {
//     rows,
//     pointer: 0
//   };
// };

// export const getNextRowByExcelKey = (excelKey) => {
//   const excel = excelStore[excelKey];
//   if (!excel) return null;

//   if (excel.pointer >= excel.rows.length) {
//     return null; 
//   }

//   const row = excel.rows[excel.pointer];
//   excel.pointer += 1;
//   return row;
// };


const excelStore = {};
// {
//   EXCEL_1: {
//      rows: [...],
//      pointer: 0,
//      hitCount: 0
//   }
// }

export const addExcel = (excelKey, rows) => {
  excelStore[excelKey] = {
    rows,
    pointer: 0,
    hitCount: 0
  };
};

export const getNextRowByExcelKey = (excelKey) => {
  const excel = excelStore[excelKey];
  if (!excel) return null;
  // COMPLETED
  if (excel.pointer >= excel.rows.length) {
    return null;
  }
  const row = excel.rows[excel.pointer];
  // NEXT POINTER
  excel.pointer += 1;
  // HIT COUNT INCREMENT
  excel.hitCount += 1;
  return row;
};

/* ================= HIT COUNT API ================= */

export const getExcelHitCounts = () => {
  const out = {};
  for (const key in excelStore) {
    const totalRows = excelStore[key].rows.length;
    const pointer = excelStore[key].pointer;
    const remainingRows = totalRows - pointer;
    out[key] = {
      hitCount: excelStore[key].hitCount,
      pointer,
      totalRows,
      remainingRows,
      status:
        pointer >= totalRows
          ? "COMPLETED"
          : "RUNNING"
    };
  }
  return out;
};

// ================================== Full JSON =======================

// ================================== Full JSON =======================
// ================================== Full JSON =======================
// ================================== Full JSON =======================

// const excelStore = {};
// export const addExcel = (excelKey, rows) => {
//   excelStore[excelKey] = {
//     rows,
//     pointer: 0
//   };
// };
// export const getNextImeiGroup = (excelKey) => {
//   const excel = excelStore[excelKey];
//   if (!excel) return [];
//   const rows = excel.rows;
//   let pointer = excel.pointer;
//   if (pointer >= rows.length) return [];
//   const firstImei = String(rows[pointer].IMEI);
//   const group = [];
//   while (
//     pointer < rows.length &&
//     String(rows[pointer].IMEI) === firstImei
//   ) {
//     group.push(rows[pointer]);
//     pointer++;
//   }
//   excel.pointer = pointer;
//   return group;
// };