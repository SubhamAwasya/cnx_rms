import "dotenv/config";
import mqtt from "mqtt";

const MQTT_BROKER = process.env.EMQX_URL || 'mqtt://localhost:1883';
const PUB_TOPIC = 'iiot-1/standalonesolarpump/861409073760192/config/pub';
const SUB_TOPIC = 'iiot-1/standalonesolarpump/861409073760192/config/sub';

// Connect to MQTT broker
const client = mqtt.connect(MQTT_BROKER);

client.on('connect', () => {
  console.log(`Connected to MQTT broker at ${MQTT_BROKER}`);
  console.log(`Subscribed to topic: ${SUB_TOPIC}`);
  console.log(`Will publish to topic: ${PUB_TOPIC}`);
  console.log('Press Ctrl+C to stop...');

  // Subscribe to the topic
  client.subscribe(SUB_TOPIC, (err) => {
    if (err) {
      console.error('Subscription error:', err);
    }
  });
});

client.on('message', (topic, message) => {
  if (topic === SUB_TOPIC) {
    try {
      const receivedMsg = JSON.parse(message.toString());
      console.log(`Received message on ${SUB_TOPIC}:`, receivedMsg);
      
      // Generate and publish response based on received message
      const response = generateDynamicResponse(receivedMsg);
      client.publish(PUB_TOPIC, JSON.stringify(response));
      console.log(`Published response:`, response);
    } catch (err) {
      console.error('Error parsing received message:', err);
    }
  }
});

client.on('error', (err) => {
  console.error('MQTT error:', err);
});

function generateDynamicResponse(receivedMsg) {
  // Create a copy of the received message
  const response = {...receivedMsg};
  
  // Update timestamp to current time if it exists
  if (response.timestamp) {
    response.timestamp = new Date().toISOString();
  }
  
  // For each numeric field (where value is a number), randomize between 0, 1, or 2
  Object.keys(response).forEach(key => {
    if (typeof response[key] === 'number') {
      response[key] = Math.floor(Math.random() * 3); // 0, 1, or 2
    }
  });
  
  return response;
}

// Handle shutdown
process.on('SIGINT', () => {
  client.end();
  console.log('\nClient stopped');
  process.exit();
});