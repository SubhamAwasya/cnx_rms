import express from 'express';
import { getLastHistoryForMobile } from '../controllers/mobileController.js';
import { getFaultHistoryForMobile } from '../controllers/mobileFaultController.js';

const router = express.Router();

router.get('/last-history/:imei', getLastHistoryForMobile);
router.get('/faults/:imei', getFaultHistoryForMobile);

export default router;

