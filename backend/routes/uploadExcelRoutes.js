import express from 'express';
import multer from 'multer';
import { uploadExcel, getExcelStats } from '../controllers/uploadExcel.controller.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get("/stats", getExcelStats);
router.post('/upload', upload.single('file'), uploadExcel);

export default router;
