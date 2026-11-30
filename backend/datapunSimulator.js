import mqtt from 'mqtt';

// Configuration
// const MQTT_BROKER_URL = 'mqtt://localhost:1883'; // Replace with your MQTT broker URL
const MQTT_BROKER_URL = 'mqtt://localhost:1883'; // Replace with your MQTT broker URL
// Replace with your MQTT broker URL
// const IMEI = '92394783949481752'; // Fixed IMEI
const IMEI = '861409073760310'; // Fixed IMEI
const HEARTBEAT_INTERVAL_MS = 5000; // Send heartbeat every 5 seconds
const DATA_INTERVAL_MS = 2000; // Send data every 10 seconds

// Topics
const HEARTBEAT_TOPIC = `iiot-1/standalonesolarpump/${IMEI}/heartbeat/pub`;
const DATA_TOPIC = `iiot-1/standalonesolarpump/${IMEI}/data/pub`;

// Initialize toggle states
let onlineToggle = false;
let loadToggle = false;
let currentFaultCode = 1;

// Fault codes to cycle through
const FAULT_CODES = [ 1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024];
let faultCodeIndex = 0;

// Connect to MQTT broker
const client = mqtt.connect(MQTT_BROKER_URL);

// Helper functions
const randomBetween = (min, max, decimals = 2) => 
  (Math.random() * (max - min) + min).toFixed(decimals);

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const getCurrentTimestamp = () => {
  const now = new Date();
  return now.toISOString().replace('T', ' ').substring(0, 19);
};

// Generate heartbeat payload
const getHeartbeatPayload = () => {
  // Toggle ONLINE status between 0 and 1
  onlineToggle = !onlineToggle;
  const onlineValue = onlineToggle ? 1 : 0;
  
  // Toggle LOAD status between 0 and 1
  loadToggle = !loadToggle;
  const loadValue = loadToggle ? 1 : 0;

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

// Generate data payload with fault code
const generateDataPayload = (faultCode = 0) => {
  const now = new Date();
  
  return {
    "VD": randomInt(0, 1).toString(),
    "TIMESTAMP": getCurrentTimestamp(),
    "MAXINDEX": 720,
    "INDEX": randomInt(1, 720),
    "LOAD": randomInt(0, 100).toString(),
    "STINTERVAL": 2,
    "MSGID": "",
    "DATE": parseInt(now.toISOString().slice(2, 10).replace(/-/g, '')),
    "IMEI": IMEI,
    "ASN_11": "00-0000-0-00-00-00-0",
    "POTP": randomInt(100000, 999999).toString(),
    "COTP": randomInt(100000, 999999).toString(),
    "PRUNST1": randomInt(0, 1).toString(),
    "POPFREQ1": randomBetween(45, 55),
    "POPI1": randomBetween(0, 10),
    "POPV1": randomBetween(200, 250),
    "POPKW1": randomBetween(0, 50),
    "PDC1V1": randomBetween(200, 250),
    "PDC1I1": randomBetween(0, 10),
    "PDKWH1": randomBetween(0, 1000),
    "PTOTKWH1": randomBetween(0, 10000),
    "POPFLW1": randomBetween(0, 100),
    "POPDWD1": randomBetween(0, 100),
    "POPTOTWD1": randomBetween(0, 1000, 6),
    "PDHR1": randomBetween(0, 24),
    "PTOTHR1": randomBetween(0, 10000),
    "CLAT": randomBetween(18.59, 18.60, 6),
    "CLONG": randomBetween(73.73, 73.74, 6),
    "CMAINVER": "0.00",
    "CNXVER": "1.00",
    "CRPM": randomBetween(0, 3000),
    "FAULTCODE": faultCode,
    "SINVTEMP": randomBetween(20, 50),
    "CHSTEMP": randomBetween(20, 50),
    "CSIGSTR": randomBetween(5, 20),
    "CGRIDVOLT": randomBetween(200, 250),
    "CGRIDCURR": randomBetween(0, 10),
    "SDN_11": "00-0000-0-00-00-00-0",
    "REMARK": faultCode > 0 ? `Fault code ${faultCode} simulated` : "Normal operation"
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

// Function to publish data with current fault code
const publishData = () => {
  // Cycle through fault codes
  currentFaultCode = FAULT_CODES[faultCodeIndex];
  faultCodeIndex = (faultCodeIndex + 1) % FAULT_CODES.length;
  console.log("currentFaultCode--->",currentFaultCode);
  
  const dataPayload = generateDataPayload(currentFaultCode);
  
  client.publish(DATA_TOPIC, JSON.stringify(dataPayload), { qos: 1 }, (err) => {
    if (err) {
      console.error('Data publish error:', err);
    } else {
      console.log('==================================');
      console.log('Published DATA payload:');
      console.log(`IMEI: ${dataPayload.IMEI}, TIMESTAMP: ${dataPayload.TIMESTAMP}`);
      console.log(`FAULT CODE: ${dataPayload.FAULTCODE}, REMARK: ${dataPayload.REMARK}`);
      console.log(`Power: ${dataPayload.POPKW1} kW, Voltage: ${dataPayload.POPV1} V`);
      console.log(`Flow: ${dataPayload.POPFLW1}, RPM: ${dataPayload.CRPM}`);
      console.log(`Location: ${dataPayload.CLAT}, ${dataPayload.CLONG}`);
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