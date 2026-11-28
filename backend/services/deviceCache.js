import Device from '../models/Device.js';

let cachedDevices = [];
let lastCacheUpdate = null;

export const refreshDeviceCache = async () => {
  try {
    cachedDevices = await Device.find().select('imei -_id');
    lastCacheUpdate = new Date();
    console.log(`Device cache refreshed at ${lastCacheUpdate}`);
    return true;
  } catch (error) {
    console.error('Failed to refresh device cache:', error);
    return false;
  }
};

export const getCachedDevices = () => ({
  devices: cachedDevices.map(d => d.imei),
  lastUpdated: lastCacheUpdate
});

// Initialize cache on startup
refreshDeviceCache();