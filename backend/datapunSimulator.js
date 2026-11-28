import mqtt from 'mqtt';

// Configuration
// const MQTT_BROKER_URL = 'mqtt://localhost:1883'; // Replace with your MQTT broker URL
const MQTT_BROKER_URL = 'mqtt://localhost:1883'; // Replace with your MQTT broker URL
// Replace with your MQTT broker URL
const IMEI = '861409073760310'; // Fixed IMEI
const HEARTBEAT_INTERVAL_MS = 5000; // Send heartbeat every 5 seconds
const DATA_INTERVAL_MS = 2000; // Send data every 10 seconds

// Topics

// rtsg-1/ongridrooftop/861409073760310/data/pub
const HEARTBEAT_TOPIC = `rtsg-1/ongridrooftop/${IMEI}/heartbeat/pub`;
// const HEARTBEAT_TOPIC = `iiot-1/standalonesolarpump/${IMEI}/heartbeat/pub`;
const ONDEMAND_TOPIC = `rtsg-1/ongridrooftop/${IMEI}/ondemand/pub`;
const DATA_TOPIC = `rtsg-1/ongridrooftop/${IMEI}/data/pub`;

// Initialize toggle states
let onlineToggle = false;
let loadToggle = false;
let currentFaultCode = 0;

// Fault codes (0 = No Fault, plus bitmask fault codes)
const FAULT_CODES = [
  0, 1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024,
  2048, 4096, 8192, 16384, 32768, 65536, 131072, 262144,
  524288, 1048576, 2097152
];
let faultCodeIndex = 0;

// Connect to MQTT broker
const client = mqtt.connect(MQTT_BROKER_URL);

// Helper functions
const randomBetween = (min, max, decimals = 2) => 
  (Math.random() * (max - min) + min).toFixed(decimals);

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const getCurrentTimestamp = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
};

// Generate heartbeat payload
const getHeartbeatPayload = () => {
  // Toggle ONLINE status between 0 and 1
  onlineToggle = !onlineToggle;
  const onlineValue = 1;
  
  // Toggle LOAD status between 0 and 1
  loadToggle = !loadToggle;
  const loadValue = 1;

  return {
    "VD": 0,
    "TIMESTAMP": getCurrentTimestamp(),
    "MAXINDEX": 1440,
    "LOAD": loadValue,
    "INDEX": 2,
    "STINTERVAL": 1,
    "MSGID": "",
    "DATE": parseInt(new Date().toISOString().slice(2, 10).replace(/-/g, '')),
    "IMEI": IMEI,
    "POTP": "185723",
    "COTP": "944347",
    "GSM": 1,
    "SIM": 1,
    "NET": 1,
    "GPRS": 1,
    "RSSI": 27,
    "SD": 0,
    "ONLINE": onlineValue,
    "GPS": 0,
    "GPSLOC": 1,
    "RF": 1,
    "RTCDATE": parseInt(new Date().toISOString().slice(2, 10).replace(/-/g, '')),
    "RTCTIME": parseInt(new Date().toISOString().slice(11, 19).replace(/:/g, '')),
    "TEMP": "0.00",
    "LAT": "18.5913",
    "LONG": "73.7389",
    "SIMSLOT": 1,
    "SIMCHNGCNT": 15,
    "FLASH": 1,
    "BATTST": 0,
    "VBATT": 0,
    "PST": 1
  };
};

// Generate TI Inverter data payload (VD: 5)
const generateDataPayload = () => {
  const now = new Date();
  const dcv1 = Number(randomBetween(200, 450));
  const dci1 = Number(randomBetween(1, 15));
  const dckw1 = Number(((dcv1 * dci1) / 1000).toFixed(2));
  const vn = Number(randomBetween(215, 245));
  const curr = Number(randomBetween(1, 15));
  const pow = Number(((vn * curr) / 1000).toFixed(2));

  return {
    "VD": 5,
    "TIMESTAMP": getCurrentTimestamp(),
    "MAXINDEX": 1440,
    "INDEX": randomInt(1, 1440),
    "LOAD": 1,
    "STINTERVAL": 1,
    "MSGID": IMEI,
    "DATE": parseInt(now.toISOString().slice(2, 10).replace(/-/g, '')),
    "IMEI": IMEI,
    "ASN_31": "N00000000000",
    "IST": "1.00",
    "DCV1": dcv1,
    "DCI1": dci1,
    "DCKW1": dckw1,
    "VN": vn,
    "I": curr,
    "POW": pow,
    "TKWH": Number(randomBetween(0, 50)),
    "TON": Number(randomBetween(0, 12)),
    "LKWH": Number(randomBetween(100, 5000)),
    "LON": Number(randomBetween(100, 5000)),
    "TEMP": Number(randomBetween(25, 55)),
    "FREQ": Number(randomBetween(49.8, 50.2)),
    "PF": Number(randomBetween(0.95, 1.0)),
    "APOW": pow,
    "RPOW": Number(randomBetween(0, 1)),
    "FT1": 1,
    "FT2": 2,
    "FT3": 3,
    "FT4": 4,
    "FT5": FAULT_CODES[randomInt(0, FAULT_CODES.length - 1)],
    "CMGENEN": Number(randomBetween(50, 1000)),
    "CGRIDVOL": vn,
    "CGRIDCUR": curr,
    "CGRIDPOW": pow,
    "CGRIDFREQ": Number(randomBetween(49.8, 50.2))
  };
};

// Function to publish heartbeat
const publishHeartbeat = () => {
  const heartbeatPayload = getHeartbeatPayload();
  
  client.publish(HEARTBEAT_TOPIC, JSON.stringify(heartbeatPayload), { qos: 1 }, (err) => {
    if (err) {
      console.error('Heartbeat publish error:', err);
    } else {
      console.log('----------------------------------');
      console.log('Published HEARTBEAT payload:');
      console.log(`IMEI: ${heartbeatPayload.IMEI}, TIMESTAMP: ${heartbeatPayload.TIMESTAMP}`);
      console.log(`ONLINE: ${heartbeatPayload.ONLINE}, LOAD: ${heartbeatPayload.LOAD}`);
      console.log(`Location: ${heartbeatPayload.LAT}, ${heartbeatPayload.LONG}`);
      console.log(`GSM: ${heartbeatPayload.GSM}, RSSI: ${heartbeatPayload.RSSI}`);
      console.log('----------------------------------');
    }
  });
};

// Function to publish TI Inverter data frame
const publishData = () => {
  const dataPayload = generateDataPayload();

  client.publish(ONDEMAND_TOPIC, JSON.stringify(dataPayload), { qos: 1 });
  client.publish(DATA_TOPIC, JSON.stringify(dataPayload), { qos: 1 }, (err) => {
    if (err) {
      console.error('Data publish error:', err);
    } else {
      console.log('==================================');
      console.log('Published TI Inverter DATA payload:');
      console.log(`IMEI: ${dataPayload.IMEI}, TIMESTAMP: ${dataPayload.TIMESTAMP}`);
      console.log(`VD: ${dataPayload.VD}, IST: ${dataPayload.IST}, FREQ: ${dataPayload.FREQ} Hz`);
      console.log(`DC: ${dataPayload.DCV1} V, ${dataPayload.DCI1} A, ${dataPayload.DCKW1} kW`);
      console.log(`AC: ${dataPayload.VN} V, ${dataPayload.I} A, POW: ${dataPayload.POW} kW`);
      console.log(`Energy: Today ${dataPayload.TKWH} kWh, Lifetime ${dataPayload.LKWH} kWh`);
      console.log('==================================');
    }
  });
};

// Start the simulator
const startSimulator = () => {
  client.on('connect', () => {
    console.log('Connected to MQTT broker');
    console.log(`Using IMEI: ${IMEI}`);
    console.log('Heartbeat topic:', HEARTBEAT_TOPIC);
    console.log('Data topic:', DATA_TOPIC);
    console.log('Fault codes to cycle through:', FAULT_CODES.join(', '));
    console.log('Starting simulation...\n');
    
    // Publish initial messages
    // publishHeartbeat();
    publishData();
    
    // Set up intervals for continuous publishing
    setInterval(publishHeartbeat, HEARTBEAT_INTERVAL_MS);
    setInterval(publishData, DATA_INTERVAL_MS);
  });

  client.on('error', (err) => {
    console.error('MQTT connection error:', err);
  });

  client.on('close', () => {
    console.log('Disconnected from MQTT broker');
  });
};

// Handle process termination
process.on('SIGINT', () => {
  console.log('\nStopping simulator...');
  client.end();
  process.exit(0);
});

// Start the simulator
startSimulator();