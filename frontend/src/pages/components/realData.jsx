import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Divider,
  Grid,
  Card,
  CardContent,
  LinearProgress,
  CircularProgress,
} from '@mui/material';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import axios from 'axios';
import { format } from 'date-fns';
import 'leaflet/dist/leaflet.css';

const RealTimeDeviceData = () => {
  const baseURL = import.meta.env.VITE_APP_DEVSERVER === 'true' 
    ? 'http://128.185.150.51:8003/api' 
    : 'http://localhost:8003/api';
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [pumpData, setPumpData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ws, setWs] = useState(null);
  const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]); // Default to India center

  // Fetch initial device data
  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const response = await axios.get(`${baseURL}/devices`);
        console.log("response-->",response)
        setDevices(response.data);
        if (response.data.length > 0) {
          setSelectedDevice(response.data[0]);
          fetchDeviceHistory(response.data[0].imei);
        }
      } catch (error) {
        console.error('Error fetching devices:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDevices();
  }, []);

  // Setup WebSocket connection
  useEffect(() => {
    const websocket = new WebSocket(`ws://${window.location.hostname}:8003`);

    websocket.onopen = () => {
      console.log('WebSocket connected');
    };

    websocket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      
      if (message.type === 'device-status') {
        setDevices(prevDevices => 
          prevDevices.map(device => 
            device.imei === message.data.imei ? 
            { ...device, ...message.data } : 
            device
          )
        );
      }

      if (message.type === 'pump-data' && selectedDevice?.imei === message.data.imei) {
        setPumpData(prev => [message.data, ...prev.slice(0, 99)]);
      }
    };

    websocket.onclose = () => {
      console.log('WebSocket disconnected');
    };

    setWs(websocket);

    return () => {
      websocket.close();
    };
  }, [selectedDevice]);

  // Fetch device history
  const fetchDeviceHistory = async (imei) => {
    try {
      const response = await axios.get(`${baseURL}/devices/${imei}/history?limit=50`);
      setPumpData(response.data);
      
      // Update map center if device has location
      const device = devices.find(d => d.imei === imei);
      if (device?.location?.coordinates) {
        setMapCenter([device.location.coordinates[1], device.location.coordinates[0]]);
      }
    } catch (error) {
      console.error('Error fetching device history:', error);
    }
  };

  
  

  const formatDate = (dateString) => {
    return format(new Date(dateString), 'dd/MM/yyyy HH:mm:ss');
  };

  const getLatestData = () => {
    return pumpData.length > 0 ? pumpData[0] : null;
  };

  const latestData = getLatestData();

  const metrics = [
    { key: 'popv1', label: 'PV VOLTAGE', unit: 'V', color: 'primary.main' },
    { key: 'popi1', label: 'PV CURRENT', unit: 'A', color: 'secondary.main' },
    { key: 'popkw1', label: 'POWER', unit: 'kW', color: 'info.main' },
    { key: 'pdkwh1', label: 'DAILY ENERGY', unit: 'kWh', color: 'warning.main' },
    { key: 'ptotkwh1', label: 'TOTAL ENERGY', unit: 'kWh', color: 'error.main' },
    { key: 'popflw1', label: 'WATER FLOW', unit: 'LPM', color: 'success.main' },
    { key: 'rpm', label: 'MOTOR RPM', unit: 'RPM', color: 'primary.main' },
    { key: 'cinvtemp', label: 'INVERTER TEMP', unit: '°C', color: 'secondary.main' },
    { key: 'hstemp', label: 'HEAT SINK TEMP', unit: '°C', color: 'info.main' },
    { key: 'sigstr', label: 'SIGNAL STRENGTH', unit: '%', color: 'warning.main' },
    { key: 'gridvolt', label: 'GRID VOLTAGE', unit: 'V', color: 'error.main' },
    { key: 'gridcurr', label: 'GRID CURRENT', unit: 'A', color: 'success.main' },
  ];

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  console.log("pumpData-->",pumpData);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, p: 3 }}>
      <hr />
      {/* Device Details */}
      {selectedDevice && (
        <>
          <Typography variant="h5" sx={{ mt: 2,color:"white" }}>
            {selectedDevice.imei} - Details
          </Typography>
          
          {/* Status Cards */}
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    DEVICE STATUS
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box sx={{
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      backgroundColor: selectedDevice.colorStatus === 'green' ? 'success.main' :
                                      selectedDevice.colorStatus === 'blue' ? 'primary.main' :
                                      selectedDevice.colorStatus === 'red' ? 'error.main' :
                                      selectedDevice.colorStatus === 'orange' ? 'warning.main' :
                                      selectedDevice.colorStatus === 'grey' ? 'text.disabled' : 'divider',
                      mr: 2
                    }} />
                    <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                      {selectedDevice.status.toUpperCase()}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    SIGNAL STRENGTH
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="h5" sx={{ fontWeight: 'bold', mr: 1 }}>
                      {selectedDevice.rssi}
                    </Typography>
                    <Typography variant="body1">
                      dBm
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={Math.min(100, selectedDevice.rssi + 100)} 
                    sx={{ mt: 1, height: 8 }} 
                  />
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    LAST UPDATE
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {formatDate(selectedDevice.lastHeartbeat)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
          
          {/* Metrics Grid */}
          <Grid container spacing={2} sx={{ mt: 1 }}>
            {metrics.map((metric, index) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
                <Card>
                  <CardContent>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      {metric.label}
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                      {latestData ? latestData[metric.key] || 'N/A' : 'N/A'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {metric.unit}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
          
          {/* Data Chart */}
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Energy Production (Last 50 readings)
              </Typography>
              <Box sx={{ height: 400 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={pumpData.slice().reverse()}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="timestamp" 
                      tickFormatter={(value) => format(new Date(value), 'HH:mm')}
                    />
                    <YAxis />
                    <Tooltip 
                      labelFormatter={(value) => format(new Date(value), 'PPpp')}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="ptotkwh1" 
                      stroke="#8884d8" 
                      fill="#8884d8" 
                      fillOpacity={0.2} 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
};

export default RealTimeDeviceData;