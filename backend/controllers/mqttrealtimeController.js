import MQTTConsumer from "../services/mqttConsumer.js";

// Create a single instance of MQTTConsumer to be used across the application
const mqttConsumer = new MQTTConsumer();

export const setFrequnecyToDevice = async (req, res) => {
  try {
    const { imei, frequency } = req.body;
    
    if (!imei || frequency === undefined) {
      return res.status(400).json({ error: 'IMEI and frequency are required' });
    }

    // Validate frequency is a number
    if (typeof frequency !== 'number' || frequency < 0) {
      return res.status(400).json({ error: 'Frequency must be a positive number' });
    }

    mqttConsumer.sendOnDemandRequest(imei, frequency);
    res.json({ 
      success: true, 
      message: `On-demand requests set to ${frequency} seconds for device ${imei}` 
    });
  } catch (error) {
    console.error('Error in setFrequencyToDevice:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMqttDeviceData = async (req, res) => {
  try {
    const { imei } = req.params;
    
    if (!imei) {
      return res.status(400).json({ error: 'IMEI is required' });
    }

    const data = mqttConsumer.getDeviceData(imei);
    if (data) {
      res.json(data);
    } else {
      res.status(404).json({ error: 'Device not found' });
    }
  } catch (error) {
    console.error('Error in getMqttDeviceData:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAllMqttDevice = async (req, res) => {
  try {
    const devices = mqttConsumer.getAllDevices();
    res.json(devices);
  } catch (error) {
    console.error('Error in getAllMqttDevices:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Initialize MQTT Consumer (call this when starting your application)
export const initializeMqttService = (server) => {
  mqttConsumer.init(server);
};