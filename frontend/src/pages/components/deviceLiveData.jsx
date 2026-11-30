// import React, { useState, useEffect, useRef } from 'react';
// import {
//   Box,
//   Typography,
//   Divider,
//   Grid,
//   Card,
//   CardContent,
//   Button,
//   Select,
//   Modal,
//   MenuItem,
//   Chip,
//   LinearProgress,
//   FormControl,
//   FormControlLabel,
//   Switch,
//   CircularProgress,
//   useTheme,
//   keyframes
// } from '@mui/material';
// import { format } from 'date-fns';
// import webSocketService from '../../_services/websocket.service';
// import {
//   AreaChart,
//   Area,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   ResponsiveContainer
// } from 'recharts';
// import { useLocation, useParams } from 'react-router-dom';
// import {
//   PowerSettingsNew,
//   AccessTime,
//   Speed,
//   Bolt,
//   ElectricalServices,
//   WaterDrop,
//   EnergySavingsLeaf,
//   FlashOn,
//   Schedule,
//   Timeline,
//   Memory,
//   Tune,
//   Settings,
//   Thermostat,
//   Insights,
//   Waves,
//   QueryStats,
//   SignalCellularAlt,
//   Autorenew,

// } from '@mui/icons-material';


// import axios from 'axios';

// const RealTimeDeviceData = () => {
//   const baseURL =
//     import.meta.env.VITE_APP_DEVSERVER === 'true'
//       ? 'http://128.185.150.51:8003/api'
//       : 'http://localhost:8003/api';
//   const theme = useTheme();
//   const [currentGraphMetric, setCurrentGraphMetric] = useState('popkw1');
//   const [metricHistory, setMetricHistory] = useState({});
//   const [pumpData, setPumpData] = useState({});
//   const [frequency, setFrequency] = useState(5);
//   const [loading, setLoading] = useState(true);
//   const { imei } = useParams();
//   const [currentTime, setCurrentTime] = useState(new Date());
//   const [openModal, setOpenModal] = useState(false);
//   const [realTime, setRealTime] = useState(false);
//   const [deviceData, setDeviceData] = useState({});
//   const [error, setError] = useState(null);
//   const location = useLocation();

//   const wsSubscribedRef = useRef(false);

//   const nonGraphMetrics = [
//     'index',
//     'msgId',
//     'asn11',
//     'asn31',
//     'ist',
//     'prunst1',
//     'CFLTBIT',
//     'cinvtemp',
//     'ft5',
//   ];


//   const handleStopPublish2 = async () => {
//     try {
//       const response = await axios.post(`${baseURL}/remove-realtime-frequency`, {
//         imei
//       });

//       if (response.data?.success) {
//         setRealTime(false);
//         setOpenModal(false);
//       } else {
//         console.log('Failed to stop real-time updates in handleStopPublish2');
//       }
//     } catch (err) {
//       console.log(err.response?.data?.error || 'Network error in handleStopPublish2');
//     }
//   };

//   useEffect(() => {
//     return () => {
//       handleStopPublish2().catch(() => { });
//     };
//   }, [imei]);

//   // const metrics2 = [
//   //   { key: 'ptotkwh1', label: 'Cumulative Generated Energy', unit: 'kWh', color: '#68ff94', precision: 2, max: 10000, icon: <Insights /> },
//   //   { key: 'ptothr1', label: 'Cumulative Run Hours', unit: 'Hr', color: 'rgb(255, 196, 0)', precision: 2, max: 10000, icon: <Timeline /> },
//   //   { key: 'poptotwd1', label: 'Total Water Discharge', unit: 'Liter', color: '#ffb702ff', precision: 2, max: 100000, icon: <WaterDrop /> },
//   //   { key: 'pdkwh1', label: 'Today Generated Energy', unit: 'kWh', color: '#6bfff7', precision: 2, max: 100, icon: <EnergySavingsLeaf /> },
//   //   { key: 'pdhr1', label: 'Today Run Hours', unit: 'Hr', color: '#ffa94d', precision: 2, max: 24, icon: <Schedule /> },
//   //   { key: 'popdwd1', label: 'Today Water Discharge', unit: 'Liter', color: '#ff1aece8', precision: 2, max: 1000, icon: <WaterDrop /> },
//   //   { key: 'pdc1v1', label: 'DC Input Voltage', unit: 'V', color: '#00d5ffff', precision: 2, max: 500, icon: <Bolt /> },
//   //   { key: 'pdc1i1', label: 'DC Input Current', unit: 'A', color: '#00ff73ff', precision: 2, max: 15, icon: <ElectricalServices /> },
//   //   { key: 'popv1', label: 'Output Voltage', unit: 'V', color: '#9c67ffff', precision: 2, max: 300, icon: <ElectricalServices /> },
//   //   { key: 'popi1', label: 'Output Current', unit: 'A', color: '#0dbeffff', precision: 2, max: 20, icon: <FlashOn /> },
//   //   { key: 'popkw1', label: 'Output Power', unit: 'kW', color: '#ff6200ff', precision: 2, max: 10, icon: <Bolt /> },
//   //   { key: 'popfreq1', label: 'Output Frequency', unit: 'Hz', color: '#00ffb7ff', precision: 2, max: 60, icon: <Speed /> },
//   //   { key: 'popflw1', label: 'Flow Speed', unit: 'LPM', color: '#91ff5bff', precision: 2, max: 5, icon: <Waves /> },
//   //   { key: 'rpm', label: 'RPM', unit: '', color: '#00ffffff', precision: 2, max: 5, icon: <Autorenew /> },
//   // ];

//   // new real time data cards
//     const metrics2 = [
//     // Status & Power
//     { key: 'pow', label: 'Active Power', unit: 'kW', color: '#ff6200', precision: 2, max: 15, icon: <Bolt /> },
//     { key: 'apow', label: 'Apparent Power', unit: 'kVA', color: '#ff9f43', precision: 2, max: 20, icon: <Bolt /> },
//     { key: 'rpow', label: 'Reactive Power', unit: 'kVAR', color: '#f368e0', precision: 2, max: 10, icon: <Bolt /> },
//     { key: 'pf', label: 'Power Factor', unit: '', color: '#54a0ff', precision: 2, max: 1, icon: <Tune /> },

//     // DC Side (Solar Array)
//     { key: 'dcv1', label: 'DC-1 Voltage', unit: 'V', color: '#00d5ff', precision: 2, max: 1000, icon: <Bolt /> },
//     { key: 'dci1', label: 'DC-1 Current', unit: 'A', color: '#00ff73', precision: 2, max: 30, icon: <ElectricalServices /> },
//     { key: 'dckw1', label: 'PV Power', unit: 'kW', color: '#ffa801', precision: 2, max: 15000, icon: <Bolt /> },

//     // AC Side (Grid Output)
//     { key: 'vn', label: 'Phase-Neutral Voltage', unit: 'V', color: '#9c67ff', precision: 2, max: 300, icon: <ElectricalServices /> },
//     { key: 'i', label: 'Phase Current', unit: 'A', color: '#0dbeff', precision: 2, max: 50, icon: <FlashOn /> },
//     { key: 'freq', label: 'Grid Frequency', unit: 'Hz', color: '#00ffb7', precision: 2, max: 65, icon: <Speed /> },

//     // Energy & Operating Hours
//     { key: 'tkwh', label: 'Today Generated Energy', unit: 'kWh', color: '#6bfff7', precision: 2, max: 100, icon: <EnergySavingsLeaf /> },
//     { key: 'lkwh', label: 'Lifetime Generated Energy', unit: 'kWh', color: '#68ff94', precision: 2, max: 100000, icon: <Insights /> },
//     { key: 'ton', label: 'Today On Time', unit: 'Hr', color: '#ffa94d', precision: 2, max: 24, icon: <Schedule /> },
//     { key: 'lon', label: 'Lifetime Running Hours', unit: 'Hr', color: '#ffc048', precision: 2, max: 50000, icon: <Timeline /> },

//     // Fault Indicators (Optional: uncomment if you want to display on cards)
//     { key: 'ft1', label: 'Fault 1', unit: '', color: '#ff3838', precision: 1, max: 10, icon: <Settings /> },
//     { key: 'ft2', label: 'Fault 2', unit: '', color: '#ff3838', precision: 1, max: 10, icon: <Settings /> },
//     { key: 'ft3', label: 'Fault 3', unit: '', color: '#ff3838', precision: 1, max: 10, icon: <Settings /> },
//     { key: 'ft4', label: 'Fault 4', unit: '', color: '#ff3838', precision: 1, max: 10, icon: <Settings /> },
//     { key: 'ft5', label: 'Fault 5', unit: '', color: '#ff3838', precision: 1, max: 10, icon: <Settings /> },
//   ];


//   useEffect(() => {
//     const initialHistory = {};
//     metrics2.forEach(metric => {
//       initialHistory[metric.key] = generateInitialData(metric.key, metric.max);
//     });
//     setMetricHistory(initialHistory);
//     setLoading(false);
//   }, []);

//   const pulse = keyframes`
//     0% {transform: scale(1); opacity: 1; }
//     50% {transform: scale(1.15); opacity: 0.8; }
//     100% {transform: scale(1); opacity: 1; }
//   `;

//   useEffect(() => {
//     const handlePumpData = (data) => {
//       const incomingImei =
//         (data && (data.IMEI ?? data.imei ?? data.imei_no ?? data.imeiNumber)) ||
//         (data && data.__lastRaw && (data.__lastRaw.IMEI ?? data.__lastRaw.imei));
//       if (!incomingImei) return;
//       if (String(incomingImei) !== String(imei)) {
//         return;
//       }
//       setPumpData((prev) => ({ ...prev, ...data }));

//       setMetricHistory((prev) => {
//         const updated = { ...prev };
//         metrics2.forEach((metric) => {
//           if (data[metric.key] !== undefined) {
//             updated[metric.key] = [
//               ...(updated[metric.key] || []).slice(-29),
//               {
//                 time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
//                 value: Number(data[metric.key]),
//               },
//             ];
//           }
//         });
//         return updated;
//       });
//     };

//     if (realTime) {
//       if (!webSocketService.getConnectionState()) webSocketService.connect();

//       if (!wsSubscribedRef.current) {
//         webSocketService.subscribe('pump-data', handlePumpData);
//         wsSubscribedRef.current = true;
//       }

//       const connectionChecker = setInterval(() => {
//         if (!webSocketService.getConnectionState()) {
//           webSocketService.connect();
//         }
//       }, 5000);

//       return () => {
//         clearInterval(connectionChecker);
//         if (wsSubscribedRef.current) {
//           webSocketService.unsubscribe('pump-data', handlePumpData);
//           wsSubscribedRef.current = false;
//         }
//       };
//     } else {

//       if (wsSubscribedRef.current) {
//         webSocketService.unsubscribe('pump-data', handlePumpData);
//         wsSubscribedRef.current = false;
//       }
//     }
//   }, [realTime, imei]);



//   const getDeviceData = async () => {
//     try {
//       const response = await axios.get(`${baseURL}/single-devices/${imei}`);
//       const last = response?.data?.data?.lastData || {};

//       const computedMsgId = `${String(last.MSGID ?? last.msgid ?? 0)}${String(last.IMEI ?? last.imei ?? '')}`;
//       const serialNo = last.SERIALNO ?? last.serialno ?? `CNX-Test-${last.SERIALNO ?? last.SERIALNO ?? ''}`;
//       const indexVal = last.INDEX ?? last.index ?? last.Idx ?? last.MsgIndex ?? null;

//       const dataNew = {
//         TIMESTAMP: last.TIMESTAMP || '',
//         TYPE: 'ONDEMAND',
//         CMD: 'READ',
//         MSGID: computedMsgId,
//         IMEI: last.IMEI || last.imei || '',
//         SERIALNO: serialNo,
//         __lastRaw: last
//       };

//       setDeviceData(dataNew);
//       // DO NOT setPumpData here — we want UI empty until realtime is enabled
//     } catch (err) {
//       setError(err.response?.data?.error || "Network error");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     getDeviceData();
//     const interval = setInterval(() => {
//       setCurrentTime(new Date());
//     }, 1000);
//     return () => clearInterval(interval);
//   }, []);

//   const generateInitialData = (metricKey, maxValue) => {
//     const now = new Date();
//     return Array.from({ length: 5 }, (_, i) => {
//       const time = new Date(now);
//       time.setMinutes(time.getMinutes() - (4 - i) * 2);
//       let value;
//       switch (metricKey) {
//         case 'popv1':
//           value = Math.floor(180 + Math.random() * 60);
//           break;
//         case 'popi1':
//           value = Math.random() * 5 + 2;
//           break;
//         case 'popkw1':
//           value = Math.random() * 2 + 1.5;
//           break;
//         case 'rpm':
//           value = Math.floor(1500 + Math.random() * 1000);
//           break;
//         default:
//           value = Math.floor(Math.random() * maxValue * 0.8 + maxValue * 0.2);
//       }
//       return {
//         time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
//         value: value
//       };
//     });
//   };

//   const formatDateTime = (date) => format(date, 'dd/MM/yyyy HH:mm:ss');

//   if (loading) {
//     return (
//       <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
//         <CircularProgress />
//       </Box>
//     );
//   }

//   const getCurrentMetric = () => metrics2.find(m => m.key === currentGraphMetric) || metrics2[0];

//   const handleToggleChange = () => {
//     if (!realTime) setOpenModal(true);
//     else setRealTime(false);
//   };

//   const handleApplyFrequency = async () => {
//     if (!deviceData?.IMEI) {
//       await getDeviceData();
//     }

//     try {
//       const response = await axios.post(`${baseURL}/set-realtime-frequency`, {
//         imei,
//         frequency,
//         deviceData
//       });

//       if (response.data?.success) {
//         const last = deviceData?.__lastRaw || {};
//         const computedMsgId = `${String(last.MSGID ?? last.msgid ?? 0)}${String(last.IMEI ?? last.imei ?? '')}`;
//         const serialNo = last.SERIALNO ?? last.serialno ?? `Getting Serial No`;
//         const indexVal = last.INDEX ?? last.index ?? null;

//         setPumpData(prev => ({
//           ...prev,
//           ...last,
//           MSGID: computedMsgId,
//           msgId: computedMsgId,
//           SERIALNO: serialNo,
//           asn11: serialNo,
//           INDEX: indexVal,
//           index: indexVal,
//           CFLTBIT: last.CFLTBIT !== undefined ? Number(last.CFLTBIT) : (prev?.CFLTBIT ?? 0),
//           CINVTEMP: last.CINVTEMP ?? last.cinvtemp ?? prev?.CINVTEMP ?? null,
//         }));

//         setRealTime(true);
//         setOpenModal(false);
//       } else {
//         console.error('Failed to enable real-time updates');
//       }
//     } catch (err) {
//       console.error(err.response?.data?.error || 'Network error');
//     }
//   };

//   const handleStopPublish = async () => {
//     try {
//       const response = await axios.post(`${baseURL}/remove-realtime-frequency`, { imei });
//       if (response.data?.success) {
//         setRealTime(false);
//         setOpenModal(false);
//       } else {
//         setError('Failed to stop real-time updates');
//       }
//     } catch (err) {
//       setError(err.response?.data?.error || 'Network error');
//     }
//   };

//   const handleCloseModal = () => setOpenModal(false);

//   const getFaultDescription = (code) => {
//     if (!code) return "No Fault";
//     const map = {
//       1: "DC Bus Over Voltage",
//       2: "DC Bus Under Voltage",
//       4: "VFD Over Temperature",
//       8: "Output Over Voltage",
//       16: "Output Overload",
//       32: "Output Short Circuit",
//       64: "Load Dry Run",
//       128: "Input Unbalance",
//       256: "VFD Output Open Fault",
//       512: "Output High InRush",
//       1024: "Low Power"
//     };
//     const active = Object.keys(map)
//       .map(k => Number(k))
//       .filter(bit => (code & bit) === bit)
//       .map(bit => map[bit]);
//     return active.length ? active.join(', ') : 'Unknown Fault Code';
//   };

//   const getChipConfig = (key, value) => {
//     switch (key) {
//       case "prunst1":
//         return {
//           label: value && value !== "0" ? "ON" : !value ? "-" : "OFF",
//           color: value !== "0" ? "success.dark" : "error.dark"
//         };
//       case "CFLTBIT":
//         return {
//           label: value ? getFaultDescription(value) : 'No Fault',
//           color: value ? "error.dark" : "success.dark"
//         };
//       default:
//         return null;
//     }
//   };

//   const getStatusValue = (key) => {
//     if (!key) return '--';
//     if (pumpData?.[key] !== undefined && pumpData[key] !== null) return pumpData[key];
//     const up = key.toUpperCase();
//     if (pumpData?.[up] !== undefined && pumpData[up] !== null) return pumpData[up];
//     const alt = {
//       msgId: 'MSGID',
//       asn11: 'SERIALNO',
//       index: 'INDEX',
//       prunst1: 'PRUNST1',
//       CFLTBIT: 'CFLTBIT',
//       cinvtemp: 'CINVTEMP'
//     };
//     if (alt[key] && pumpData?.[alt[key]] !== undefined) return pumpData[alt[key]];
//     if (deviceData?.[key] !== undefined) return deviceData[key];
//     if (alt[key] && deviceData?.[alt[key]] !== undefined) return deviceData[alt[key]];
//     return '--';
//   };

//   return (
//     <Box
//       sx={{
//         minHeight: "84vh",
//         background: "linear-gradient(135deg,#eef2f3 0%,#dfe9f3 100%)",
//         p: { xs: 2, md: 4 },
//         display: "flex",
//         flexDirection: "column",
//         gap: 3
//       }}
//     >

//       <Box
//         sx={{
//           position: "sticky",
//           top: 0,
//           zIndex: 10,
//           backdropFilter: "blur(10px)",
//           background: "rgba(255,255,255,0.85)",
//           borderRadius: 3,
//           p: 3,
//           mb: 1,
//           boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
//           display: "flex",
//           justifyContent: "space-between",
//           alignItems: "center",
//           flexWrap: "wrap",
//           gap: 2,
//         }}
//       >
//         <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
//           <Box
//             sx={{
//               p: 1.5,
//               borderRadius: 3,
//               background:
//                 "linear-gradient(135deg,#667eea,#764ba2)",
//               color: "#fff",
//             }}
//           >
//             <QueryStats />

//           </Box>

//           <Box>
//             <Typography variant="h5" fontWeight={700}>
//               Real-Time Pump Monitoring
//             </Typography>
//             <Typography variant="body2" color="text.secondary" sx={{ color: "#2c333d" }}>
//               IMEI: {imei}
//             </Typography>
//             <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
//               <Chip icon={<AccessTime fontSize="small" />} label={formatDateTime(new Date(currentTime))} size="small"
//                 sx={{ backgroundColor: 'rgba(0, 255, 229, 0.2)', color: '#005963', fontWeight: 'medium', '& .MuiChip-icon': { color: '#005963', fontSize: '1rem' } }} />
//               {realTime ? (
//                 <Chip
//                   label="LIVE"
//                   size="small"
//                   sx={{
//                     backgroundColor: "#ef4444",
//                     color: "#fff",
//                     fontWeight: "bold"
//                   }}
//                 />
//               ) : null}
//             </Box>
//           </Box>
//         </Box>


//         <Box sx={{ display: 'flex', alignItems: 'center' }}>
//           <FormControlLabel control={<Switch
//             checked={realTime}
//             onChange={handleToggleChange}
//             sx={{

//               padding: 1,
//               '& .MuiSwitch-switchBase': {
//                 padding: 1,
//                 '&.Mui-checked': {
//                   transform: 'translateX(22px)',
//                   color: '#fff',
//                   '& + .MuiSwitch-track': {
//                     background: 'linear-gradient(135deg,#667eea,#764ba2)',
//                     opacity: 1,
//                     border: 0,
//                   },
//                 },
//               },
//               '& .MuiSwitch-thumb': {
//                 width: 22,
//                 height: 22,
//                 boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
//               },
//               '& .MuiSwitch-track': {
//                 borderRadius: 20,
//                 backgroundColor: '#cbd5e1',
//                 opacity: 1,
//               },
//             }}
//           />} label="Real-Time" sx={{ mr: 2, color: '#000000', }} />
//           {realTime === true && (
//             <Button variant="contained" color="error" size="small" onClick={handleStopPublish} sx={{ ml: 2, textTransform: 'none', borderRadius: 1, padding: '4px 12px' }}>
//               Stop
//             </Button>
//           )}
//         </Box>
//       </Box>


//       <Divider sx={{ borderColor: "#76a5e2" }} />

//       {/*  top real time data cards */}
//       <Box sx={{ width: "100%" }}>
//         <Grid container spacing={1.1}>
//           {[
//             { key: 'index', name: 'Index', unit: '', color: '#00ffffff', icon: <Memory /> },
//             { key: 'msgId', name: 'Device IMEI', unit: '', color: '#ffbb00ff', icon: <Tune /> },
//             { key: 'asn31', name: 'Device Serial No', unit: '', color: '#e75dffff', icon: <Settings /> },
//             { key: 'ist', name: 'Inverter Status', unit: '', color: '#00ff0dff', icon: <PowerSettingsNew /> },
//             { key: 'temp', name: 'Inverter Temp', unit: '°C', color: '#ffc400ff', icon: <Thermostat /> }
//           ].map((metric, index) => {
//             const value = getStatusValue(metric.key);
//             const shouldShow = realTime === true;
//             const displayText = shouldShow ? (value ?? '--') : '--';
//             const showFault = shouldShow && metric.key === 'CFLTBIT' && typeof value === 'number' && value !== 0;
//             const chipConfig = shouldShow ? getChipConfig(metric.key, value) : null;

//             return (
//               <Grid item key={index} xs={12} sm={6} md={4} xl={2}>
//                 <Card
//                   role="button"
//                   tabIndex={0}
//                   onKeyDown={(e) => {
//                     if (
//                       (e.key === 'Enter' || e.key === ' ') &&
//                       !nonGraphMetrics.includes(metric.key)
//                     ) {
//                       setCurrentGraphMetric(metric.key);
//                     }
//                   }}
//                   onClick={() => {
//                     if (!nonGraphMetrics.includes(metric.key)) {
//                       setCurrentGraphMetric(metric.key);
//                     }
//                   }}

//                   sx={{
//                     borderRadius: 3,
//                     background: "#ffffff",
//                     height: "7rem",
//                     boxShadow: "0 8px 25px rgba(0,0,0,0.06)",
//                     "& h3, & h6, & p": {
//                       color: "#575757 !important",
//                     },
//                     border: currentGraphMetric === metric.key
//                       ? `2px solid ${metric.color}`
//                       : "1px solid #e5e7eb",
//                     cursor: "pointer",
//                     transition: "all .2s ease",
//                     "&:hover": {
//                       transform: "translateY(-3px)",
//                       boxShadow: "0 12px 30px rgba(0,0,0,0.12)"
//                     }
//                   }}
//                 >

//                   <CardContent sx={{ p: 1.2 }}>
//                     <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.8 }}>
//                       <Typography variant="body2" sx={{ color: '#000', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5 }}>
//                         {React.cloneElement(metric.icon, { sx: { color: metric.color, fontSize: 28, mr: 0.5 } })}
//                         {metric.name}
//                       </Typography>
//                       {metric.unit && <Typography variant="caption" sx={{ color: '#ffc400ff', fontWeight: 'bold', fontSize: 20, }}>{metric.unit}</Typography>}
//                     </Box>


//                     <Box>
//                       {showFault ? (
//                         <Box
//                           sx={{
//                             display: 'flex',
//                             flexDirection: 'column',
//                             alignItems: 'flex-start',
//                             justifyContent: 'flex-start',
//                             gap: 0.8,
//                             ml: 1.5,
//                           }}
//                         >

//                           <Typography
//                             variant="body1"
//                             sx={{
//                               color: '#42a5f5',
//                               fontWeight: 700,
//                               fontSize: '1.05rem',
//                               textAlign: 'left',
//                             }}
//                           >
//                             {getFaultDescription(value)}
//                           </Typography>


//                           <Box
//                             sx={{
//                               display: 'inline-flex',
//                               alignItems: 'center',
//                               justifyContent: 'center',
//                               bgcolor: '#f83939ff',
//                               color: 'white',
//                               fontWeight: 700,
//                               fontSize: '1rem',
//                               borderRadius: '999px',
//                               px: 2.5,
//                               py: 0.5,
//                               minWidth: 48,
//                               boxShadow: '0 0 10px rgba(255,0,0,0.5)',
//                               textAlign: 'center',
//                             }}
//                           >
//                             {value}
//                           </Box>
//                         </Box>
//                       ) : (
//                         <Typography
//                           variant="body1"
//                           sx={{
//                             color: '#0f172a',
//                             fontSize: '1.25rem',
//                             fontWeight: '700',
//                             lineHeight: 1.2,
//                             fontFamily: 'monospace',
//                             ml: 1.5,
//                           }}
//                         >
//                           {displayText}
//                         </Typography>
//                       )}
//                     </Box>
//                     {chipConfig && metric.key !== 'CFLTBIT' ? (
//                       <Box sx={{ mt: 1, display: 'flex' }}>
//                         <Chip label={chipConfig.label} size="small" sx={{ bgcolor: chipConfig.color, color: "white", fontSize: '0.7rem', fontWeight: 'bold', height: '24px', px: 1, borderRadius: '999px', ml: 1 }} />
//                       </Box>
//                     ) : null}
//                   </CardContent>

//                 </Card>
//               </Grid>
//             );

//           })}
//         </Grid>
//       </Box>

//       <Divider sx={{ bgcolor: '#76a5e2' }} />

//       <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', lg: 'row' } }}>
//         <Box sx={{ width: { xs: '100%', lg: '100%' } }}>
//           <Grid container spacing={2}>
//             {metrics2.map((metric, index) => {
//               const rawValue = pumpData?.[metric.key];
//               const showMetric = realTime === true && typeof rawValue === 'number' && Number.isFinite(rawValue);
//               const displayValue = showMetric ? rawValue.toFixed(metric.precision) : '--';
//               const progressValue = showMetric ? Math.min((rawValue / metric.max) * 100, 100) : 0;

//               return (
//                 <Grid item key={index} xs={12} sm={6} md={4} xl={4}>
//                   <Card
//                     role="button"
//                     tabIndex={0}
//                     onClick={() => { console.log('set graph ->', metric.key); setCurrentGraphMetric(metric.key); }}
//                     onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { setCurrentGraphMetric(metric.key); } }}
//                     sx={{
//                       borderRadius: 3,
//                       background: "#ffffff",
//                       border: currentGraphMetric === metric.key
//                         ? `2px solid ${metric.color}`
//                         : "1px solid #e5e7eb",
//                       boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
//                       "& h3, & h6, & p": {
//                         color: "#1e293b !important",
//                       },
//                       cursor: "pointer",
//                       transition: "all .2s ease",
//                       "&:hover": {
//                         transform: "translateY(-3px)",
//                         boxShadow: "0 15px 35px rgba(0,0,0,0.15)"
//                       }
//                     }}
//                   >
//                     {/* <Divider sx={{ bgcolor: 'rgba(17, 160, 243, 1)' }} /> */}

//                     <CardContent sx={{ p: 1.2 }}>
//                       <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.8 }}>
//                         <Typography variant="body2" sx={{ color: '#000', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5 }}>
//                           {React.cloneElement(metric.icon, { sx: { color: metric.color, fontSize: 28, mr: 0.5 } })}
//                           {metric.label}
//                         </Typography>
//                         {metric.unit && <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 'bold' }}>{metric.unit}</Typography>}
//                       </Box>

//                       <Typography variant="h4" sx={{ color: metric.color, fontWeight: 'bold', my: 1 }}>
//                         {displayValue}
//                       </Typography>

//                       <LinearProgress variant="determinate" value={progressValue} sx={{ height: 6, borderRadius: 3, bgcolor: "#f1f5f9", '& .MuiLinearProgress-bar': { bgcolor: metric.color, borderRadius: 3 } }} />
//                     </CardContent>
//                   </Card>
//                 </Grid>
//               );
//             })}

//           </Grid>
//         </Box>
//         <Box sx={{ width: { xs: '100%', lg: '50%' } }}>
//           <Card
//             sx={{
//               height: "100%",
//               borderRadius: 3,
//               background: "#ffffff",
//               "& h3, & h6, & p": {
//                 color: "#1e293b !important",
//               },
//               boxShadow: "0 12px 35px rgba(0,0,0,0.1)"
//             }}
//           >
//             <CardContent sx={{ flex: 1 }}>
//               <div style={{ display: "flex", justifyContent: "space-between" }}>
//                 <Typography variant="h6" sx={{ color: '#000', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
//                   <Insights sx={{ color: getCurrentMetric().color }} />
//                   {getCurrentMetric().label} Trend
//                 </Typography>

//                 {realTime ? (
//                   <Chip label="LIVE" size="small" sx={{ backgroundColor: 'red', color: 'white', fontWeight: 'bold', animation: 'blink 1.5s infinite', '@keyframes blink': { '0%': { opacity: 1 }, '50%': { opacity: 0.3 }, '100%': { opacity: 1 } } }} />
//                 ) : null}
//               </div>

//               <Box sx={{ height: 300, mb: 2 }}>
//                 <ResponsiveContainer width="100%" height="100%">
//                   <AreaChart data={metricHistory[currentGraphMetric] || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
//                     <defs>
//                       <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
//                         <stop offset="5%" stopColor={getCurrentMetric().color} stopOpacity={0.8} />
//                         <stop offset="95%" stopColor={getCurrentMetric().color} stopOpacity={0.1} />
//                       </linearGradient>
//                     </defs>

//                     <CartesianGrid strokeDasharray="3 3" stroke="#016efd" vertical={false} />
//                     <XAxis dataKey="time" tick={{ fill: 'rgb(0, 0, 0)', fontSize: 12 }} stroke="rgb(0, 0, 0)" />
//                     <YAxis domain={[0, getCurrentMetric().max || 'auto']} tick={{ fill: 'rgba(0, 0, 0, 0.7)', fontSize: 12 }} stroke="rgb(0, 0, 0)" />
//                     <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderColor: 'rgb(255, 255, 255)', color: 'white', borderRadius: 4 }} formatter={(value) => [`${value} ${getCurrentMetric().unit}`, 'Value']} labelStyle={{ color: 'rgb(255, 255, 255)' }} />

//                     <Area type="monotone" dataKey="value" stroke={getCurrentMetric().color} fillOpacity={1} fill="url(#colorValue)" strokeWidth={2} />
//                   </AreaChart>
//                 </ResponsiveContainer>
//               </Box>
//               <Box
//                 sx={{
//                   bgcolor: 'rgba(185, 185, 185, 0.18)',
//                   borderRadius: 2,
//                   p: 3,
//                   mt: 'auto',
//                   display: 'flex',
//                   flexDirection: 'column',
//                   justifyContent: 'center',
//                   alignItems: 'center',
//                   minHeight: 120,
//                   width: 'fit-content',
//                   mx: 'auto',
//                 }}
//               >
//                 <Typography
//                   variant="h6"
//                   sx={{
//                     color: 'rgba(0, 0, 0, 0.8)',
//                     mb: 1.5,
//                     display: 'flex',
//                     alignItems: 'center',
//                     gap: 1,
//                     fontWeight: 600,
//                   }}
//                 >
//                   {React.cloneElement(getCurrentMetric().icon, {
//                     sx: {
//                       color: getCurrentMetric().color,
//                       fontSize: 35, // bigger icon
//                       filter: `drop-shadow(0 0 8px ${getCurrentMetric().color})`,
//                     },
//                   })}
//                   Current Value
//                 </Typography>

//                 <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
//                   <Typography
//                     variant="h3" // was h4
//                     sx={{
//                       color: getCurrentMetric().color,
//                       fontWeight: 'bold',
//                       mr: 1,
//                     }}
//                   >
//                     {(realTime === true &&
//                       typeof pumpData?.[currentGraphMetric] === 'number')
//                       ? pumpData[currentGraphMetric].toFixed(
//                         getCurrentMetric().precision
//                       )
//                       : '--'}
//                   </Typography>

//                   <Typography
//                     variant="h5"
//                     sx={{ color: 'rgba(0, 0, 0, 0.7)' }}
//                   >
//                     {getCurrentMetric().unit}
//                   </Typography>
//                 </Box>
//               </Box>
//             </CardContent>
//           </Card>
//         </Box>
//       </Box>

//       <Modal open={openModal} onClose={handleCloseModal} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
//         <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 3, borderRadius: 2, width: 400, maxWidth: '90%', outline: 'none', boxShadow: '0 0 20px rgba(0,200,255,0.3)', background: 'linear-gradient(160deg,#001F3F 0%,#002B6B 50%,#004AAD 100%)' }}>
//           <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#80d8ff', display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
//             <AccessTime sx={{ color: '#ffeb3b', animation: `${pulse} 2s infinite ease-in-out` }} />
//             Set Frequency
//           </Typography>

//           <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
//             <FormControl size="small">
//               <Select value={frequency} onChange={(e) => setFrequency(e.target.value)} sx={{ minWidth: 120, bgcolor: 'rgba(255,255,255,0.1)', color: 'white', borderRadius: 1, '& .MuiSvgIcon-root': { color: 'white' }, '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' }, '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#00e5ff' }, '& .MuiSelect-icon': { color: '#00e5ff' } }}>
//                 <MenuItem value={3}>3 sec</MenuItem>
//                 <MenuItem value={5}>5 sec</MenuItem>
//                 <MenuItem value={10}>10 sec</MenuItem>
//                 <MenuItem value={15}>15 sec</MenuItem>
//               </Select>
//             </FormControl>

//             <Button variant="contained" onClick={handleApplyFrequency} sx={{ textTransform: 'none', px: 3, fontWeight: 'bold', bgcolor: '#00e5ff', color: '#001F3F', '&:hover': { bgcolor: '#00b8d4', color: '#fff' } }} startIcon={<Tune sx={{ color: '#001F3F' }} />}>
//               Apply
//             </Button>
//           </Box>
//         </Box>
//       </Modal>
//     </Box>
//   );
// };

// export default RealTimeDeviceData;


import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Divider,
  Grid,
  Card,
  CardContent,
  Button,
  Select,
  Modal,
  MenuItem,
  Chip,
  LinearProgress,
  FormControl,
  FormControlLabel,
  Switch,
  CircularProgress,
  useTheme,
  keyframes
} from '@mui/material';
import { format } from 'date-fns';
import webSocketService from '../../_services/websocket.service';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { useLocation, useParams } from 'react-router-dom';
import {
  PowerSettingsNew,
  AccessTime,
  Speed,
  Bolt,
  ElectricalServices,
  WaterDrop,
  EnergySavingsLeaf,
  FlashOn,
  Schedule,
  Timeline,
  Memory,
  Tune,
  Settings,
  Thermostat,
  Insights,
  Waves,
  QueryStats,
  SignalCellularAlt,
  Autorenew,

} from '@mui/icons-material';


import axios from 'axios';

const RealTimeDeviceData = () => {
  const baseURL =
    import.meta.env.VITE_APP_DEVSERVER === 'true'
      ? 'http://128.185.150.51:8003/api'
      : 'http://localhost:8003/api';
  const theme = useTheme();
  const [currentGraphMetric, setCurrentGraphMetric] = useState('popkw1');
  const [metricHistory, setMetricHistory] = useState({});
  const [pumpData, setPumpData] = useState({});
  const [frequency, setFrequency] = useState(5);
  const [loading, setLoading] = useState(true);
  const { imei } = useParams();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [openModal, setOpenModal] = useState(false);
  const [realTime, setRealTime] = useState(false);
  const [deviceData, setDeviceData] = useState({});
  const [error, setError] = useState(null);
  const location = useLocation();

  const wsSubscribedRef = useRef(false);

  const nonGraphMetrics = [
    'index',
    'msgId',
    'asn11',
    'asn31',
    'ist',
    'prunst1',
    'CFLTBIT',
    'ft5',
    'cinvtemp'
  ];


  const handleStopPublish2 = async () => {
    try {
      const response = await axios.post(`${baseURL}/remove-realtime-frequency`, {
        imei
      });

      if (response.data?.success) {
        setRealTime(false);
        setOpenModal(false);
      } else {
        console.log('Failed to stop real-time updates in handleStopPublish2');
      }
    } catch (err) {
      console.log(err.response?.data?.error || 'Network error in handleStopPublish2');
    }
  };

  useEffect(() => {
    return () => {
      handleStopPublish2().catch(() => { });
    };
  }, [imei]);

  // const metrics2 = [
  //   { key: 'ptotkwh1', label: 'Cumulative Generated Energy', unit: 'kWh', color: '#68ff94', precision: 2, max: 10000, icon: <Insights /> },
  //   { key: 'ptothr1', label: 'Cumulative Run Hours', unit: 'Hr', color: 'rgb(255, 196, 0)', precision: 2, max: 10000, icon: <Timeline /> },
  //   { key: 'poptotwd1', label: 'Total Water Discharge', unit: 'Liter', color: '#ffb702ff', precision: 2, max: 100000, icon: <WaterDrop /> },
  //   { key: 'pdkwh1', label: 'Today Generated Energy', unit: 'kWh', color: '#6bfff7', precision: 2, max: 100, icon: <EnergySavingsLeaf /> },
  //   { key: 'pdhr1', label: 'Today Run Hours', unit: 'Hr', color: '#ffa94d', precision: 2, max: 24, icon: <Schedule /> },
  //   { key: 'popdwd1', label: 'Today Water Discharge', unit: 'Liter', color: '#ff1aece8', precision: 2, max: 1000, icon: <WaterDrop /> },
  //   { key: 'pdc1v1', label: 'DC Input Voltage', unit: 'V', color: '#00d5ffff', precision: 2, max: 500, icon: <Bolt /> },
  //   { key: 'pdc1i1', label: 'DC Input Current', unit: 'A', color: '#00ff73ff', precision: 2, max: 15, icon: <ElectricalServices /> },
  //   { key: 'popv1', label: 'Output Voltage', unit: 'V', color: '#9c67ffff', precision: 2, max: 300, icon: <ElectricalServices /> },
  //   { key: 'popi1', label: 'Output Current', unit: 'A', color: '#0dbeffff', precision: 2, max: 20, icon: <FlashOn /> },
  //   { key: 'popkw1', label: 'Output Power', unit: 'kW', color: '#ff6200ff', precision: 2, max: 10, icon: <Bolt /> },
  //   { key: 'popfreq1', label: 'Output Frequency', unit: 'Hz', color: '#00ffb7ff', precision: 2, max: 60, icon: <Speed /> },
  //   { key: 'popflw1', label: 'Flow Speed', unit: 'LPM', color: '#91ff5bff', precision: 2, max: 5, icon: <Waves /> },
  //   { key: 'rpm', label: 'RPM', unit: '', color: '#00ffffff', precision: 2, max: 5, icon: <Autorenew /> },
  // ];

  // new real time data cards (3-column layout matching diagram)
    const metrics2 = [
    // Row 1: PV Power | Today Generated Energy | Grid Power
    { key: 'dckw1', label: 'PV Power', unit: 'W', color: '#ffa801', precision: 2, max: 1500, icon: <Bolt /> },
    { key: 'tkwh', label: 'Today Generated Energy', unit: 'KWh', color: '#6bfff7', precision: 2, max: 100, icon: <EnergySavingsLeaf /> },
    { key: 'cgridpow', label: 'Grid Power', unit: 'W', color: '#f97316', precision: 2, max: 20, icon: <Bolt /> },

    // Row 2: PV Voltage | Lifetime Generated Energy | Grid Voltage
    { key: 'dcv1', label: 'PV Voltage', unit: 'V', color: '#00d5ff', precision: 2, max: 1000, icon: <Bolt /> },
    { key: 'lkwh', label: 'Lifetime Generated Energy', unit: 'kWh', color: '#68ff94', precision: 2, max: 100000, icon: <Insights /> },
    { key: 'cgridvol', label: 'Grid Voltage', unit: 'V', color: '#6366f1', precision: 2, max: 300, icon: <ElectricalServices /> },

    // Row 3: PV Current | Today Running Houre | Grid Current
    { key: 'dci1', label: 'PV Current', unit: 'A', color: '#00ff73', precision: 2, max: 30, icon: <ElectricalServices /> },
    { key: 'ton', label: 'Today Running Hour', unit: 'Hr', color: '#ffa94d', precision: 2, max: 24, icon: <Schedule /> },
    { key: 'cgridcur', label: 'Grid Current', unit: 'A', color: '#06b6d4', precision: 2, max: 50, icon: <FlashOn /> },

    // Row 4: Inverter Temp | Lifetime Running Hours | Grid Frequency
    { key: 'temp', label: 'Inverter Temp', unit: '°C', color: '#ffc400', precision: 2, max: 100, icon: <Thermostat /> },
    { key: 'lon', label: 'Lifetime Running Hours', unit: 'Hr', color: '#ffc048', precision: 2, max: 50000, icon: <Timeline /> },
    { key: 'cgridfreq', label: 'Grid Frequency', unit: 'Hz', color: '#14b8a6', precision: 2, max: 65, icon: <Speed /> },

    // Row 5: Monthly Generated Energy
    { key: 'cmgenen', label: 'Monthly Generated Energy', unit: 'kWh', color: '#10b981', precision: 2, max: 10000, icon: <EnergySavingsLeaf /> },
  ];


  useEffect(() => {
    const initialHistory = {};
    metrics2.forEach(metric => {
      initialHistory[metric.key] = generateInitialData(metric.key, metric.max);
    });
    setMetricHistory(initialHistory);
    setLoading(false);
  }, []);

  const pulse = keyframes`
    0% {transform: scale(1); opacity: 1; }
    50% {transform: scale(1.15); opacity: 0.8; }
    100% {transform: scale(1); opacity: 1; }
  `;

  useEffect(() => {
    const handlePumpData = (data) => {
        console.log("\n========== WEBSOCKET INCOMING ==========");

  console.log("COMPLETE WEBSOCKET DATA:");
  console.log(JSON.stringify(data, null, 2));

  console.log("IMEI:", data?.IMEI ?? data?.imei);

  console.log("PV POWER:", data?.dckw1);
  console.log("PV VOLTAGE:", data?.dcv1);
  console.log("PV CURRENT:", data?.dci1);

  console.log("TODAY ENERGY:", data?.tkwh);
  console.log("LIFETIME ENERGY:", data?.lkwh);

  console.log("GRID POWER:", data?.cgridpow);
  console.log("GRID VOLTAGE:", data?.cgridvol);
  console.log("GRID CURRENT:", data?.cgridcur);
  console.log("GRID FREQUENCY:", data?.cgridfreq);

  console.log("INVERTER TEMP:", data?.temp);

  console.log("========================================\n");
      const incomingImei =
        (data && (data.IMEI ?? data.imei ?? data.imei_no ?? data.imeiNumber)) ||
        (data && data.__lastRaw && (data.__lastRaw.IMEI ?? data.__lastRaw.imei));
      if (!incomingImei) return;
      if (String(incomingImei) !== String(imei)) {
        return;
      }
      setPumpData((prev) => ({ ...prev, ...data }));

      setMetricHistory((prev) => {
        const updated = { ...prev };
        metrics2.forEach((metric) => {
          if (data[metric.key] !== undefined) {
            updated[metric.key] = [
              ...(updated[metric.key] || []).slice(-29),
              {
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                value: Number(data[metric.key]),
              },
            ];
          }
        });
        return updated;
      });
    };

    if (realTime) {
      if (!webSocketService.getConnectionState()) webSocketService.connect();

      if (!wsSubscribedRef.current) {
        webSocketService.subscribe('pump-data', handlePumpData);
        wsSubscribedRef.current = true;
      }

      const connectionChecker = setInterval(() => {
        if (!webSocketService.getConnectionState()) {
          webSocketService.connect();
        }
      }, 5000);

      return () => {
        clearInterval(connectionChecker);
        if (wsSubscribedRef.current) {
          webSocketService.unsubscribe('pump-data', handlePumpData);
          wsSubscribedRef.current = false;
        }
      };
    } else {

      if (wsSubscribedRef.current) {
        webSocketService.unsubscribe('pump-data', handlePumpData);
        wsSubscribedRef.current = false;
      }
    }
  }, [realTime, imei]);



  const getDeviceData = async () => {
    try {
      const response = await axios.get(`${baseURL}/single-devices/${imei}`);
      const last = response?.data?.data?.lastData || {};

      const computedMsgId = `${String(last.MSGID ?? last.msgid ?? 0)}${String(last.IMEI ?? last.imei ?? '')}`;
      const serialNo = last.SERIALNO ?? last.serialno ?? `CNX-Test-${last.SERIALNO ?? last.SERIALNO ?? ''}`;
      const indexVal = last.INDEX ?? last.index ?? last.Idx ?? last.MsgIndex ?? null;

      const dataNew = {
        TIMESTAMP: last.TIMESTAMP || '',
        TYPE: 'ONDEMAND',
        CMD: 'READ',
        MSGID: computedMsgId,
        IMEI: last.IMEI || last.imei || '',
        SERIALNO: serialNo,
        __lastRaw: last
      };

      setDeviceData(dataNew);
      // DO NOT setPumpData here — we want UI empty until realtime is enabled
    } catch (err) {
      setError(err.response?.data?.error || "Network error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getDeviceData();
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const generateInitialData = (metricKey, maxValue) => {
    const now = new Date();
    return Array.from({ length: 5 }, (_, i) => {
      const time = new Date(now);
      time.setMinutes(time.getMinutes() - (4 - i) * 2);
      let value;
      switch (metricKey) {
        case 'popv1':
          value = Math.floor(180 + Math.random() * 60);
          break;
        case 'popi1':
          value = Math.random() * 5 + 2;
          break;
        case 'popkw1':
          value = Math.random() * 2 + 1.5;
          break;
        case 'rpm':
          value = Math.floor(1500 + Math.random() * 1000);
          break;
        default:
          value = Math.floor(Math.random() * maxValue * 0.8 + maxValue * 0.2);
      }
      return {
        time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        value: value
      };
    });
  };

  const formatDateTime = (date) => format(date, 'dd/MM/yyyy HH:mm:ss');

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  const getCurrentMetric = () => metrics2.find(m => m.key === currentGraphMetric) || metrics2[0];

  const handleToggleChange = () => {
    if (!realTime) setOpenModal(true);
    else setRealTime(false);
  };

  const handleApplyFrequency = async () => {
    if (!deviceData?.IMEI) {
      await getDeviceData();
    }

    try {
      const response = await axios.post(`${baseURL}/set-realtime-frequency`, {
        imei,
        frequency,
        deviceData
      });

      if (response.data?.success) {
        const last = deviceData?.__lastRaw || {};
        const computedMsgId = `${String(last.MSGID ?? last.msgid ?? 0)}${String(last.IMEI ?? last.imei ?? '')}`;
        const serialNo = last.SERIALNO ?? last.serialno ?? `Getting Serial No`;
        const indexVal = last.INDEX ?? last.index ?? null;

        setPumpData(prev => ({
          ...prev,
          ...last,
          MSGID: computedMsgId,
          msgId: computedMsgId,
          SERIALNO: serialNo,
          asn11: serialNo,
          INDEX: indexVal,
          index: indexVal,
          CFLTBIT: last.CFLTBIT !== undefined ? Number(last.CFLTBIT) : (prev?.CFLTBIT ?? 0),
          CINVTEMP: last.CINVTEMP ?? last.cinvtemp ?? prev?.CINVTEMP ?? null,
        }));

        setRealTime(true);
        setOpenModal(false);
      } else {
        console.error('Failed to enable real-time updates');
      }
    } catch (err) {
      console.error(err.response?.data?.error || 'Network error');
    }
  };

  const handleStopPublish = async () => {
    try {
      const response = await axios.post(`${baseURL}/remove-realtime-frequency`, { imei });
      if (response.data?.success) {
        setRealTime(false);
        setOpenModal(false);
      } else {
        setError('Failed to stop real-time updates');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Network error');
    }
  };

  const handleCloseModal = () => setOpenModal(false);

  const getFaultDescription = (code) => {
    if (!code) return "No Fault";
    const map = {
      1: "DC_BUS_OV_FAULT",
      2: "PV_UV_FAULT",
      4: "PV_OV_FAULT",
      8: "PV_OC_FAULT",
      16: "GRID_OVER_VOLTAGE_FAULT",
      32: "GRID_OVER_CURRENT_FAULT",
      64: "GRID_UV_FAULT",
      128: "GRID_OVER_FREQ_FAULT",
      256: "GRID_UNDER_FREQ_FAULT",
      512: "GRID_ERROR",
      1024: "EARTH_LKG_FAULT",
      2048: "OVER_TEMP_FAULT",
      4096: "PVGFD_DETECTION_FAULT",
      8192: "ISLANDING_DETECTION_FAULT",
      16384: "ISLANDING_FREQ_FAULT",
      32768: "ISLANDING_ENVELOPE_FAULT",
      65536: "ISLANDING_NORMAL_FAULT",
      131072: "GRID_PHASE_ERROR_FAULT",
      262144: "GRID_RELAY_FLT_FAULT",
      524288: "PLL_LOCK_FAILURE_FAULT",
      1048576: "OUTPUT_HIGH_INRUSH_FLT",
      2097152: "OUTPUT_SC_FLT",
    };
    const active = Object.keys(map)
      .map(k => Number(k))
      .filter(bit => (code & bit) === bit)
      .map(bit => map[bit]);
    return active.length ? active.join(', ') : 'Unknown Fault Code';
  };

  const getChipConfig = (key, value) => {
    switch (key) {
      case "prunst1":
        return {
          label: value && value !== "0" ? "ON" : !value ? "-" : "OFF",
          color: value !== "0" ? "success.dark" : "error.dark"
        };
      case "CFLTBIT":
      case "ft5":
        return {
          label: Number(value) ? getFaultDescription(Number(value)) : 'No Fault',
          color: Number(value) ? "error.dark" : "success.dark"
        };
      default:
        return null;
    }
  };

  const getStatusValue = (key) => {
    if (!key) return '--';
    if (pumpData?.[key] !== undefined && pumpData[key] !== null) return pumpData[key];
    const up = key.toUpperCase();
    if (pumpData?.[up] !== undefined && pumpData[up] !== null) return pumpData[up];
    const alt = {
      msgId: 'MSGID',
      asn11: 'SERIALNO',
      index: 'INDEX',
      prunst1: 'PRUNST1',
      CFLTBIT: 'CFLTBIT',
      cinvtemp: 'CINVTEMP'
    };
    if (alt[key] && pumpData?.[alt[key]] !== undefined) return pumpData[alt[key]];
    if (deviceData?.[key] !== undefined) return deviceData[key];
    if (alt[key] && deviceData?.[alt[key]] !== undefined) return deviceData[alt[key]];
    return '--';
  };

  return (
    <Box
      sx={{
        minHeight: "84vh",
        background: "linear-gradient(135deg,#eef2f3 0%,#dfe9f3 100%)",
        p: { xs: 2, md: 4 },
        display: "flex",
        flexDirection: "column",
        gap: 3
      }}
    >

      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          backdropFilter: "blur(10px)",
          background: "rgba(255,255,255,0.85)",
          borderRadius: 3,
          p: 3,
          mb: 1,
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box
            sx={{
              p: 1.5,
              borderRadius: 3,
              background:
                "linear-gradient(135deg,#667eea,#764ba2)",
              color: "#fff",
            }}
          >
            <QueryStats />

          </Box>

          <Box>
            <Typography variant="h5" fontWeight={700}>
              Real-Time Pump Monitoring
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ color: "#2c333d" }}>
              IMEI: {imei}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
              <Chip icon={<AccessTime fontSize="small" />} label={formatDateTime(new Date(currentTime))} size="small"
                sx={{ backgroundColor: 'rgba(0, 255, 229, 0.2)', color: '#005963', fontWeight: 'medium', '& .MuiChip-icon': { color: '#005963', fontSize: '1rem' } }} />
              {realTime ? (
                <Chip
                  label="LIVE"
                  size="small"
                  sx={{
                    backgroundColor: "#ef4444",
                    color: "#fff",
                    fontWeight: "bold"
                  }}
                />
              ) : null}
            </Box>
          </Box>
        </Box>


        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <FormControlLabel control={<Switch
            checked={realTime}
            onChange={handleToggleChange}
            sx={{

              padding: 1,
              '& .MuiSwitch-switchBase': {
                padding: 1,
                '&.Mui-checked': {
                  transform: 'translateX(22px)',
                  color: '#fff',
                  '& + .MuiSwitch-track': {
                    background: 'linear-gradient(135deg,#667eea,#764ba2)',
                    opacity: 1,
                    border: 0,
                  },
                },
              },
              '& .MuiSwitch-thumb': {
                width: 22,
                height: 22,
                boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
              },
              '& .MuiSwitch-track': {
                borderRadius: 20,
                backgroundColor: '#cbd5e1',
                opacity: 1,
              },
            }}
          />} label="Real-Time" sx={{ mr: 2, color: '#000000', }} />
          {realTime === true && (
            <Button variant="contained" color="error" size="small" onClick={handleStopPublish} sx={{ ml: 2, textTransform: 'none', borderRadius: 1, padding: '4px 12px' }}>
              Stop
            </Button>
          )}
        </Box>
      </Box>


      <Divider sx={{ borderColor: "#76a5e2" }} />

      {/*  top real time data cards */}
      <Box sx={{ width: "100%" }}>
        <Grid container spacing={1.1}>
          {[
            { key: 'index', name: 'Index', unit: '', color: '#00ffffff', icon: <Memory /> },
            { key: 'msgId', name: 'Device IMEI', unit: '', color: '#ffbb00ff', icon: <Tune /> },
            { key: 'asn31', name: 'Device Serial No', unit: '', color: '#e75dffff', icon: <Settings /> },
            { key: 'ist', name: 'GTI Status', unit: '', color: '#00ff0dff', icon: <PowerSettingsNew /> },
            { key: 'ft5', name: 'Fault Code', unit: '', color: '#ff3838', icon: <Settings /> }
          ].map((metric, index) => {
            const value = getStatusValue(metric.key);
            const shouldShow = realTime === true;
            const displayText = shouldShow ? (value ?? '--') : '--';
            const showFault =
              shouldShow &&
              (metric.key === 'CFLTBIT' || metric.key === 'ft5') &&
              value !== '--' &&
              Number(value) !== 0 &&
              !Number.isNaN(Number(value));
            const chipConfig = shouldShow ? getChipConfig(metric.key, value) : null;

            return (
              <Grid item key={index} xs={12} sm={6} md={4} xl={2}>
                <Card
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (
                      (e.key === 'Enter' || e.key === ' ') &&
                      !nonGraphMetrics.includes(metric.key)
                    ) {
                      setCurrentGraphMetric(metric.key);
                    }
                  }}
                  onClick={() => {
                    if (!nonGraphMetrics.includes(metric.key)) {
                      setCurrentGraphMetric(metric.key);
                    }
                  }}

                  sx={{
                    borderRadius: 3,
                    background: "#ffffff",
                    height: "7rem",
                    boxShadow: "0 8px 25px rgba(0,0,0,0.06)",
                    "& h3, & h6, & p": {
                      color: "#575757 !important",
                    },
                    border: currentGraphMetric === metric.key
                      ? `2px solid ${metric.color}`
                      : "1px solid #e5e7eb",
                    cursor: "pointer",
                    transition: "all .2s ease",
                    "&:hover": {
                      transform: "translateY(-3px)",
                      boxShadow: "0 12px 30px rgba(0,0,0,0.12)"
                    }
                  }}
                >

                  <CardContent sx={{ p: 1.2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.8 }}>
                      <Typography variant="body2" sx={{ color: '#000', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        {React.cloneElement(metric.icon, { sx: { color: metric.color, fontSize: 28, mr: 0.5 } })}
                        {metric.name}
                      </Typography>
                      {metric.unit && <Typography variant="caption" sx={{ color: '#ffc400ff', fontWeight: 'bold', fontSize: 20, }}>{metric.unit}</Typography>}
                    </Box>


                    <Box>
                      {showFault ? (
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'flex-start',
                            gap: 1.5,
                            ml: 1.5,
                          }}
                        >
                          <Box
                            sx={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              bgcolor: '#f83939ff',
                              color: 'white',
                              fontWeight: 700,
                              fontSize: '0.85rem',
                              borderRadius: '999px',
                              px: 1.5,
                              py: 0.25,
                              minWidth: 40,
                              boxShadow: '0 0 10px rgba(255,0,0,0.5)',
                              textAlign: 'center',
                            }}
                          >
                            {value}
                          </Box>

                          <Typography
                            variant="body2"
                            noWrap
                            title={getFaultDescription(Number(value))}
                            sx={{
                              color: '#42a5f5',
                              fontWeight: 700,
                              fontSize: '0.95rem',
                              textAlign: 'left',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              minWidth: 0,
                            }}
                          >
                            {getFaultDescription(Number(value))}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography
                          variant="body1"
                          sx={{
                            color: '#0f172a',
                            fontSize: '1.25rem',
                            fontWeight: '700',
                            lineHeight: 1.2,
                            fontFamily: 'monospace',
                            ml: 1.5,
                          }}
                        >
                          {displayText}
                        </Typography>
                      )}
                    </Box>
                    {chipConfig && !showFault ? (
                      <Box sx={{ mt: 1, display: 'flex' }}>
                        <Chip label={chipConfig.label} size="small" sx={{ bgcolor: chipConfig.color, color: "white", fontSize: '0.7rem', fontWeight: 'bold', height: '24px', px: 1, borderRadius: '999px', ml: 1 }} />
                      </Box>
                    ) : null}
                  </CardContent>

                </Card>
              </Grid>
            );

          })}
        </Grid>
      </Box>

      <Divider sx={{ bgcolor: '#76a5e2' }} />

      <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', lg: 'row' } }}>
        <Box sx={{ width: { xs: '100%', lg: '100%' } }}>
          <Grid container spacing={2}>
            {metrics2.map((metric, index) => {
              const rawValue = pumpData?.[metric.key];
              const showMetric = realTime === true && typeof rawValue === 'number' && Number.isFinite(rawValue);
              const displayValue = showMetric ? rawValue.toFixed(metric.precision) : '--';
              const progressValue = showMetric ? Math.min((rawValue / metric.max) * 100, 100) : 0;

              return (
                <Grid item key={index} xs={12} sm={6} md={4} xl={4}>
                  <Card
                    role="button"
                    tabIndex={0}
                    onClick={() => { console.log('set graph ->', metric.key); setCurrentGraphMetric(metric.key); }}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { setCurrentGraphMetric(metric.key); } }}
                    sx={{
                      borderRadius: 3,
                      background: "#ffffff",
                      border: currentGraphMetric === metric.key
                        ? `2px solid ${metric.color}`
                        : "1px solid #e5e7eb",
                      boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
                      "& h3, & h6, & p": {
                        color: "#1e293b !important",
                      },
                      cursor: "pointer",
                      transition: "all .2s ease",
                      "&:hover": {
                        transform: "translateY(-3px)",
                        boxShadow: "0 15px 35px rgba(0,0,0,0.15)"
                      }
                    }}
                  >
                    {/* <Divider sx={{ bgcolor: 'rgba(17, 160, 243, 1)' }} /> */}

                    <CardContent sx={{ p: 1.2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.8 }}>
                        <Typography variant="body2" sx={{ color: '#000', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          {React.cloneElement(metric.icon, { sx: { color: metric.color, fontSize: 28, mr: 0.5 } })}
                          {metric.label}
                        </Typography>
                        {metric.unit && <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 'bold' }}>{metric.unit}</Typography>}
                      </Box>

                      <Typography variant="h4" sx={{ color: metric.color, fontWeight: 'bold', my: 1 }}>
                        {displayValue}
                      </Typography>

                      <LinearProgress variant="determinate" value={progressValue} sx={{ height: 6, borderRadius: 3, bgcolor: "#f1f5f9", '& .MuiLinearProgress-bar': { bgcolor: metric.color, borderRadius: 3 } }} />
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}

          </Grid>
        </Box>
        <Box sx={{ width: { xs: '100%', lg: '50%' } }}>
          <Card
            sx={{
              height: "100%",
              borderRadius: 3,
              background: "#ffffff",
              "& h3, & h6, & p": {
                color: "#1e293b !important",
              },
              boxShadow: "0 12px 35px rgba(0,0,0,0.1)"
            }}
          >
            <CardContent sx={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="h6" sx={{ color: '#000', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Insights sx={{ color: getCurrentMetric().color }} />
                  {getCurrentMetric().label} Trend
                </Typography>

                {realTime ? (
                  <Chip label="LIVE" size="small" sx={{ backgroundColor: 'red', color: 'white', fontWeight: 'bold', animation: 'blink 1.5s infinite', '@keyframes blink': { '0%': { opacity: 1 }, '50%': { opacity: 0.3 }, '100%': { opacity: 1 } } }} />
                ) : null}
              </div>

              <Box sx={{ height: 300, mb: 2 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metricHistory[currentGraphMetric] || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={getCurrentMetric().color} stopOpacity={0.8} />
                        <stop offset="95%" stopColor={getCurrentMetric().color} stopOpacity={0.1} />
                      </linearGradient>
                    </defs>

                    <CartesianGrid strokeDasharray="3 3" stroke="#016efd" vertical={false} />
                    <XAxis dataKey="time" tick={{ fill: 'rgb(0, 0, 0)', fontSize: 12 }} stroke="rgb(0, 0, 0)" />
                    <YAxis domain={[0, getCurrentMetric().max || 'auto']} tick={{ fill: 'rgba(0, 0, 0, 0.7)', fontSize: 12 }} stroke="rgb(0, 0, 0)" />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderColor: 'rgb(255, 255, 255)', color: 'white', borderRadius: 4 }} formatter={(value) => [`${value} ${getCurrentMetric().unit}`, 'Value']} labelStyle={{ color: 'rgb(255, 255, 255)' }} />

                    <Area type="monotone" dataKey="value" stroke={getCurrentMetric().color} fillOpacity={1} fill="url(#colorValue)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
              <Box
                sx={{
                  bgcolor: 'rgba(185, 185, 185, 0.18)',
                  borderRadius: 2,
                  p: 3,
                  mt: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  minHeight: 120,
                  width: 'fit-content',
                  mx: 'auto',
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    color: 'rgba(0, 0, 0, 0.8)',
                    mb: 1.5,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    fontWeight: 600,
                  }}
                >
                  {React.cloneElement(getCurrentMetric().icon, {
                    sx: {
                      color: getCurrentMetric().color,
                      fontSize: 35, // bigger icon
                      filter: `drop-shadow(0 0 8px ${getCurrentMetric().color})`,
                    },
                  })}
                  Current Value
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
                  <Typography
                    variant="h3" // was h4
                    sx={{
                      color: getCurrentMetric().color,
                      fontWeight: 'bold',
                      mr: 1,
                    }}
                  >
                    {(realTime === true &&
                      typeof pumpData?.[currentGraphMetric] === 'number')
                      ? pumpData[currentGraphMetric].toFixed(
                        getCurrentMetric().precision
                      )
                      : '--'}
                  </Typography>

                  <Typography
                    variant="h5"
                    sx={{ color: 'rgba(0, 0, 0, 0.7)' }}
                  >
                    {getCurrentMetric().unit}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>

      <Modal open={openModal} onClose={handleCloseModal} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 3, borderRadius: 2, width: 400, maxWidth: '90%', outline: 'none', boxShadow: '0 0 20px rgba(0,200,255,0.3)', background: 'linear-gradient(160deg,#001F3F 0%,#002B6B 50%,#004AAD 100%)' }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#80d8ff', display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <AccessTime sx={{ color: '#ffeb3b', animation: `${pulse} 2s infinite ease-in-out` }} />
            Set Frequency
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <FormControl size="small">
              <Select value={frequency} onChange={(e) => setFrequency(e.target.value)} sx={{ minWidth: 120, bgcolor: 'rgba(255,255,255,0.1)', color: 'white', borderRadius: 1, '& .MuiSvgIcon-root': { color: 'white' }, '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' }, '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#00e5ff' }, '& .MuiSelect-icon': { color: '#00e5ff' } }}>
                <MenuItem value={3}>3 sec</MenuItem>
                <MenuItem value={5}>5 sec</MenuItem>
                <MenuItem value={10}>10 sec</MenuItem>
                <MenuItem value={15}>15 sec</MenuItem>
              </Select>
            </FormControl>

            <Button variant="contained" onClick={handleApplyFrequency} sx={{ textTransform: 'none', px: 3, fontWeight: 'bold', bgcolor: '#00e5ff', color: '#001F3F', '&:hover': { bgcolor: '#00b8d4', color: '#fff' } }} startIcon={<Tune sx={{ color: '#001F3F' }} />}>
              Apply
            </Button>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
};

export default RealTimeDeviceData;