// backend/routes/tps.js
import express from 'express';
import { bulkImportTps  , downloadTpsTemplate , deleteTpsByImei} from '../controllers/tpsController.js';
import * as ctrl from '../controllers/tpsController.js';

const router = express.Router();
// router.post('/tps-client-details', getTpsClientDetails);

router.get("/template", downloadTpsTemplate);
router.post("/bulk-import", bulkImportTps);
router.delete("/imei/:imei", deleteTpsByImei);
router.get('/', ctrl.getAllTps);
router.post('/', ctrl.createTps);
router.get('/:id', ctrl.getTps);
router.put('/:id', ctrl.updateTps);
router.delete('/:id', ctrl.deleteTps);


export default router;

