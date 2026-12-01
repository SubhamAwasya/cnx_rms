import 'dotenv/config';
import mqtt from 'mqtt';
const client = mqtt.connect(process.env.EMQX_URL || 'mqtt://localhost:1883'); // Replace with your MQTT broker URL
// const client = mqtt.connect('mqtt://128.185.150.50:1883'); // Replace with your MQTT broker URL

// Configuration
const HEARTBEAT_TOPIC = 'iiot-1/standalonesolarpump/861409073760192/heartbeat/pub';
const IMEI = '861409073760192'; // Fixed IMEI
const INTERVAL_MS = 1000; // Send every 1 second

// Initialize toggle state for ONLINE status
let onlineToggle = false;

// The heartbeat payload generator
let loadToggle = false;

const getHeartbeatPayload = () => {
  const now = new Date();
  const timestamp = now.toISOString().replace('T', ' ').substring(0, 19);
  
  // Toggle ONLINE status between 0 and 1
  onlineToggle = !onlineToggle;
  const onlineValue = onlineToggle ? 1 : 0;
  
  // Toggle LOAD status between 0 and 1
  loadToggle = !loadToggle;
  const loadValue = loadToggle ? 1 : 0;

  return {
    "VD": 0,
    "TIMESTAMP": timestamp,
    "MAXINDEX": 1440,
    "LOAD": loadValue,
    "INDEX": 2,
    "STINTERVAL": 1,
    "MSGID": "",
    "DATE": parseInt(now.toISOString().slice(2, 10).replace(/-/g, '')),
    "IMEI": IMEI,
    "POTP": "185723",
    "COTP": "944347",
    "GSM": 1,
    "SIM": 1,
    "NET": 1,
    "GPRS": 1,
    "RSSI": 27,
    "SD": 0,
    "ONLINE": 1,
    "GPS": 0,
    "GPSLOC": 1,
    "RF": 1,
    "RTCDATE": parseInt(now.toISOString().slice(2, 10).replace(/-/g, '')),
    "RTCTIME": parseInt(now.toISOString().slice(11, 19).replace(/:/g, '')),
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

function generateRandomPayload() {
  const now = new Date();
  const timestamp = now.toISOString().replace('T', ' ').substring(0, 19);
  
  // Generate random values within realistic ranges
  const randomBetween = (min, max, decimals = 2) => 
    (Math.random() * (max - min) + min).toFixed(decimals);
  
  const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  
  return {
    VD: randomInt(0, 1).toString(),
    TIMESTAMP: timestamp,
    MAXINDEX: 720,
    INDEX: randomInt(1, 720),
    LOAD: randomInt(0, 100).toString(),
    STINTERVAL: 2,
    MSGID: "",
    DATE: parseInt(now.toISOString().slice(2, 10).replace(/-/g, '')),
    IMEI: IMEI,
    ASN_11: "00-0000-0-00-00-00-0",
    POTP: randomInt(100000, 999999).toString(),
    COTP: randomInt(100000, 999999).toString(),
    PRUNST1: randomInt(0, 1).toString(),
    POPFREQ1: randomBetween(45, 55),
    POPI1: randomBetween(0, 10),
    POPV1: randomBetween(200, 250),
    POPKW1: randomBetween(0, 50),
    PDC1V1: randomBetween(200, 250),
    PDC1I1: randomBetween(0, 10),
    PDKWH1: randomBetween(0, 1000),
    PTOTKWH1: randomBetween(0, 10000),
    POPFLW1: randomBetween(0, 100),
    POPDWD1: randomBetween(0, 100),
    POPTOTWD1: randomBetween(0, 1000, 6),
    PDHR1: randomBetween(0, 24),
    PTOTHR1: randomBetween(0, 10000),
    SLAT: randomBetween(22.62, 22.63, 6),
    SLONG: randomBetween(75.57, 75.58, 6),
    SMAINVER: "0.00",
    SM66VER: "1.00",
    SRPM: randomBetween(0, 3000),
    SFLTBIT: "0.00",
    SINVTEMP: randomBetween(20, 50),
    SHSTEMP: randomBetween(20, 50),
    SSIGSTR: randomBetween(5, 20),
    SGRIDVOLT: randomBetween(200, 250),
    SGRIDCURR: randomBetween(0, 10),
    SDN_11: "00-0000-0-00-00-00-0",
    REMARK: ""
  };
}

function startSimulator() {
  client.on('connect', () => {
    console.log('Connected to MQTT broker');
    
    setInterval(() => {
      // Get fresh payload with updated values
      const heartbeatPayload = getHeartbeatPayload();
      
      // Publish heartbeat
      client.publish(HEARTBEAT_TOPIC, JSON.stringify(heartbeatPayload), { qos: 1 }, (err) => {
        if (err) {
          console.error('Heartbeat publish error:', err);
        } else {
          console.log('----------------------------------');
          console.log('Published heartbeat payload:');
          console.log(`IMEI: ${heartbeatPayload.IMEI}, TIMESTAMP: ${heartbeatPayload.TIMESTAMP}`);
          console.log(`ONLINE: ${heartbeatPayload.ONLINE}, LOAD: ${heartbeatPayload.LOAD}`);
          console.log(`Location: ${heartbeatPayload.LAT}, ${heartbeatPayload.LONG}`);
          console.log(`GSM: ${heartbeatPayload.GSM}, RSSI: ${heartbeatPayload.RSSI}`);
          console.log('----------------------------------');
        }
      });

      // Keep the data publishing if still needed
      const payload = generateRandomPayload();
    //   client.publish(DATA_TOPIC, JSON.stringify(payload), { qos: 1 }, (err) => {
    //     if (err) {
    //       console.error('Data publish error:', err);
    //     }
    //   });
    }, INTERVAL_MS);
  });

  client.on('error', (err) => {
    console.error('MQTT error:', err);
  });
}

// Start the simulator
startSimulator();