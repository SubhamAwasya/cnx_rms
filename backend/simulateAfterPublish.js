import "dotenv/config";
import mqtt from "mqtt";

// Configuration
const MQTT_BROKER_URL = process.env.EMQX_URL || 'mqtt://localhost:1883';
// const MQTT_BROKER_URL = 'mqtt://127.0.0.1:1883';
// const MQTT_BROKER_URL = 'mqtt://128.185.150.50:1883';
const IMEI = '861409073760192';
const PUBLISH_INTERVAL = 3000; // 3 seconds

// Connect to MQTT
const client = mqtt.connect(MQTT_BROKER_URL);

client.on('connect', () => {
  console.log('Connected to MQTT broker');
  startPumpSimulation();
});

client.on('error', (err) => {
  console.error('MQTT error:', err);
});

function generatePumpValues(imei) {
  const now = new Date();
  const isDaytime = now.getHours() >= 6 && now.getHours() < 18;
  const isRunning = Math.random() > 0.3; // 70% chance of being running
  
  // Base values that change based on pump state
  const baseValues = {
    running: isRunning,
    daytime: isDaytime,
    load: isRunning ? '1' : '0',
    popv1: isRunning ? (220 + Math.random() * 20) : 0,
    fltbit: isRunning ? (220 + Math.random() * 20) : 0,
    popi1: isRunning ? (2 + Math.random() * 3) : 0,
    rpm: isRunning ? (800 + Math.random() * 700) : 0,
    temp: isRunning ? (30 + Math.random() * 15) : (25 + Math.random() * 5)
  };

  const faultValues = [1,2,4,8,16,32,64,128,256,512,1024];

  return {
    VD: "1",
    TIMESTAMP: now.toISOString().replace('T', ' ').substring(0, 19),
    MAXINDEX: 720,
    INDEX: Math.floor(Math.random() * 720) + 1,
    LOAD: baseValues.load,
    STINTERVAL: 2,
    MSGID: Math.floor(Math.random() * 1000).toString(),
    DATE: parseInt(`${now.getFullYear().toString().substring(2)}${(now.getMonth()+1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}`),
    IMEI: imei,
    ASN_11: "00-0000-0-00-00-00-0",
    POTP: (100000 + Math.floor(Math.random() * 900000)).toString(),
    COTP: (100000 + Math.floor(Math.random() * 900000)).toString(),
    PRUNST1: baseValues.running ? "1" : "0",
    POPFREQ1: baseValues.running ? (50 + Math.random() * 5).toFixed(2) : "0.00",
    POPI1: baseValues.popi1.toFixed(2),
    CFLTBIT: faultValues[Math.floor(Math.random() * faultValues.length)],
    POPV1: baseValues.popv1.toFixed(2),
    POPKW1: baseValues.running ? (baseValues.popv1 * baseValues.popi1 / 1000).toFixed(2) : "0.00",
    PDC1V1: baseValues.running ? (24 + Math.random() * 5).toFixed(2) : "0.00",
    PDC1I1: baseValues.running ? (5 + Math.random() * 3).toFixed(2) : "0.00",
    PDKWH1: baseValues.running ? (Math.random() * 10).toFixed(2) : "0.00",
    PTOTKWH1: (100 + Math.random() * 900).toFixed(2),
    POPFLW1: baseValues.running ? (10 + Math.random() * 20).toFixed(2) : "0.00",
    POPDWD1: "0.00",
    POPTOTWD1: (Math.random() * 1000).toFixed(6),
    PDHR1: baseValues.running ? (Math.random() * 24).toFixed(2) : "0.00",
    PTOTHR1: (100 + Math.random() * 5000).toFixed(2),
    SLAT: (22.626606 + (Math.random() * 0.01 - 0.005)).toFixed(6),
    SLONG: (75.579127 + (Math.random() * 0.01 - 0.005)).toFixed(6),
    SMAINVER: "1.00",
    SM66VER: "1.00",
    SRPM: baseValues.rpm.toFixed(2),
    SFLTBIT: "0.00",
    SINVTEMP: baseValues.temp.toFixed(2),
    SHSTEMP: (baseValues.temp - 5 + Math.random() * 3).toFixed(2),
    SSIGSTR: (15 + Math.random() * 10).toFixed(2),
    SGRIDVOLT: "0.00",
    SGRIDCURR: "0.00",
    SDN_11: "00-0000-0-00-00-00-0",
    REMARK: baseValues.running ? "" : "Pump idle"
  };
}

function startPumpSimulation() {
  const intervalId = setInterval(() => {
    const simulatedData = generatePumpValues(IMEI);
    
    // Publish to MQTT
    //for live data
    // const topic = `iiot-1/standalonesolarpump/${IMEI}/ondemand/pub`;

    // for pumphistory simulator
    const topic = `iiot-1/standalonesolarpump/${IMEI}/data/pub`;
    
    client.publish(topic, JSON.stringify(simulatedData), { qos: 1 }, (err) => {
      if (err) {
        console.error('MQTT publish error:', err);
      } else {
        console.log(`Published to ${topic}`);
      }
    });
    
    console.log('Simulated pump data:', simulatedData);
  }, PUBLISH_INTERVAL);

  // Handle process termination
  process.on('SIGINT', () => {
    clearInterval(intervalId);
    client.end();
    console.log('Simulation stopped');
    process.exit();
  });
}

console.log('Pump simulator started. Press Ctrl+C to stop.');

