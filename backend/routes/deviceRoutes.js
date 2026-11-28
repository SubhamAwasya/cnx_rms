// routes/deviceRoutes.js
import express from "express";
import { assignDeviceOwner,getAdminList,bulkAssignDeviceOwnerByIMEI } from "../controllers/assignDeviceOwner.js";

const router = express.Router();

router.get("/list", getAdminList);

router.post("/assign", assignDeviceOwner);

router.post( "/bulk-assign-owner-imei", bulkAssignDeviceOwnerByIMEI);
 
 

export default router;
