// mqttConsumerManager.js

import MQTTConsumer from './mqttConsumer.js';

let mqttConsumerInstance = null;

export function getMQTTConsumerInstance() {
  if (!mqttConsumerInstance) {
    mqttConsumerInstance = new MQTTConsumer();
    console.log('Created new MQTTConsumer instance');
  }
  return mqttConsumerInstance;
}

export function initializeMQTTConsumer(server) {
  const instance = getMQTTConsumerInstance();
  instance.init(server);
  return instance;
}


