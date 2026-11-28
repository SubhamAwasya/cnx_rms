// manually mapping set excelMapping.js

export const excelImeiMap = {
  EXCEL_1: "864524072183373",
  EXCEL_2: "864524072323862",
  EXCEL_3: "864524072228723",
  EXCEL_4: "865510083990814",
  EXCEL_5: "865510084019761",
  EXCEL_6: "865510084019001",
};

// devices
// {
//   imei: {
//     $in: [
//       "864524072183969",
//       "123456789012345",
//       "987654321098765"
//     ]
//   }
// }


// mqtt
// {
//   devices: {
//     $elemMatch: {
//       $or: [
//         { deviceId: { $exists: false } },
//         { deviceId: null },
//         { deviceId: "" }
//       ]
//     }
//   }
// }


// { "serialNo": /^F022/ }

// { "$set": { "deviceType": "YourNewDeviceType" } }