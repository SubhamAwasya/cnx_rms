// // routes/adminUserRoutes.js
// import express from "express";
// import { createAdminUser } from "../controllers/adminUserController.js";
// import { protect } from "../middlewares/adminUserAuthMiddleware.js";

// const router = express.Router();

// /**
//  * FULL PATH:
//  * POST /api/admin/create
//  */
// router.post("/create", protect, createAdminUser);

// export default router;



import express from "express";
import {
  createAdminUser,
  getAllAdmins,
  getAdminById,
  updateAdmin,
  deleteAdmin,
} from "../controllers/adminUserController.js";

import { protect } from "../middlewares/adminUserAuthMiddleware.js";

const router = express.Router();

router.post("/create", protect, createAdminUser);
router.get("/list", protect, getAllAdmins);
router.get("/:id", protect, getAdminById);
router.put("/:id", protect, updateAdmin);
router.delete("/:id", protect, deleteAdmin);

export default router;
