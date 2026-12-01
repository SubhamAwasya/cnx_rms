import 'dotenv/config';
import mqtt from 'mqtt';
import chalk from 'chalk';

// ==========================================
// 1. SIMULATOR CONFIGURATION (Edit Here)
// ==========================================
const CONFIG = {
  brokerUrl: process.env.EMQX_URL || 'mqtt://localhost:1883',
  imei: '861409073760310',
  serialNo: 'N00000000000',

  intervals: {
    heartbeatMs: 5000,
    dataMs: 2000,
  },

  status: {
    online: 1,         // 1 = Online, 0 = Offline
    load: 1,           // 1 = Live/Running, 0 = Offline/Stopped
    ist: '1.00',       // Inverter status
    randomFault5: true, // true = random from FAULT_CODES, false = use fixedFault5
    fixedFault5: 0,
  },

  location: {
    lat: '18.5913',
    lng: '73.7389',
  },

  signal: {
    gsm: 1,
    sim: 1,
    net: 1,
    gprs: 1,
    rssi: 27,
  },

  // Telemetry simulation ranges [min, max]
  ranges: {
    dcv1: [200, 450],
    dci1: [1, 15],
    vn: [215, 245],
    curr: [1, 15],
    tkwh: [0, 50],
    ton: [0, 12],
    lkwh: [100, 5000],
    lon: [100, 5000],
    temp: [25, 55],
    freq: [49.8, 50.2],
    pf: [0.95, 1.0],
    rpow: [0, 1],
    cmgenen: [50, 1000],
  },
};

// ==========================================
// 2. TOPICS & FAULT CODES
// ==========================================
const TOPICS = {
  heartbeat: `rtsg-1/ongridrooftop/${CONFIG.imei}/heartbeat/pub`,
  ondemand: `rtsg-1/ongridrooftop/${CONFIG.imei}/ondemand/pub`,
  data: `rtsg-1/ongridrooftop/${CONFIG.imei}/data/pub`,
};

const FAULT_CODES = [
  0, 1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024,
  2048, 4096, 8192, 16384, 32768, 65536, 131072, 262144,
  524288, 1048576, 2097152,
];

// const FAULT_CODES = [
//   1,
// ];

// ==========================================
// 3. HELPERS
// ==========================================
const pad = (n) => String(n).padStart(2, '0');

const randomNum = ([min, max], decimals = 2) =>
  Number((Math.random() * (max - min) + min).toFixed(decimals));

const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const getCurrentTimestamp = () => {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
};

const getCompactDate = (now = new Date()) =>
  parseInt(
    `${String(now.getFullYear()).slice(-2)}${pad(now.getMonth() + 1)}${pad(now.getDate())}`,
    10
  );

const getCompactTime = (now = new Date()) =>
  parseInt(`${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`, 10);

// ==========================================
// 4. PAYLOAD BUILDERS
// ==========================================
const getHeartbeatPayload = () => {
  const now = new Date();
  const dateNum = getCompactDate(now);

  return {
    VD: 0,
    TIMESTAMP: getCurrentTimestamp(),
    MAXINDEX: 1440,
    LOAD: CONFIG.status.load,
    INDEX: 2,
    STINTERVAL: 1,
    MSGID: '',
    DATE: dateNum,
    IMEI: CONFIG.imei,
    POTP: '185723',
    COTP: '944347',
    GSM: CONFIG.signal.gsm,
    SIM: CONFIG.signal.sim,
    NET: CONFIG.signal.net,
    GPRS: CONFIG.signal.gprs,
    RSSI: CONFIG.signal.rssi,
    SD: 0,
    ONLINE: CONFIG.status.online,
    GPS: 0,
    GPSLOC: 1,
    RF: 1,
    RTCDATE: dateNum,
    RTCTIME: getCompactTime(now),
    TEMP: '0.00',
    LAT: CONFIG.location.lat,
    LONG: CONFIG.location.lng,
    SIMSLOT: 1,
    SIMCHNGCNT: 15,
    FLASH: 1,
    BATTST: 0,
    VBATT: 0,
    PST: 1,
  };
};

const generateDataPayload = () => {
  const { ranges, status } = CONFIG;
  const dcv1 = randomNum(ranges.dcv1);
  const dci1 = randomNum(ranges.dci1);
  const dckw1 = Number(((dcv1 * dci1) / 1000).toFixed(2));
  const vn = randomNum(ranges.vn);
  const curr = randomNum(ranges.curr);
  const pow = Number(((vn * curr) / 1000).toFixed(2));
  const fault5 = status.randomFault5
    ? FAULT_CODES[randomInt(0, FAULT_CODES.length - 1)]
    : status.fixedFault5;

  return {
    VD: 5,
    TIMESTAMP: getCurrentTimestamp(),
    MAXINDEX: 1440,
    INDEX: randomInt(1, 1440),
    LOAD: status.load,
    STINTERVAL: 1,
    MSGID: CONFIG.imei,
    DATE: getCompactDate(),
    IMEI: CONFIG.imei,
    ASN_31: CONFIG.serialNo,
    IST: status.ist,
    DCV1: dcv1,
    DCI1: dci1,
    DCKW1: dckw1,
    VN: vn,
    I: curr,
    POW: pow,
    TKWH: randomNum(ranges.tkwh),
    TON: randomNum(ranges.ton),
    LKWH: randomNum(ranges.lkwh),
    LON: randomNum(ranges.lon),
    TEMP: randomNum(ranges.temp),
    FREQ: randomNum(ranges.freq),
    PF: randomNum(ranges.pf),
    APOW: pow,
    RPOW: randomNum(ranges.rpow),
    FT1: 1,
    FT2: 2,
    FT3: 3,
    FT4: 4,
    FT5: fault5,
    CMGENEN: randomNum(ranges.cmgenen),
    CGRIDVOL: vn,
    CGRIDCUR: curr,
    CGRIDPOW: pow,
    CGRIDFREQ: randomNum(ranges.freq),
  };
};

// ==========================================
// 5. MQTT PUBLISHERS & LIFECYCLE
// ==========================================
const client = mqtt.connect(CONFIG.brokerUrl);

const fmt = (val, width = 6) => Number(val).toFixed(2).padStart(width, ' ');

const publishHeartbeat = () => {
  const payload = getHeartbeatPayload();

  client.publish(TOPICS.heartbeat, JSON.stringify(payload), { qos: 1 }, (err) => {
    if (err) {
      console.error(chalk.red('[HEARTBEAT ERROR]'), err.message || err);
      return;
    }
    const time = payload.TIMESTAMP.slice(11);
    const onlineTag = payload.ONLINE ? chalk.green('ONLINE:1') : chalk.red('ONLINE:0');
    const loadTag = payload.LOAD ? chalk.green('LOAD:1') : chalk.yellow('LOAD:0');
    console.log(
      `${chalk.cyan('● HEARTBEAT')} ${chalk.gray(time)} | ${onlineTag} ${loadTag} | RSSI ${payload.RSSI} | (${payload.LAT}, ${payload.LONG})\n`
    );
  });
};

const publishData = () => {
  const payload = generateDataPayload();
  const raw = JSON.stringify(payload);

  client.publish(TOPICS.ondemand, raw, { qos: 1 });
  client.publish(TOPICS.data, raw, { qos: 1 }, (err) => {
    if (err) {
      console.error(chalk.red('[DATA ERROR]'), err.message || err);
      return;
    }
    const time = payload.TIMESTAMP.slice(11);
    const faultTag = payload.FT5
      ? chalk.bgRed.white(` FT5:${payload.FT5} `)
      : chalk.green('FT5:0');
    const istTag = Number(payload.IST) ? chalk.green(`IST:${payload.IST}`) : chalk.yellow(`IST:${payload.IST}`);

    console.log(`${chalk.magenta('◆ DATA')} ${chalk.gray(time)} | ${istTag} | LOAD:${payload.LOAD} | ${faultTag} | TEMP:${fmt(payload.TEMP, 5)}°C`);
    console.log(`  ${chalk.gray('├─')} ${chalk.yellow('PV    :')} ${fmt(payload.DCV1)} V | ${fmt(payload.DCI1, 5)} A | ${fmt(payload.DCKW1, 5)} kW`);
    console.log(`  ${chalk.gray('├─')} ${chalk.blue('Grid  :')} ${fmt(payload.CGRIDVOL)} V | ${fmt(payload.CGRIDCUR, 5)} A | ${fmt(payload.CGRIDPOW, 5)} kW | ${fmt(payload.CGRIDFREQ, 5)} Hz`);
    console.log(`  ${chalk.gray('└─')} ${chalk.green('Energy:')} Today ${fmt(payload.TKWH, 5)} | Mon ${fmt(payload.CMGENEN, 6)} | Total ${fmt(payload.LKWH, 7)} kWh\n`);
  });
};

const startSimulator = () => {
  client.on('connect', () => {
    console.log(chalk.bold.cyan('\n┌─── Grid Tie Simulator Started ───'));
    console.log(chalk.cyan('│'), chalk.gray('Broker   :'), CONFIG.brokerUrl);
    console.log(chalk.cyan('│'), chalk.gray('IMEI     :'), chalk.bold(CONFIG.imei));
    console.log(chalk.cyan('│'), chalk.gray('Intervals:'), `Heartbeat ${CONFIG.intervals.heartbeatMs}ms | Data ${CONFIG.intervals.dataMs}ms`);
    console.log(chalk.cyan('│'), chalk.gray('Heartbeat:'), TOPICS.heartbeat);
    console.log(chalk.cyan('│'), chalk.gray('OnDemand :'), TOPICS.ondemand);
    console.log(chalk.cyan('│'), chalk.gray('Data     :'), TOPICS.data);
    console.log(chalk.bold.cyan('└──────────────────────────────────\n'));

    publishData();
    setInterval(publishHeartbeat, CONFIG.intervals.heartbeatMs);
    setInterval(publishData, CONFIG.intervals.dataMs);
  });

  client.on('error', (err) => console.error(chalk.red('[MQTT ERROR]'), err.message || err));
  client.on('close', () => console.log(chalk.yellow('[MQTT] Disconnected from broker')));
};

process.on('SIGINT', () => {
  console.log(chalk.yellow('\n[SIMULATOR] Stopping...'));
  client.end();
  process.exit(0);
});

startSimulator();
