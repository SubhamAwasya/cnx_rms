import express from 'express';
import {
  bulkOTA,
  getOtaState,
  getZeroVersionDevices,
  getOneZeroOneVersionDevices,
  stopAutoOtaEngine,
  startAutoOtaEngineApi
} from '../controllers/otaController.js';
const router = express.Router();

router.post('/bulk', bulkOTA);
router.get('/ota/state', getOtaState);
router.get('/zero-version/list', getZeroVersionDevices);
router.get("/one-zero-one-version/list", getOneZeroOneVersionDevices);
router.post('/engine/stop', stopAutoOtaEngine);
router.post('/engine/start', startAutoOtaEngineApi);

export default router;
