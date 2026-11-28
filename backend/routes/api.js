// import express from 'express';
// import { getAllDevicesStatus, getDeviceStatus, getDeviceHistory, getPumpHistoryData, getAllDevicesList, onBoardDevice, mqttfreqControl, getSingleDeviceData, removeMqttfreqControl, registerMQTTclient,registerClientCtrl, findClientCtrl, getClientDetails, getAllFaultyDevicesList, assignDevice} from '../controllers/deviceController.js';
// import { register, login } from '../controllers/authController.js';
// import { validateRegister, validateLogin, validate } from '../middlewares/validationMiddleware.js';
// import { getAllMqttDevice, getMqttDeviceData, setFrequnecyToDevice } from '../controllers/mqttrealtimeController.js';
// // import clientRegister from '../models/clientRegister.js';

// const router = express.Router();
// router.post('/mqtt-device/set-frequency',setFrequnecyToDevice)
// router.post('/devices-onboard',onBoardDevice)
// router.post('/assign-device',assignDevice)
// router.post('/register-mqtt-clients',registerMQTTclient)
// router.post('/register-clients',registerClientCtrl)
// router.get('/find-clients/:clientCode',findClientCtrl)
// router.post('/get-clients-details',getClientDetails)
// router.post('/set-realtime-frequency',mqttfreqControl)
// router.post('/remove-realtime-frequency',removeMqttfreqControl)
// router.get('/mqtt-device/:imei', getMqttDeviceData);
// router.get('/mqtt-device/all', getAllMqttDevice);
// router.get('/devices', getAllDevicesStatus);
// router.get('/devices-list', getAllDevicesList);
// router.get('/devices/:imei', getDeviceStatus);
// router.get('/single-devices/:imei', getSingleDeviceData);
// router.get('/devices/:imei/history', getDeviceHistory);
// router.get('/pump-history-data', getPumpHistoryData);
// router.get('/faulty-devices-data', getAllFaultyDevicesList);
// router.post('/auth/register', validateRegister,validate,
//   async (req, res, next) => {
//     try {
//       const result = await register(req.body.email, req.body.password);
//       res.status(201).json(result);
//     } catch (err) {
//       next(err);
//     }
//   }
// );

// router.post('/auth/login',validateLogin,validate,
//   async (req, res, next) => {
//     try {
//       const result = await login(req.body.email, req.body.password);
//       res.json(result);
//     } catch (err) {
//       next(err);
//     }
//   }
// );

// export default router;








import express from 'express';
import DeviceModel from '../models/Device.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import { createDeviceBasic, bulkUpdateServerIndexByIMEI,getDashboardSummary,getDashboardMap, updateServerIndex, getAllDevicesStatus, getDeviceStatus, getDeviceHistory, getPumpHistoryData, getAllDevicesList, onBoardDevice, updateDevice, mqttfreqControl, readConfigParam, getSingleDeviceData, removeMqttfreqControl, registerMQTTclient, registerClientCtrl, findClientCtrl, getClientDetails, getAllFaultyDevicesList, getDevices, deleteDevice } from '../controllers/deviceController.js';
import { register, login } from '../controllers/authController.js';
import { validateRegister, validateLogin, validate } from '../middlewares/validationMiddleware.js';
import { getAllMqttDevice, getMqttDeviceData, setFrequnecyToDevice } from '../controllers/mqttrealtimeController.js';
// import clientRegister from '../models/clientRegister.js';






const router = express.Router();
router.get(
    "/dashboard-summary",
    authMiddleware,
    getDashboardSummary
);
router.get(
   "/dashboard-map",
   authMiddleware,
   getDashboardMap
);
router.post("/create-basic", createDeviceBasic);
router.post("/update-server-index", updateServerIndex);
router.post("/bulk-update-serverindex-imei", bulkUpdateServerIndexByIMEI);

router.post('/mqtt-device/set-frequency', setFrequnecyToDevice)
router.post('/devices-onboard', onBoardDevice)
// router.post('/assign-device', assignDevice)
router.post('/register-mqtt-clients', registerMQTTclient)
router.post('/register-clients', registerClientCtrl)
router.get('/find-clients/:clientCode', findClientCtrl)
router.post('/get-clients-details', getClientDetails)
router.post('/set-realtime-frequency', mqttfreqControl)
router.post('/read-config-param', readConfigParam)
router.post('/remove-realtime-frequency', removeMqttfreqControl)
router.get('/mqtt-device/:imei', getMqttDeviceData);
router.get('/mqtt-device/all', getAllMqttDevice);
router.get('/devices', authMiddleware, getAllDevicesStatus);
router.get('/devices-list', getAllDevicesList);
router.get('/devices/:imei', getDeviceStatus);
router.get('/single-devices/:imei', getSingleDeviceData);
router.get('/devices/:imei/history', getDeviceHistory);
router.get('/pump-history-data', getPumpHistoryData);
router.get('/faulty-devices-data', getAllFaultyDevicesList);
// router.post('/customer-register', registerCustomer);
// router.post('/customer', registerCustomer);
// router.get('/customer', getAllCustomers);
// router.get('/customer/:id', getCustomer);
// router.patch('/customer/:id', updateCustomer);
// router.delete('/customer/:id', deleteCustomer);
router.get('/get-device', authMiddleware, getDevices);
router.get('/device-status/:imei', getDeviceStatus);
router.put('/devices/:id', updateDevice);
router.delete('/devices/:id', deleteDevice);
router.post('/auth/register', validateRegister, validate,
  async (req, res, next) => {
    try {
      const result = await register(req.body.email, req.body.password);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  }
);

router.post('/auth/login', validateLogin, validate,
  async (req, res, next) => {
    try {
      const result = await login(req.body.email, req.body.password);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

router.get('/devices', authMiddleware, async (req, res, next) => {
  try {
    const { customerId } = req.query;
    const query = {};
    if (customerId) {
      query.$or = [
        { 'currentDeviceCustomer.CustomerId': customerId },
        { parentId: customerId },
        { 'currentDeviceOwner.customerId': customerId }
      ];
    }
    const devices = await DeviceModel.find(query).lean();
    return res.json(devices);
  } catch (err) {
    next(err);
  }
});

export default router;



