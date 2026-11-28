// import bcrypt from "bcryptjs";
// import jwt from "jsonwebtoken";
// import XLSX from "xlsx";
// import EndUser from "../models/EndUser.js";


// const JWT_SECRET = process.env.JWT_SECRET;
// const DEFAULT_PASSWORD = "123456";

// /**
//  * Generate EndUserID like:
//  * CGUID0000001
//  * SILVERUID0000001
//  */
// const generateEndUserId = async (prefix) => {
//   const regex = new RegExp(`^${prefix}UID(\\d+)$`);

//   const lastUser = await EndUser.findOne({
//     endUserId: { $regex: regex },
//   }).sort({ endUserId: -1 });

//   let nextNumber = 1;

//   if (lastUser) {
//     const match = lastUser.endUserId.match(regex);
//     if (match) {
//       nextNumber = parseInt(match[1]) + 1;
//     }
//   }

//   return `${prefix}UID${String(nextNumber).padStart(7, "0")}`;
// };



// /* existing generateEndUserId function same rahega */

// export const createEndUser = async (req, res) => {
//   try {
//     const authHeader = req.headers.authorization;
//     if (!authHeader) {
//       return res.status(401).json({ message: "Token missing" });
//     }

//     const token = authHeader.split(" ")[1];
//     const decoded = jwt.verify(token, JWT_SECRET);

// let prefix = "";

// // ✅ CUSTOMER USER
// if (decoded.role === "customerUser") {
//   if (decoded.customerName) {
//     // direct CG
//     prefix = decoded.customerName.trim().toUpperCase();
//   } else if (decoded.customerId) {
//     // SILVERCTID0001 → SILVER
//     prefix = decoded.customerId.replace(/\d+/g, "").replace("CTID", "");
//   } else {
//     return res.status(400).json({
//       message: "No customer identifier found in token",
//     });
//   }
// }

// // ✅ ADMIN
// else if (decoded.role === "admin") {
//   if (!decoded.adminId) {
//     return res.status(400).json({
//       message: "adminId missing in token",
//     });
//   }

//   // SILVERADM001 → SILVER
//   prefix = decoded.adminId.replace(/\d+/g, "").replace("ADM", "");
// }

// // ❌ INVALID ROLE
// else {
//   return res.status(403).json({ message: "Invalid role" });
// }

// // 🛡️ FINAL SAFETY
// prefix = prefix.trim().toUpperCase();

// if (!prefix) {
//   return res.status(400).json({
//     message: "Failed to generate EndUserId prefix",
//   });
// }


//     // 🔐 default password hash
//     const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

//     const endUserId = await generateEndUserId(prefix);

//     const endUser = new EndUser({
//       name: req.body.name,
//       imei: req.body.imei,
//       password: hashedPassword, // 🔒 stored hashed
//       mobileNumber: req.body.mobileNumber,
//       endUserId,
//     });

//     await endUser.save();

//     res.status(201).json({
//       message: "EndUser registered successfully",
//       endUser: {
//         _id: endUser._id,
//         name: endUser.name,
//         imei: endUser.imei,
//         endUserId: endUser.endUserId,
//         mobileNumber: endUser.mobileNumber,
//         password: "#", // 👈 frontend ko masked password
//         createdAt: endUser.createdAt,
//       },
//       defaultPassword: "123456", // ❗ optional (agar dikhana ho)
//     });
//   } catch (error) {
//     console.error(error);

//     if (error.code === 11000) {
//       return res.status(409).json({
//         message: "IMEI or EndUserId already exists",
//       });
//     }

//     res.status(500).json({ message: "Server error" });
//   }
// };


// /* ========= BULK REGISTER ========= */
// export const bulkRegisterEndUsers = async (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({ message: "Excel file required" });
//     }

//     /* ===== DECODE TOKEN ===== */
//     const token = req.headers.authorization?.split(" ")[1];
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);

//     let prefix = "";

//     if (decoded.role === "admin") {
//       prefix = decoded.adminId.replace(/\d+/g, "").replace("ADM", "");
//     } else if (decoded.role === "customerUser") {
//       prefix = decoded.customerName;
//     } else {
//       return res.status(403).json({ message: "Unauthorized role" });
//     }

//     /* ===== READ EXCEL ===== */
//     const workbook = XLSX.read(req.file.buffer);
//     const sheet = workbook.Sheets[workbook.SheetNames[0]];
//     const rows = XLSX.utils.sheet_to_json(sheet);

//     if (!rows.length) {
//       return res.status(400).json({ message: "Excel file is empty" });
//     }

//     const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

//     let success = 0;
//     let skipped = 0;
//     const errors = [];

//     for (let i = 0; i < rows.length; i++) {
//       const row = rows[i];

//       if (!row.name || !row.imei || !row.mobileNumber) {
//         skipped++;
//         errors.push(`Row ${i + 2}: Missing required fields`);
//         continue;
//       }

//       const exists = await EndUser.findOne({ imei: row.imei });
//       if (exists) {
//         skipped++;
//         errors.push(`Row ${i + 2}: IMEI already exists`);
//         continue;
//       }

//       const endUserId = await generateEndUserId(prefix);

//       await EndUser.create({
//         name: row.name,
//         imei: String(row.imei),
//         mobileNumber: String(row.mobileNumber),
//         endUserId,
//         password: hashedPassword,
//         isFirstLogin: true,
//       });

//       success++;
//     }

//     return res.status(201).json({
//       success: true,
//       message: "Bulk EndUser registration completed",
//       summary: {
//         total: rows.length,
//         registered: success,
//         skipped,
//       },
//       errors,
//       defaultPassword: DEFAULT_PASSWORD,
//     });
//   } catch (err) {
//     console.error("Bulk register error", err);
//     return res.status(500).json({ message: "Server error" });
//   }
// };

// export const endUserLogin = async (req, res) => {
//   try {
//     const { imei, password } = req.body;

//     // 1️⃣ Validation
//     if (!imei || !password) {
//       return res.status(400).json({
//         success: false,
//         message: "IMEI and password are required",
//       });
//     }

//     // 2️⃣ Find EndUser
//     const endUser = await EndUser.findOne({ imei }).select("+password");

//     if (!endUser) {
//       return res.status(401).json({
//         success: false,
//         message: "Invalid IMEI or password",
//       });
//     }

//     // 3️⃣ Password compare
//     const isMatch = await bcrypt.compare(password, endUser.password);
//     if (!isMatch) {
//       return res.status(401).json({
//         success: false,
//         message: "Invalid IMEI or password",
//       });
//     }

//     // 🔴 4️⃣ FIRST LOGIN CHECK (MOST IMPORTANT)
//     if (endUser.isFirstLogin) {
//       return res.status(200).json({
//         success: true,
//         firstLogin: true,
//         message: "First login detected. Please set new password.",
//         endUserId: endUser.endUserId,
//         imei: endUser.imei,
//       });
//     }

//     // 5️⃣ Generate JWT (normal login)
//     const token = jwt.sign(
//       {
//         id: endUser._id,
//         type: "endUser",
//         role: "endUser",
//         imei: endUser.imei,
//         endUserId: endUser.endUserId,
//       },
//       process.env.JWT_SECRET,
//       { expiresIn: process.env.JWT_EXPIRE || "1d" }
//     );

//     // 6️⃣ Success response
//     return res.status(200).json({
//       success: true,
//       firstLogin: false,
//       message: "Login successful",
//       user: {
//         _id: endUser._id,
//         name: endUser.name,
//         imei: endUser.imei,
//         endUserId: endUser.endUserId,
//         mobileNumber: endUser.mobileNumber,
//       },
//       token,
//     });

//   } catch (error) {
//     console.error("EndUser Login Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Server error",
//     });
//   }
// };



// export const setEndUserPassword = async (req, res) => {
//   const { endUserId, newPassword } = req.body;

//   if (!endUserId || !newPassword) {
//     return res.status(400).json({ message: "Missing data" });
//   }

//   const endUser = await EndUser.findOne({ endUserId });
//   if (!endUser) {
//     return res.status(404).json({ message: "EndUser not found" });
//   }

//   const hashed = await bcrypt.hash(newPassword, 10);

//   endUser.password = hashed;
//   endUser.isFirstLogin = false;

//   await endUser.save();

//   res.json({
//     success: true,
//     message: "Password set successfully",
//   });
// };



// export const getEndUsers = async (req, res) => {
//   try {
//     const authHeader = req.headers.authorization;
//     if (!authHeader) {
//       return res.status(401).json({ message: "Token missing" });
//     }

//     const token = authHeader.split(" ")[1];
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);

//     let filter = {};

//     // 🔥 IT ADMIN → ALL USERS
//     if (decoded.role === "itAdmin") {
//       filter = {};
//     }

//     // 🔥 ADMIN → PREFIX BASED
//     else if (decoded.role === "admin") {
//       if (!decoded.adminId) {
//         return res.status(400).json({
//           message: "adminId missing in token",
//         });
//       }

//       // SILVERADM001 → SILVER
//       const prefix = decoded.adminId
//         .replace(/\d+/g, "")
//         .replace("ADM", "");

//       filter = {
//         endUserId: { $regex: `^${prefix}UID` },
//       };
//     }

//     // 🔥 CUSTOMER USER → PREFIX BASED
//     else if (decoded.role === "customerUser") {
//       if (!decoded.customerName) {
//         return res.status(400).json({
//           message: "customerName missing in token",
//         });
//       }

//       // CG → CGUID
//       filter = {
//         endUserId: { $regex: `^${decoded.customerName}UID` },
//       };
//     }

//     else {
//       return res.status(403).json({ message: "Access denied" });
//     }

//     const endUsers = await EndUser.find(filter).select(
//       "-password -__v"
//     );

//     return res.status(200).json({
//       success: true,
//       count: endUsers.length,
//       endUsers,
//     });

//   } catch (error) {
//     console.error("Get EndUsers Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Server error",
//     });
//   }
// };



// export const resetEndUserPassword = async (req, res) => {
//   try {
//     // 1. body se endUserId nikalo
//     const { endUserId } = req.body;

//     if (!endUserId) {
//       return res.status(400).json({
//         success: false,
//         message: "endUserId is required",
//       });
//     }

//     // 2. endUserId ke basis par user dhundo
//     const user = await EndUser.findOne({ endUserId });

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "End user not found",
//       });
//     }

//     // 3. default password
//     const defaultPassword = "123456";

//     // 4. password hash karo
//     const hashedPassword = await bcrypt.hash(defaultPassword, 10);

//     // 5. user update karo
//     user.password = hashedPassword;
//     user.isFirstLogin = true; // force password change on next login

//     await user.save();

//     // 6. response bhejo
//     return res.status(200).json({
//       success: true,
//       message: `Password reset successfully for ${endUserId}`,
//       defaultPassword: "123456", // optional: UI ke liye
//     });

//   } catch (error) {
//     console.error("Reset password error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Server error",
//     });
//   }
// };








// import bcrypt from "bcryptjs";
// import jwt from "jsonwebtoken";
// import XLSX from "xlsx";
// import EndUser from "../models/EndUser.js";


// const JWT_SECRET = process.env.JWT_SECRET;
// const DEFAULT_PASSWORD = "123456";

// /**
//  * Generate EndUserID like:
//  * CGUID0000001
//  * SILVERUID0000001
//  */




// const generateEndUserId = async (prefix) => {
//   const regex = new RegExp(`^${prefix}UID(\\d+)$`);

//   const lastUser = await EndUser.findOne({
//     endUserId: { $regex: regex },
//   }).sort({ endUserId: -1 });

//   let nextNumber = 1;

//   if (lastUser) {
//     const match = lastUser.endUserId.match(regex);
//     if (match) {
//       nextNumber = parseInt(match[1]) + 1;
//     }
//   }

//   return `${prefix}UID${String(nextNumber).padStart(7, "0")}`;
// };



// /* existing generateEndUserId function same rahega */

// export const createEndUser = async (req, res) => {
//   try {
//     const authHeader = req.headers.authorization;
//     if (!authHeader) {
//       return res.status(401).json({ message: "Token missing" });
//     }

//     const token = authHeader.split(" ")[1];
//     const decoded = jwt.verify(token, JWT_SECRET);

//     let prefix = "";

//     // ✅ CUSTOMER USER
//     if (decoded.role === "customerUser") {
//       if (decoded.customerName) {
//         // direct CG
//         prefix = decoded.customerName.trim().toUpperCase();
//       } else if (decoded.customerId) {
//         // SILVERCTID0001 → SILVER
//         prefix = decoded.customerId.replace(/\d+/g, "").replace("CTID", "");
//       } else {
//         return res.status(400).json({
//           message: "No customer identifier found in token",
//         });
//       }
//     }

//     // ✅ ADMIN
//     else if (decoded.role === "admin") {
//       if (!decoded.adminId) {
//         return res.status(400).json({
//           message: "adminId missing in token",
//         });
//       }

//       // SILVERADM001 → SILVER
//       prefix = decoded.adminId.replace(/\d+/g, "").replace("ADM", "");
//     }

//     // ❌ INVALID ROLE
//     else {
//       return res.status(403).json({ message: "Invalid role" });
//     }

//     // 🛡️ FINAL SAFETY
//     prefix = prefix.trim().toUpperCase();

//     if (!prefix) {
//       return res.status(400).json({
//         message: "Failed to generate EndUserId prefix",
//       });
//     }


//     // 🔐 default password hash
//     const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

//     const endUserId = await generateEndUserId(prefix);

//     const endUser = new EndUser({
//       name: req.body.name,
//       imei: req.body.imei,
//       password: hashedPassword, // 🔒 stored hashed
//       mobileNumber: req.body.mobileNumber,
//       endUserId,
//       customerId: decoded.customerId || null,
//       customerName: decoded.customerName || null,
//     });

//     await endUser.save();

//     res.status(201).json({
//       message: "EndUser registered successfully",
//       endUser: {
//         _id: endUser._id,
//         name: endUser.name,
//         imei: endUser.imei,
//         endUserId: endUser.endUserId,
//         mobileNumber: endUser.mobileNumber,
//         password: "#", // 👈 frontend ko masked password
//         createdAt: endUser.createdAt,
//       },
//       defaultPassword: "123456", // ❗ optional (agar dikhana ho)
//     });
//   } catch (error) {
//     console.error(error);

//     if (error.code === 11000) {
//       return res.status(409).json({
//         message: "IMEI or EndUserId already exists",
//       });
//     }

//     res.status(500).json({ message: "Server error" });
//   }
// };


// /* ========= BULK REGISTER ========= */
// export const bulkRegisterEndUsers = async (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({ message: "Excel file required" });
//     }

//     /* ===== DECODE TOKEN ===== */
//     const token = req.headers.authorization?.split(" ")[1];
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);

//     let prefix = "";

//     if (decoded.role === "admin") {
//       prefix = decoded.adminId.replace(/\d+/g, "").replace("ADM", "");
//     } else if (decoded.role === "customerUser") {
//       prefix = decoded.customerName;
//     } else {
//       return res.status(403).json({ message: "Unauthorized role" });
//     }

//     /* ===== READ EXCEL ===== */
//     const workbook = XLSX.read(req.file.buffer);
//     const sheet = workbook.Sheets[workbook.SheetNames[0]];
//     const rows = XLSX.utils.sheet_to_json(sheet);

//     if (!rows.length) {
//       return res.status(400).json({ message: "Excel file is empty" });
//     }

//     const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

//     let success = 0;
//     let skipped = 0;
//     const errors = [];

//     for (let i = 0; i < rows.length; i++) {
//       const row = rows[i];

//       if (!row.name || !row.imei || !row.mobileNumber) {
//         skipped++;
//         errors.push(`Row ${i + 2}: Missing required fields`);
//         continue;
//       }

//       const exists = await EndUser.findOne({ imei: row.imei });
//       if (exists) {
//         skipped++;
//         errors.push(`Row ${i + 2}: IMEI already exists`);
//         continue;
//       }

//       const endUserId = await generateEndUserId(prefix);

//       await EndUser.create({
//         name: row.name,
//         imei: String(row.imei),
//         mobileNumber: String(row.mobileNumber),
//         endUserId,
//         password: hashedPassword,
//         isFirstLogin: true,
//         customerId: decoded.customerId || null,
//         customerName: decoded.customerName || null,
//       });

//       success++;
//     }

//     return res.status(201).json({
//       success: true,
//       message: "Bulk EndUser registration completed",
//       summary: {
//         total: rows.length,
//         registered: success,
//         skipped,
//       },
//       errors,
//       defaultPassword: DEFAULT_PASSWORD,
//     });
//   } catch (err) {
//     console.error("Bulk register error", err);
//     return res.status(500).json({ message: "Server error" });
//   }
// };

// export const endUserLogin = async (req, res) => {
//   try {
//     const { imei, password } = req.body;

//     // 1️⃣ Validation
//     if (!imei || !password) {
//       return res.status(400).json({
//         success: false,
//         message: "IMEI and password are required",
//       });
//     }

//     // 2️⃣ Find EndUser
//     const endUser = await EndUser.findOne({ imei }).select("+password");

//     if (!endUser) {
//       return res.status(401).json({
//         success: false,
//         message: "Invalid IMEI or password",
//       });
//     }

//     // 3️⃣ Password compare
//     const isMatch = await bcrypt.compare(password, endUser.password);
//     if (!isMatch) {
//       return res.status(401).json({
//         success: false,
//         message: "Invalid IMEI or password",
//       });
//     }

//     // 🔴 4️⃣ FIRST LOGIN CHECK (MOST IMPORTANT)
//     if (endUser.isFirstLogin) {
//       return res.status(200).json({
//         success: true,
//         firstLogin: true,
//         message: "First login detected. Please set new password.",
//         endUserId: endUser.endUserId,
//         imei: endUser.imei,
//       });
//     }

//     // 5️⃣ Generate JWT (normal login)
//     const token = jwt.sign(
//       {
//         id: endUser._id,
//         type: "endUser",
//         role: "endUser",
//         imei: endUser.imei,
//         endUserId: endUser.endUserId,
//       },
//       process.env.JWT_SECRET,
//       { expiresIn: process.env.JWT_EXPIRE || "1d" }
//     );

//     // 6️⃣ Success response
//     return res.status(200).json({
//       success: true,
//       firstLogin: false,
//       message: "Login successful",
//       user: {
//         _id: endUser._id,
//         name: endUser.name,
//         imei: endUser.imei,
//         endUserId: endUser.endUserId,
//         mobileNumber: endUser.mobileNumber,
//       },
//       token,
//     });

//   } catch (error) {
//     console.error("EndUser Login Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Server error",
//     });
//   }
// };



// export const setEndUserPassword = async (req, res) => {
//   const { endUserId, newPassword } = req.body;

//   if (!endUserId || !newPassword) {
//     return res.status(400).json({ message: "Missing data" });
//   }

//   const endUser = await EndUser.findOne({ endUserId });
//   if (!endUser) {
//     return res.status(404).json({ message: "EndUser not found" });
//   }

//   const hashed = await bcrypt.hash(newPassword, 10);

//   endUser.password = hashed;
//   endUser.isFirstLogin = false;

//   await endUser.save();

//   res.json({
//     success: true,
//     message: "Password set successfully",
//   });
// };



// export const getEndUsers = async (req, res) => {
//   try {
//     const authHeader = req.headers.authorization;
//     if (!authHeader) {
//       return res.status(401).json({ message: "Token missing" });
//     }

//     const token = authHeader.split(" ")[1];
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);

//     let filter = {};

//     // IT ADMIN → ALL USERS
//     if (decoded.role === "itAdmin") {
//       filter = {};
//     }

//     //  ADMIN → PREFIX BASED
//     // else if (decoded.role === "admin") {
//     //   if (!decoded.adminId) {
//     //     return res.status(400).json({
//     //       message: "adminId missing in token",
//     //     });
//     //   }

//     //   // SILVERADM001 → SILVER
//     //   const prefix = decoded.adminId
//     //     .replace(/\d+/g, "")
//     //     .replace("ADM", "");

//     //   filter = {
//     //     endUserId: { $regex: `^${prefix}UID` },
//     //   };
//     // }


//     else if (decoded.role === "admin") {
//       if (!decoded.adminId) {
//         return res.status(400).json({
//           message: "adminId missing in token",
//         });
//       }

//       const prefix = decoded.adminId
//         .replace(/\d+/g, "")
//         .replace("ADM", "");

//       filter = {
//         $or: [
//           { endUserId: { $regex: `^${prefix}UID` } },
//           { customerId: { $ne: null } }   // include customer created
//         ]
//       };
//     }




//     // //  CUSTOMER USER → PREFIX BASED
//     // else if (decoded.role === "customerUser") {
//     //   if (!decoded.customerName) {
//     //     return res.status(400).json({
//     //       message: "customerName missing in token",
//     //     });
//     //   }

//     //   // CG → CGUID
//     //   filter = {
//     //     endUserId: { $regex: `^${decoded.customerName}UID` },
//     //   };
//     // }

//     else if (decoded.role === "customerUser") {
//       if (!decoded.customerId) {
//         return res.status(400).json({
//           message: "customerId missing in token",
//         });
//       }

//       filter = {
//         customerId: decoded.customerId,
//       };
//     }

//     else {
//       return res.status(403).json({ message: "Access denied" });
//     }

//     const endUsers = await EndUser.find(filter).select(
//       "-password -__v"
//     );

//     return res.status(200).json({
//       success: true,
//       count: endUsers.length,
//       endUsers,
//     });

//   } catch (error) {
//     console.error("Get EndUsers Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Server error",
//     });
//   }
// };



// export const resetEndUserPassword = async (req, res) => {
//   try {
//     // 1. body se endUserId nikalo
//     const { endUserId } = req.body;

//     if (!endUserId) {
//       return res.status(400).json({
//         success: false,
//         message: "endUserId is required",
//       });
//     }

//     // 2. endUserId ke basis par user dhundo
//     const user = await EndUser.findOne({ endUserId });

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "End user not found",
//       });
//     }

//     // 3. default password
//     const defaultPassword = "123456";

//     // 4. password hash karo
//     const hashedPassword = await bcrypt.hash(defaultPassword, 10);

//     // 5. user update karo
//     user.password = hashedPassword;
//     user.isFirstLogin = true; // force password change on next login

//     await user.save();

//     // 6. response bhejo
//     return res.status(200).json({
//       success: true,
//       message: `Password reset successfully for ${endUserId}`,
//       defaultPassword: "123456", // optional: UI ke liye
//     });

//   } catch (error) {
//     console.error("Reset password error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Server error",
//     });
//   }
// };




// // export const updateEndUser = async (req, res) => {
// //   try {
// //     const { id } = req.params;

// //     const {
// //       name,
// //       imei,
// //       endUserId,
// //       password,
// //       mobileNumber,
// //       isFirstLogin
// //     } = req.body;

// //     // Check if user exists
// //     const user = await EndUser.findById(id);
// //     if (!user) {
// //       return res.status(404).json({
// //         success: false,
// //         message: "End user not found",
// //       });
// //     }

// //     // Check IMEI uniqueness (if changed)
// //     if (imei && imei !== user.imei) {
// //       const imeiExists = await EndUser.findOne({ imei });
// //       if (imeiExists) {
// //         return res.status(400).json({
// //           success: false,
// //           message: "IMEI already exists",
// //         });
// //       }
// //     }

// //     // Check EndUserId uniqueness (if changed)
// //     if (endUserId && endUserId !== user.endUserId) {
// //       const idExists = await EndUser.findOne({ endUserId });
// //       if (idExists) {
// //         return res.status(400).json({
// //           success: false,
// //           message: "End User ID already exists",
// //         });
// //       }
// //     }

// //     // Update fields (only if provided)
// //     if (name !== undefined) user.name = name;
// //     if (imei !== undefined) user.imei = imei;
// //     if (endUserId !== undefined) user.endUserId = endUserId;
// //     if (mobileNumber !== undefined) user.mobileNumber = mobileNumber;
// //     if (isFirstLogin !== undefined) user.isFirstLogin = isFirstLogin;

// //     // Password update (optional)
// //     if (password) {
// //       user.password = password; // ⚠️ hash karna ho to yahin karo
// //     }

// //     await user.save();

// //     res.status(200).json({
// //       success: true,
// //       message: "End user updated successfully",
// //       data: user,
// //     });
// //   } catch (error) {
// //     console.error("Update EndUser Error:", error);
// //     res.status(500).json({
// //       success: false,
// //       message: "Internal server error",
// //     });
// //   }
// // };



// export const updateEndUser = async (req, res) => {
//   try {
//     const { endUserId } = req.params;
//     const { name, imei, mobileNumber, isFirstLogin } = req.body;

//     // ✅ FIND BY endUserId (NOT _id)
//     const user = await EndUser.findOne({ endUserId });

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "End user not found",
//       });
//     }

//     // IMEI uniqueness
//     if (imei && imei !== user.imei) {
//       const exists = await EndUser.findOne({ imei });
//       if (exists) {
//         return res.status(400).json({
//           success: false,
//           message: "IMEI already exists",
//         });
//       }
//     }

//     if (name !== undefined) user.name = name;
//     if (imei !== undefined) user.imei = imei;
//     if (mobileNumber !== undefined) user.mobileNumber = mobileNumber;
//     if (isFirstLogin !== undefined) user.isFirstLogin = isFirstLogin;

//     await user.save();

//     return res.status(200).json({
//       success: true,
//       message: "End user updated successfully",
//     });
//   } catch (error) {
//     console.error("Update EndUser Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// };



// export const deleteEndUserByEndUserId = async (req, res) => {
//   try {
//     const { endUserId } = req.params;

//     if (!endUserId) {
//       return res.status(400).json({
//         success: false,
//         message: "endUserId is required",
//       });
//     }

//     const deletedUser = await EndUser.findOneAndDelete({ endUserId });

//     if (!deletedUser) {
//       return res.status(404).json({
//         success: false,
//         message: "End user not found",
//       });
//     }

//     res.status(200).json({
//       success: true,
//       message: "End user deleted successfully",
//       data: {
//         endUserId: deletedUser.endUserId,
//         imei: deletedUser.imei,
//         name: deletedUser.name,
//       },
//     });
//   } catch (error) {
//     console.error("Delete EndUser Error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// };




import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import XLSX from "xlsx";
import EndUser from "../models/EndUser.js";
import Device from "../models/Device.js";


const JWT_SECRET = process.env.JWT_SECRET;
const DEFAULT_PASSWORD = "123456";

/**
 * Generate EndUserID like:
 * CGUID0000001
 * SILVERUID0000001
 */


const getDecodedToken = (req) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Authorization token required");
  }

  const token = authHeader.replace("Bearer ", "").trim();

  if (!token) {
    throw new Error("Token missing");
  }

  return jwt.verify(token, process.env.JWT_SECRET);
};


const getRoleFilter = async (decoded) => {
  const role = String(decoded.role || "").toLowerCase();

  // IT ADMIN → ALL
  if (role === "itadmin") {
    return {};
  }

  // END USER → ONLY HIMSELF
  if (role === "enduser") {
    if (!decoded.endUserId) {
      throw new Error("ENDUSER_ID_MISSING");
    }

    return {
      endUserId: decoded.endUserId,
    };
  }

  // CUSTOMER USER → ONLY HIS CUSTOMER USERS
  if (role === "customeruser") {
    if (!decoded.customerId) {
      throw new Error("CUSTOMER_ID_MISSING");
    }

    return {
      customerId: decoded.customerId,
    };
  }

  // ADMIN
  if (role === "admin") {
    if (!decoded.adminId) {
      throw new Error("ADMIN_ID_MISSING");
    }

    const devices = await Device.find({
      "currentDeviceOwner.ownerId": decoded.adminId,
    })
      .select("imei")
      .lean();

    const imeis = devices
      .map((d) => String(d.imei || "").trim())
      .filter(Boolean);

    if (imeis.length === 0) {
      return {
        imei: { $in: [] },
      };
    }

    return {
      imei: { $in: imeis },
    };
  }

  throw new Error("ACCESS_DENIED");
};
const generateEndUserId = async (prefix) => {
  const regex = new RegExp(`^${prefix}UID(\\d+)$`);

  const lastUser = await EndUser.findOne({
    endUserId: { $regex: regex },
  }).sort({ endUserId: -1 });

  let nextNumber = 1;

  if (lastUser) {
    const match = lastUser.endUserId.match(regex);
    if (match) {
      nextNumber = parseInt(match[1]) + 1;
    }
  }

  return `${prefix}UID${String(nextNumber).padStart(7, "0")}`;
};
/* existing generateEndUserId function same rahega */
export const createEndUser = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ message: "Token missing" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    let prefix = "";

    // ✅ CUSTOMER USER
    if (decoded.role === "customerUser") {
      if (decoded.customerName) {
        // direct CG
        prefix = decoded.customerName.trim().toUpperCase();
      } else if (decoded.customerId) {
        // SILVERCTID0001 → SILVER
        prefix = decoded.customerId.replace(/\d+/g, "").replace("CTID", "");
      } else {
        return res.status(400).json({
          message: "No customer identifier found in token",
        });
      }
    }

    // ✅ ADMIN
    else if (decoded.role === "admin") {
      if (!decoded.adminId) {
        return res.status(400).json({
          message: "adminId missing in token",
        });
      }

      // SILVERADM001 → SILVER
      prefix = decoded.adminId.replace(/\d+/g, "").replace("ADM", "");
    }

    // ❌ INVALID ROLE
    else {
      return res.status(403).json({ message: "Invalid role" });
    }

    // 🛡️ FINAL SAFETY
    prefix = prefix.trim().toUpperCase();

    if (!prefix) {
      return res.status(400).json({
        message: "Failed to generate EndUserId prefix",
      });
    }


    // 🔐 default password hash
    const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

    const endUserId = await generateEndUserId(prefix);

    const endUser = new EndUser({
      name: req.body.name,
      imei: req.body.imei,
      password: hashedPassword, // 🔒 stored hashed
      mobileNumber: req.body.mobileNumber,
      endUserId,
      customerId: decoded.customerId || null,
      customerName: decoded.customerName || null,
    });

    await endUser.save();

    res.status(201).json({
      message: "EndUser registered successfully",
      endUser: {
        _id: endUser._id,
        name: endUser.name,
        imei: endUser.imei,
        endUserId: endUser.endUserId,
        mobileNumber: endUser.mobileNumber,
        password: "#", // 👈 frontend ko masked password
        createdAt: endUser.createdAt,
      },
      defaultPassword: "123456", // ❗ optional (agar dikhana ho)
    });
  } catch (error) {
    console.error(error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "IMEI or EndUserId already exists",
      });
    }

    res.status(500).json({ message: "Server error" });
  }
};
/* ========= BULK REGISTER ========= */
export const bulkRegisterEndUsers = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Excel file required" });
    }

    /* ===== DECODE TOKEN ===== */
    const token = req.headers.authorization?.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    let prefix = "";

    if (decoded.role === "admin") {
      prefix = decoded.adminId.replace(/\d+/g, "").replace("ADM", "");
    } else if (decoded.role === "customerUser") {
      prefix = decoded.customerName;
    } else {
      return res.status(403).json({ message: "Unauthorized role" });
    }

    /* ===== READ EXCEL ===== */
    const workbook = XLSX.read(req.file.buffer);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet);

    if (!rows.length) {
      return res.status(400).json({ message: "Excel file is empty" });
    }

    const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

    let success = 0;
    let skipped = 0;
    const errors = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];

      if (!row.name || !row.imei || !row.mobileNumber) {
        skipped++;
        errors.push(`Row ${i + 2}: Missing required fields`);
        continue;
      }

      const exists = await EndUser.findOne({ imei: row.imei });
      if (exists) {
        skipped++;
        errors.push(`Row ${i + 2}: IMEI already exists`);
        continue;
      }

      const endUserId = await generateEndUserId(prefix);

      await EndUser.create({
        name: row.name,
        imei: String(row.imei),
        mobileNumber: String(row.mobileNumber),
        endUserId,
        password: hashedPassword,
        isFirstLogin: true,
        customerId: decoded.customerId || null,
        customerName: decoded.customerName || null,
      });

      success++;
    }

    return res.status(201).json({
      success: true,
      message: "Bulk EndUser registration completed",
      summary: {
        total: rows.length,
        registered: success,
        skipped,
      },
      errors,
      defaultPassword: DEFAULT_PASSWORD,
    });
  } catch (err) {
    console.error("Bulk register error", err);
    return res.status(500).json({ message: "Server error" });
  }
};
export const endUserLogin = async (req, res) => {
  try {
    const { imei, password } = req.body;

    // 1️⃣ Validation
    if (!imei || !password) {
      return res.status(400).json({
        success: false,
        message: "IMEI and password are required",
      });
    }

    // 2️⃣ Find EndUser
    const endUser = await EndUser.findOne({ imei }).select("+password");

    if (!endUser) {
      return res.status(401).json({
        success: false,
        message: "Invalid IMEI or password",
      });
    }

    // 3️⃣ Password compare
    const isMatch = await bcrypt.compare(password, endUser.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid IMEI or password",
      });
    }

    // 🔴 4️⃣ FIRST LOGIN CHECK (MOST IMPORTANT)
    if (endUser.isFirstLogin) {
      return res.status(200).json({
        success: true,
        firstLogin: true,
        message: "First login detected. Please set new password.",
        endUserId: endUser.endUserId,
        imei: endUser.imei,
      });
    }

    // 5️⃣ Generate JWT (normal login)
    const token = jwt.sign(
      {
        id: endUser._id,
        type: "endUser",
        role: "endUser",
        imei: endUser.imei,
        endUserId: endUser.endUserId,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || "1d" }
    );

    // 6️⃣ Success response
    return res.status(200).json({
      success: true,
      firstLogin: false,
      message: "Login successful",
      user: {
        _id: endUser._id,
        name: endUser.name,
        imei: endUser.imei,
        endUserId: endUser.endUserId,
        mobileNumber: endUser.mobileNumber,
      },
      token,
    });

  } catch (error) {
    console.error("EndUser Login Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
export const setEndUserPassword = async (req, res) => {
  const { endUserId, newPassword } = req.body;

  if (!endUserId || !newPassword) {
    return res.status(400).json({ message: "Missing data" });
  }

  const endUser = await EndUser.findOne({ endUserId });
  if (!endUser) {
    return res.status(404).json({ message: "EndUser not found" });
  }

  const hashed = await bcrypt.hash(newPassword, 10);

  endUser.password = hashed;
  endUser.isFirstLogin = false;

  await endUser.save();

  res.json({
    success: true,
    message: "Password set successfully",
  });
};
export const getEndUsers = async (req, res) => {
  try {
    const decoded = getDecodedToken(req);

    const filter = await getRoleFilter(decoded);

    const endUsers = await EndUser.find(filter)
      .select("-password -__v")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: endUsers.length,
      endUsers,
    });

  } catch (error) {
    console.error("Get EndUsers Error:", error);

    if (error.message === "TOKEN_MISSING") {
      return res.status(401).json({
        success: false,
        message: "Token missing",
      });
    }

    if (error.message === "TOKEN_INVALID") {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    if (error.message === "ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
export const resetEndUserPassword = async (req, res) => {
  try {
    // ================= AUTH =================
    const decoded = getDecodedToken(req);

    const role = String(decoded.role || "").toLowerCase();

    // ================= BODY =================
    const { endUserId } = req.body;

    if (!endUserId) {
      return res.status(400).json({
        success: false,
        message: "endUserId is required",
      });
    }

    // ================= FIND USER =================
    const user = await EndUser.findOne({ endUserId });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "End user not found",
      });
    }

    // ================= AUTHORIZATION =================

    // IT ADMIN → can reset anyone
    if (role === "itadmin") {
      // allowed
    }

    // ADMIN → only own assigned device users
    else if (role === "admin") {
      if (!decoded.adminId) {
        return res.status(400).json({
          success: false,
          message: "adminId missing in token",
        });
      }

      const device = await Device.findOne({
        imei: user.imei,
        "currentDeviceOwner.ownerId": decoded.adminId,
      }).lean();

      if (!device) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized for this EndUser",
        });
      }
    }

    // CUSTOMER USER → only own assigned device users
    else if (role === "customeruser") {
      if (!decoded.customerId) {
        return res.status(400).json({
          success: false,
          message: "customerId missing in token",
        });
      }

      const device = await Device.findOne({
        imei: user.imei,
        "currentDeviceCustomer.CustomerId": decoded.customerId,
      }).lean();

      if (!device) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized for this EndUser",
        });
      }
    }

    // END USER → only himself
    else if (role === "enduser") {
      if (
        !decoded.imei ||
        String(decoded.imei).trim() !== String(user.imei).trim()
      ) {
        return res.status(403).json({
          success: false,
          message: "You can only reset your own password",
        });
      }
    }

    else {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    // ================= RESET PASSWORD =================

    const defaultPassword = "123456";

    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    user.password = hashedPassword;
    user.isFirstLogin = true;

    await user.save();

    return res.status(200).json({
      success: true,
      message: `Password reset successfully for ${endUserId}`,
      defaultPassword,
    });

  } catch (error) {
    console.error("Reset password error:", error);

    if (
      error.message === "Authorization token required" ||
      error.message === "Token missing"
    ) {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const updateEndUser = async (req, res) => {
  try {
    const { endUserId } = req.params;
    const { name, imei, mobileNumber, isFirstLogin } = req.body;

    // ================= AUTH =================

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
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    const role = String(decoded.role || "").toLowerCase();

    // ================= FIND USER =================

    let user;

    // IT ADMIN → can edit anyone
    if (role === "itadmin") {
      user = await EndUser.findOne({ endUserId });
    }

    // END USER → can edit only himself
    else if (role === "enduser") {
      if (!decoded.endUserId) {
        return res.status(400).json({
          success: false,
          message: "endUserId missing in token",
        });
      }

      if (decoded.endUserId !== endUserId) {
        return res.status(403).json({
          success: false,
          message: "You can only edit your own profile",
        });
      }

      user = await EndUser.findOne({
        endUserId: decoded.endUserId,
      });
    }

    // CUSTOMER USER → only users belonging to same customer
    else if (role === "customeruser") {
      if (!decoded.customerId) {
        return res.status(400).json({
          success: false,
          message: "customerId missing in token",
        });
      }

      user = await EndUser.findOne({
        endUserId,
        customerId: decoded.customerId,
      });
    }

    // ADMIN → find user and verify device ownership
    else if (role === "admin") {
      if (!decoded.adminId) {
        return res.status(400).json({
          success: false,
          message: "adminId missing in token",
        });
      }

      // First find EndUser
      user = await EndUser.findOne({ endUserId });

      if (user) {
        // Check whether this IMEI belongs to this admin
        const assignedDevice = await Device.findOne({
          imei: user.imei,
          "currentDeviceOwner.ownerId": decoded.adminId,
        }).lean();

        if (!assignedDevice) {
          return res.status(403).json({
            success: false,
            message: "You are not authorized to edit this EndUser",
          });
        }
      }
    }

    else {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    // ================= USER NOT FOUND =================

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "End user not found or access denied",
      });
    }

    // ================= IMEI CHANGE =================

    if (imei !== undefined && imei !== user.imei) {

      const exists = await EndUser.findOne({
        imei,
        endUserId: { $ne: endUserId },
      });

      if (exists) {
        return res.status(400).json({
          success: false,
          message: "IMEI already exists",
        });
      }

      // Admin/customer should not be able to assign
      // another user's device without ownership verification.
      if (role !== "itadmin" && role !== "enduser") {
        const newDevice = await Device.findOne({
          imei,
          ...(role === "admin"
            ? {
              "currentDeviceOwner.ownerId": decoded.adminId,
            }
            : {}),
          ...(role === "customeruser"
            ? {
              "currentDeviceCustomer.CustomerId": decoded.customerId,
            }
            : {}),
        }).lean();

        if (!newDevice) {
          return res.status(403).json({
            success: false,
            message: "IMEI is not assigned to you",
          });
        }
      }
    }

    // ================= UPDATE =================

    if (name !== undefined) {
      user.name = name;
    }

    if (imei !== undefined) {
      user.imei = imei;
    }

    if (mobileNumber !== undefined) {
      user.mobileNumber = mobileNumber;
    }

    // EndUser should not manipulate first-login status
    if (
      role !== "enduser" &&
      isFirstLogin !== undefined
    ) {
      user.isFirstLogin = isFirstLogin;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "End user updated successfully",
    });

  } catch (error) {
    console.error("Update EndUser Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};
export const deleteEndUserByEndUserId = async (req, res) => {
  try {
    // ================= AUTH =================
    const decoded = getDecodedToken(req);

    const role = String(decoded.role || "").toLowerCase();

    const { endUserId } = req.params;

    if (!endUserId) {
      return res.status(400).json({
        success: false,
        message: "endUserId is required",
      });
    }

    // ================= FIND USER =================
    const user = await EndUser.findOne({ endUserId });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "End user not found",
      });
    }

    // ================= AUTHORIZATION =================

    // IT ADMIN
    if (role === "itadmin") {
      // allowed
    }

    // ADMIN
    else if (role === "admin") {
      if (!decoded.adminId) {
        return res.status(400).json({
          success: false,
          message: "adminId missing in token",
        });
      }

      const device = await Device.findOne({
        imei: user.imei,
        "currentDeviceOwner.ownerId": decoded.adminId,
      }).lean();

      if (!device) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to delete this EndUser",
        });
      }
    }

    // CUSTOMER USER
    else if (role === "customeruser") {
      if (!decoded.customerId) {
        return res.status(400).json({
          success: false,
          message: "customerId missing in token",
        });
      }

      const device = await Device.findOne({
        imei: user.imei,
        "currentDeviceCustomer.CustomerId": decoded.customerId,
      }).lean();

      if (!device) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to delete this EndUser",
        });
      }
    }

    // END USER
    else if (role === "enduser") {
      return res.status(403).json({
        success: false,
        message: "EndUser cannot delete users",
      });
    }

    else {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    // ================= DELETE =================

    const deletedUser = await EndUser.findOneAndDelete({
      endUserId,
    });

    if (!deletedUser) {
      return res.status(404).json({
        success: false,
        message: "End user not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "End user deleted successfully",
      data: {
        endUserId: deletedUser.endUserId,
        imei: deletedUser.imei,
        name: deletedUser.name,
      },
    });

  } catch (error) {
    console.error("Delete EndUser Error:", error);

    if (
      error.message === "Authorization token required" ||
      error.message === "Token missing"
    ) {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};