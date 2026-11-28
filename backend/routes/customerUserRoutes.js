

// import express from "express";
// import {
//   registerCustomerUser,
//   getMyCustomers,
//   getCustomerById,
//   updateCustomer,
//   deleteCustomer,
//   getMyCustomerUsers,
//   assignCustomerToDevice,
//   getCustomerBasicList,
//   updateCustomerPassword,
//   bulkAssignCustomerByIMEI
// } from "../controllers/customerUserController.js";

// import { verifyAdminToken } from "../middlewares/authMiddleware.js";

// import { uploadCustomerLogo } from "../middlewares/uploadCustomerLogo.js";



// const router = express.Router();

// router.post("/bulk-assign-customer-imei", bulkAssignCustomerByIMEI);
 
 
 

// router.post("/register",uploadCustomerLogo.single("logo"), registerCustomerUser);

// //  FIX: static route FIRST
// router.get("/my-customers", verifyAdminToken, getMyCustomerUsers);
// router.post("/assign-customer", verifyAdminToken, assignCustomerToDevice);

// router.get("/basic-list", getCustomerBasicList);

// // other routes
// router.get("/", verifyAdminToken, getMyCustomers);
// router.get("/:id", verifyAdminToken, getCustomerById);
// router.put("/:id", verifyAdminToken, updateCustomer);
// router.put("/:id/password", verifyAdminToken, updateCustomerPassword);
// router.delete("/:id", verifyAdminToken, deleteCustomer);

// export default router;





import express from "express";
import {
  registerCustomerUser,
  getMyCustomers,
  getCustomerById,
  // updateCustomer,
  deleteCustomer,
  getMyCustomerUsers,
  assignCustomerToDevice,
  getCustomerBasicList,
  updateCustomerPassword,
  bulkAssignCustomerByIMEI,
  editCustomer
} from "../controllers/customerUserController.js";

import { verifyAdminToken } from "../middlewares/authMiddleware.js";

import { uploadCustomerLogo } from "../middlewares/uploadCustomerLogo.js";


const router = express.Router();

router.post("/register",uploadCustomerLogo.single("logo"), registerCustomerUser);
router.post(
  "/bulk-assign-customer-imei",
  bulkAssignCustomerByIMEI
);

// ✅ FIX: static route FIRST
router.get("/my-customers", verifyAdminToken, getMyCustomerUsers);
router.post("/assign-customer", verifyAdminToken, assignCustomerToDevice);

router.get("/basic-list", getCustomerBasicList);

// other routes
router.get("/hello", verifyAdminToken, getMyCustomers);
router.put(
  "/edit/:customerId",
  verifyAdminToken,
  uploadCustomerLogo.single("logo"), // 🔥 SAME NAME
  editCustomer
);router.delete("/delete/:customerId", verifyAdminToken, deleteCustomer);
router.get("/:id", verifyAdminToken, getCustomerById);
// router.put("/:id", verifyAdminToken, updateCustomer);
// routes/customerRoutes.js
router.put("/:id/password", verifyAdminToken, updateCustomerPassword);

// router.delete("/:id", verifyAdminToken, deleteCustomer);

export default router;
