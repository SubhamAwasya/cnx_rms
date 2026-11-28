import express from "express";
import multer from "multer";
import { uploadRmsExcel } from "../controllers/rmsController.js";
import { syncMaharashtraRMS } from "../services/maharashtraRmsService.js";

import RmsDevice from "../models/RmsDevice.js";

const router = express.Router();

const upload = multer({ dest: "uploads/" });

/* =========================
Upload Excel
========================= */
router.post("/upload-rms-excel", upload.single("file"), uploadRmsExcel);

/* =========================
Get All RMS Devices
========================= */
router.get("/", async (req, res) => {
    try {
        const data = await RmsDevice.find().sort({ createdAt: -1 });
        res.json(data);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch RMS data" });
    }
});

/* =========================
Delete Device by IMEI
========================= */
router.delete("/:imei", async (req, res) => {
    try {
        await RmsDevice.deleteOne({ imei: req.params.imei });
        res.json({ message: "Deleted successfully" });


    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Delete failed" });
    }
});



router.get("/sync-maharashtra", async (req, res) => {
    try {
        await syncMaharashtraRMS();
        res.json({ message: "RMS Sync Completed" });
    } catch (err) {
        res.status(500).json({ message: "Sync Failed" });
    }
});



export default router;
