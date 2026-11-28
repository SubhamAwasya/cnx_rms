import 'dotenv/config';
import { getCachedDevices } from '../services/deviceCache.js';

export default {
  PORT: process.env.PORT || 5000,
  DEVSERVER:false,
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/solarpump',
  EMQX_URL: process.env.EMQX_URL,
  EMQX_USERNAME: process.env.EMQX_USERNAME || 'backend_service',
  EMQX_PASSWORD: process.env.EMQX_PASSWORD || 'securepassword',
  HEARTBEAT_TOPIC_PREFIX: 'iiot-1/standalonesolarpump/+/heartbeat/pub',
  DATA_TOPIC_PREFIX: 'iiot-1/standalonesolarpump/+/data/pub',
  get DEVICE_IMEIS() {
    return getCachedDevices().devices || [
      '861409073459939',
      '861409073760192'
    ];
  }
};