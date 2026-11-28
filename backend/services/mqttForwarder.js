// backend/services/mqttForwarder.js
import mqtt from 'mqtt';
import Tps from '../models/TpsData.js';
import logger from '../logger.js';

class MqttForwarder {
  constructor() {
    this.clients = new Map(); // key: `${host}:${port}:${clientId}`
    this.tpsCache = new Map(); // key: imei -> [tpsDocs]
    this.cacheTtlMs = 60 * 1000; // 60s
    this.lastCacheLoad = 0;
  }

  async init() {
    await this.refreshCache();
    // periodic refresh
    this._timer = setInterval(() => this.refreshCache().catch(e => logger.warn('tps cache refresh failed', e)), this.cacheTtlMs);
    logger.info('mqttForwarder initialized');
  }

  async refreshCache() {
    const now = Date.now();
    if (now - this.lastCacheLoad < this.cacheTtlMs) return;
    const all = await Tps.find().lean();
    this.tpsCache.clear();
    for (const t of all) {
      const key = String(t.imei1 || '').trim();
      if (!key) continue;
      if (!this.tpsCache.has(key)) this.tpsCache.set(key, []);
      this.tpsCache.get(key).push(t);
    }
    this.lastCacheLoad = now;
    logger.info(`mqttForwarder cache loaded (${this.tpsCache.size} imeis)`);
  }

  // get TPS records for imei
  getTpsForImei(imei) {
    if (!imei) return [];
    return this.tpsCache.get(String(imei).trim()) || [];
  }

  // build unique key for connection
  _clientKey(host, port, clientId) {
    return `${host}:${port}:${clientId}`;
  }

  // create or reuse mqtt client connected to target TPS broker
  getOrCreateClientFor(tps) {
    const host = tps.host1;
    const port = tps.port1;
    const clientID = tps.clientID1 || `forwarder_${Math.random().toString(36).slice(2,8)}`;
    const key = this._clientKey(host, port, clientID);
    if (this.clients.has(key)) return this.clients.get(key);

    // determine protocol
    const protocol = Number(port) === 8883 ? 'mqtts' : 'mqtt';
    const url = `${protocol}://${host}:${port}`;

    const opts = {
      clientId: clientID,
      username: tps.username1,
      password: tps.password1,
      connectTimeout: 10_000,
      keepalive: 30,
      reconnectPeriod: 5000,
      // Do not auto-fail -- let the client handle reconnects
      // For tls you may want to pass ca/cert options here in production
      rejectUnauthorized: false // caution: for self-signed; remove for production with valid CA
    };

    const client = mqtt.connect(url, opts);

    client.once('connect', () => logger.info(`mqttForwarder connected -> ${key}`));
    client.on('reconnect', () => logger.debug(`mqttForwarder reconnect -> ${key}`));
    client.on('error', (err) => logger.warn(`mqttForwarder error ${key}`, err.message || err));
    client.on('close', () => logger.info(`mqttForwarder closed -> ${key}`));

    this.clients.set(key, client);
    return client;
  }

  // publish payload to all TPS brokers for imei
  async forwardMessage(imei, incomingTopic, payload) {
    try {
      // ensure fresh cache
      await this.refreshCache();

      const tpsList = this.getTpsForImei(imei);
      if (!tpsList || tpsList.length === 0) {
        // no TPS entries — do nothing (primary only)
        logger.debug(`mqttForwarder: no TPS for imei ${imei}, skip forwarding`);
        return;
      }

      // choose publish topic: use incomingTopic or fallback to devices/<imei>/data
      const publishTopic = incomingTopic || `iiot-1/standalonesolarpump/${imei}/data/pub`;
      const payloadStr = typeof payload === 'string' ? payload : JSON.stringify(payload);

      for (const tps of tpsList) {
        try {
          const client = this.getOrCreateClientFor(tps);
          // non-blocking publish with callback to log errors
          client.publish(publishTopic, payloadStr, { qos: 0, retain: false }, (err) => {
            if (err) {
              logger.error(`mqttForwarder publish error to ${tps.host1}:${tps.port1} for imei ${imei}`, err.message || err);
            } else {
              logger.info(`mqttForwarder forwarded -> ${tps.host1}:${tps.port1} (imei:${imei}) topic:${publishTopic}`);
            }
          });
        } catch (err) {
          logger.error('mqttForwarder per-tps publish error', err.message || err);
        }
      }
    } catch (err) {
      logger.error('mqttForwarder.forwardMessage failed', err.message || err);
    }
  }

  async closeAll() {
    try {
      clearInterval(this._timer);
      for (const [k, client] of this.clients.entries()) {
        try { client.end(true); } catch (e) { /* ignore */ }
      }
      this.clients.clear();
      logger.info('mqttForwarder closed all clients');
    } catch (e) {
      logger.warn('mqttForwarder.closeAll error', e);
    }
  }
}

export default new MqttForwarder();



