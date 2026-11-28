import express from "express";
import {
  saveDeviceVersion,
  getDeviceVersions,
  deleteDeviceVersion,
} from "../controllers/deviceVersionController.js";

const router = express.Router();

router.post("/save", saveDeviceVersion);
router.get("/list", getDeviceVersions);
router.delete("/:id", deleteDeviceVersion);

export default router;