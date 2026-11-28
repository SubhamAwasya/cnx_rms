import express from 'express';
import { getDummyDataByImei } from '../controllers/dummydata.js';

const router = express.Router();


router.post('/get-dummy-client', getDummyDataByImei);

export default router;