import React, { useState, useEffect } from 'react';
import {
    Grid, Paper, Typography, Box,
    Button,
    Stack,
    CircularProgress
} from '@mui/material';
import { Line } from 'react-chartjs-2';
import axios from 'axios';
import {
    Chart as ChartJS,
    LineElement,
    CategoryScale,
    LinearScale,
    PointElement,
    Tooltip,
    Legend
} from 'chart.js';

import * as XLSX from 'xlsx';
import { SaveAlt as SaveAltIcon } from '@mui/icons-material';
import { APICALLS } from '../../utility/apicall';

ChartJS.register(
    LineElement,
    CategoryScale,
    LinearScale,
    PointElement,
    Tooltip,
    Legend
);
 const baseURL = import.meta.env.VITE_APP_DEVSERVER === 'true' 
            ? 'http://128.185.150.51:8003/api' 
            : 'http://localhost:8003/api';

const SensorChart = ({ title, data, color }) => {
    // Format dates for better X-axis readability
    const formatDate = (timestamp) => {
        const date = new Date(timestamp);
        return `${date.getHours()}h`;
    };
    

    const chartData = {
        labels: data.map(item => formatDate(item.timestamp)),
        datasets: [
            {
                label: title,
                data: data.map(item => parseFloat(item.value)),
                borderColor: color,
                backgroundColor: 'rgba(0, 0, 0, 0.1)',
                tension: 0.4,
                pointRadius: 1, // Smaller points
                borderWidth: 1, // Thinner line
                pointHoverRadius: 5, // Larger on hover
            }
        ]
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            x: {
                grid: {
                    display: false,
                    color: 'rgba(255, 255, 255, 0.1)'
                },
                ticks: {
                    color: 'rgba(255, 255, 255, 0.7)',
                    maxTicksLimit: 12, // Show fewer ticks
                    callback: function (value) {
                        // Only show hour for every 6 hours
                        const hour = new Date(data[value].timestamp).getHours();
                        return hour % 6 === 0 ? `${hour}h` : '';
                    }
                }
            },
            y: {
                grid: {
                    color: 'rgba(255, 255, 255, 0.1)'
                },
                ticks: {
                    color: 'rgba(255, 255, 255, 0.7)',
                    maxTicksLimit: 6 // Fewer Y-axis ticks
                }
            }
        },
        plugins: {
            legend: {
                labels: {
                    color: 'rgba(255, 255, 255, 0.7)',
                    boxWidth: 12,
                    padding: 20
                }
            },
            tooltip: {
                callbacks: {
                    label: function (context) {
                        return `${title}: ${context.parsed.y.toFixed(2)}`;
                    },
                    title: function (context) {
                        const date = new Date(data[context[0].dataIndex].timestamp);
                        return date.toLocaleString();
                    }
                }
            }
        },
        interaction: {
            intersect: false,
            mode: 'index'
        }
    };

    return (
        <Box sx={{ height: '300px' }}>
            <Line data={chartData} options={options} />
        </Box>
    );
};

// Add this function to your component
const exportToExcel = async () => {
    try {
       
      // Option 1: Direct download from backend
      window.open(`${baseURL}/sensor-data/export`, '_blank');
      
      // OR Option 2: Client-side download (if you prefer)
      /*
      const response = await axios.get('/api/sensor-data/export', {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'sensor_data.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      */
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export data');
    }
  };

const DashboardCharts = () => {
    const [tdsData, setTdsData] = useState([]);
    const [flowRateData, setFlowRateData] = useState([]);
    const [isClearing, setIsClearing] = useState(false);


    const fetchData = async () => {
        try {
            const [tdsResponse, flowRateResponse] = await Promise.all([
                axios.get(`${baseURL}/sensor-data/tds`),
                axios.get(`${baseURL}/sensor-data/flow-rate`)
            ]);

            setTdsData(tdsResponse.data);
            setFlowRateData(flowRateResponse.data);
        } catch (error) {
            console.error('Error fetching sensor data:', error);
        }
    };

    console.log("flowRateData-->", flowRateData);

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5000); // Refresh every 5 seconds

        return () => clearInterval(interval);
    }, []);


    const clearData = async () => {
        setIsClearing(true);
        try {
            await APICALLS({
                method: 'POST',
                url: '/api/sensor-data/clear',
                // payload: formData
              });
            await fetchData(); // Refresh the data after clearing
        } catch (error) {
            console.error('Error clearing data:', error);
        } finally {
            setIsClearing(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5000); // Refresh every 5 seconds

        return () => clearInterval(interval);
    }, []);

    return (
        <>
            <Stack direction="row" justifyContent="flex-end" spacing={2} sx={{ mb: 2 }}>
                <Button
                    variant="contained"
                    color="error"
                    onClick={clearData}
                    disabled={isClearing}
                    startIcon={isClearing ? <CircularProgress size={20} /> : null}
                >
                    {isClearing ? 'Clearing...' : 'Clear All Data'}
                </Button>
                
                <Button
                    variant="contained"
                    color="success"
                    onClick={exportToExcel}
                    startIcon={<SaveAltIcon />}
                >
                    Export to Excel
                </Button>
                </Stack>
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={6}>
                    <Paper sx={{
                        p: 3,
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        border: '1px solid rgba(0, 150, 255, 0.2)',
                        boxShadow: '0 0 20px rgba(0, 150, 255, 0.1)',
                        height: '100%'
                    }}>
                        <Typography variant="h6" sx={{
                            color: '#0096ff',
                            mb: 3,
                            fontWeight: 500
                        }}>
                            TDS Trend (Last 7 Days)
                        </Typography>
                        {tdsData.length > 0 ? (
                            <SensorChart
                                title="TDS (ppm)"
                                data={tdsData}
                                color="#0096ff"
                            />
                        ) : (
                            <Box sx={{
                                height: '300px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: 'rgba(0, 150, 255, 0.1)',
                                border: '1px dashed rgba(0, 150, 255, 0.3)',
                                borderRadius: '4px'
                            }}>
                                <Typography sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                                    Loading TDS data...
                                </Typography>
                            </Box>
                        )}
                    </Paper>
                </Grid>
                <Grid item xs={12} md={6}>
                    <Paper sx={{
                        p: 3,
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        border: '1px solid rgba(0, 150, 255, 0.2)',
                        boxShadow: '0 0 20px rgba(0, 150, 255, 0.1)',
                        height: '100%'
                    }}>
                        <Typography variant="h6" sx={{
                            color: '#00ff96',
                            mb: 3,
                            fontWeight: 500
                        }}>
                            Flow Rate Trend (Last 7 Days)
                        </Typography>
                        {flowRateData.length > 0 ? (
                            <SensorChart
                                title="Flow Rate (L/min)"
                                data={flowRateData}
                                color="#00ff96"
                            />
                        ) : (
                            <Box sx={{
                                height: '300px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: 'rgba(0, 150, 255, 0.1)',
                                border: '1px dashed rgba(0, 150, 255, 0.3)',
                                borderRadius: '4px'
                            }}>
                                <Typography sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                                    Loading Flow Rate data...
                                </Typography>
                            </Box>
                        )}
                    </Paper>
                </Grid>
            </Grid>
        </>
    );
};

export default DashboardCharts;