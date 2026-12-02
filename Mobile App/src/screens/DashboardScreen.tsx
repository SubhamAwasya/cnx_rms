// solar vfd ui
// solar vfd ui
// solar vfd ui
// solar vfd ui

// import React, { useEffect, useState } from 'react';
// import { useImei } from '../context/ImeiContext';

// import {
//   Modal,
//   ScrollView,
//   StatusBar,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View
// } from 'react-native';

// import { MaterialIcons } from '@expo/vector-icons';

// import { useRouter } from 'expo-router';
// import { Animated, AppState } from 'react-native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import api from '../services/api';
// import { getLastPumpHistory } from '../services/deviceApi';
// import { setMotorStatus } from '../services/motorApi';
// import { connectWS, disconnectWS } from '../services/socket';

// type PumpPayload = {
//   IMEI?: string;
//   PRUNST1?: string | number;
//   POPFREQ1?: number;
//   PDC1V1?: string;
//   POPV1?: number;
//   PDC1I1?: string;
//   POPI1?: number;
//   POPKW1?: number;
//   PDKWH1?: number;
//   PTOTKWH1?: number;
//   PDHR1?: number;
//   PTOTHR1?: number;
//   POPDWD1?: number;
//   POPTOTWD1?: number;
//   CINVTEMP?: number;
//   timestamp?: string;
//   sigstr?: number;
//   [key: string]: any;
// };

// const normalizePumpPayload = (p: any): PumpPayload => {
//   const src = p?.payload ?? p;

//   return {
//     PRUNST1: src.PRUNST1 ?? p.PRUNST1,
//     POPFREQ1: src.POPFREQ1 ?? p.popfreq1,
//     POPV1: src.POPV1 ?? p.popv1,
//     POPI1: src.POPI1 ?? p.popi1,
//     POPKW1: src.POPKW1 ?? p.popkw1,
//     PDC1V1: src.PDC1V1,
//     PDKWH1: src.PDKWH1 ?? p.pdkwh1,
//     PTOTKWH1: src.PTOTKWH1 ?? p.ptotkwh1,
//     PDC1I1: src.PDC1I1,

//     PDHR1: src.PDHR1,
//     PTOTHR1: src.PTOTHR1,

//     POPDWD1: src.POPDWD1,
//     POPTOTWD1: src.POPTOTWD1,

//     CINVTEMP: src.CINVTEMP ?? p.invtemp,

//     TIMESTAMP: p.TIMESTAMP ?? p.timestamp,
//     sigstr: p.sigstr,
//   };
// };

// /* ================= TIME FORMAT ================= */
// const formatTime = (ts?: string) => {
//   if (!ts) return '--';
//   const d = new Date(ts);
//   return d.toLocaleString('en-IN', {
//     day: '2-digit',
//     month: 'short',
//     year: 'numeric',
//     hour: '2-digit',
//     minute: '2-digit',
//     hour12: true,
//   });
// };

// export default function DashboardScreen() {
//   const insets = useSafeAreaInsets();
//   /* ================= IMEI ================= */
//   // const { imei, setImei } = useImei();
//   // const [imei, setImei] = useState<string | null>(null);
//   const { imei, setImei } = useImei();
//   const [imeiInput, setImeiInput] = useState('');
//   const router = useRouter();

//   // const [showImeiBox, setShowImeiBox] = useState(true);

//   /* ================= DATA ================= */
//   const [backend, setBackend] = useState<'ONLINE' | 'OFFLINE'>('OFFLINE');
//   const [deviceStatus, setDeviceStatus] = useState<any>(null);
//   const [pumpData, setPumpData] = useState<PumpPayload | null>(null);

//   /* 🔹 MOTOR STATES */
//   const [motorOn, setMotorOn] = useState(false);
//   const [motorPending, setMotorPending] = useState(false);
//   const [waitingForDevice, setWaitingForDevice] = useState(false);
//   const [confirmVisible, setConfirmVisible] = useState(false);
//   const [pendingMotorState, setPendingMotorState] = useState<boolean | null>(null);
//   const iconScale = React.useRef(new Animated.Value(0.5)).current;
//   const targetMotorStateRef = React.useRef<boolean | null>(null);

//   /*  motor */
//   const deviceOnline = deviceStatus?.status === 'online';
//   const loadLastHistoryFromDB = async (imei: string) => {
//     try {
//       const res = await getLastPumpHistory(imei);

//       const list = res.data?.data;
//       if (!Array.isArray(list) || list.length === 0) return;
//       const lastItem = list[0];
//       const payload = lastItem.payload;

//       if (!payload) return;

//       setPumpData(prev => ({
//         ...(prev ?? {}),
//         ...normalizePumpPayload({
//           ...payload,
//           TIMESTAMP: lastItem.timestamp,
//         }),
//       }));
//       const ts = lastItem.timestamp;
//       const offline = isDeviceOffline(ts);

//       setDeviceStatus({
//         status: offline ? 'offline' : 'online',
//         TIMESTAMP: ts,
//         rssi: payload.sigstr,
//       });

//       if (offline) {
//         setMotorOn(false);
//       }

//       if (offline) {
//         setMotorOn(false);
//       }
//       if (!offline && payload.PRUNST1 !== undefined) {
//         setMotorOn(String(payload.PRUNST1) === '1');
//       }

//     } catch (err) {
//       console.log('Failed to load last history', err);
//     }
//   };

//   useEffect(() => {
//     if (!imei) return;
//     const handleAppStateChange = async (nextState: string) => {
//       console.log('[APP STATE]', nextState);

//       if (nextState === 'background' || nextState === 'inactive') {
//         console.log('[APP STATE] App closed → stopping realtime');
//         try {
//           await api.post('/remove-realtime-frequency', { imei });
//           console.log('[APP STATE] Realtime stopped');
//         } catch (e) {
//           console.log('[APP STATE] Failed to stop realtime', e);
//         }
//       }
//     };

//     const subscription = AppState.addEventListener(
//       'change',
//       handleAppStateChange
//     );

//     return () => {
//       subscription.remove();
//     };
//   }, [imei]);

//   const isDeviceOffline = (timestamp?: string) => {
//     if (!timestamp) return true;

//     const last = new Date(timestamp).getTime();
//     const now = Date.now();

//     const diffMinutes = (now - last) / (1000 * 60);
//     return diffMinutes > 30;
//   };
//   /* ================= LOGOUT ================= */
//   const handleLogout = async () => {
//     await api.post('/remove-realtime-frequency', { imei }).catch(() => { });
//     await setImei(null);
//     setPumpData(null);
//     setDeviceStatus(null);
//     setMotorOn(false);
//     setMotorPending(false);
//     setWaitingForDevice(false);
//     router.replace('/(Auth)/login');
//   };

//   /* ================= BACKEND ================= */
//   const checkBackend = async () => {
//     try {
//       await api.get('/health');
//       setBackend('ONLINE');
//     } catch {
//       setBackend('OFFLINE');
//     }
//   };

//   /* ================= WEBSOCKET ================= */

//   const startRealtime = async () => {
//     if (!imei) return;
//     try {
//       const payload = {
//         IMEI: imei,
//         CMD: 'READ',
//         TYPE: 'ONDEMAND',
//         MSGID: imei,
//         TIMESTAMP: new Date().toISOString(),
//       };
//       await api.post('/set-realtime-frequency', {
//         imei,
//         frequency: 35,
//         deviceData: payload,
//       });
//     } catch (err) {
//       console.log('[DASHBOARD] Realtime request FAILED', err);
//     }
//   };

//   const stopRealtime = async () => {
//     if (!imei) return;

//     await api.post('/remove-realtime-frequency', { imei });
//   };

//   useEffect(() => {
//     if (!imei) return;

//     loadLastHistoryFromDB(imei);
//     startRealtime();

//     const handler = (msg: any) => {

//       if (msg.type === 'pump-data') {

//         const wsImei =
//           msg?.data?.imei ||
//           msg?.data?.data?.imei ||
//           msg?.data?.data?.IMEI;

//         if (String(wsImei) !== String(imei)) return;

//         const data =
//           msg?.data?.data?.payload ??
//           msg?.data?.data ??
//           msg?.data;

//         setPumpData(prev => ({
//           ...(prev ?? {}),
//           ...normalizePumpPayload(data),
//         }));

//         const ts = data.TIMESTAMP ?? data.timestamp;
//         const offline = isDeviceOffline(ts);

//         setDeviceStatus({
//           status: offline ? 'offline' : 'online',
//           TIMESTAMP: ts,
//           rssi: data.sigstr,
//         });

//         if (offline) {
//           setMotorOn(false);
//         }

//         console.log(
//           "PRUNST1 = ",
//           data.PRUNST1,
//           "FREQ = ",
//           data.POPFREQ1
//         );

//         if (data.PRUNST1 !== undefined) {
//           const actualState = String(data.PRUNST1) === '1';

//           console.log(
//             "REAL MOTOR STATUS = ",
//             actualState
//           );

//           setMotorOn(actualState);
//           setMotorPending(false);
//         }
//       }

//       if (msg.type === 'config' && msg.data?.CMSTATUS !== undefined) {
//         console.log('[CONFIG ACK]', msg.data.CMSTATUS);

//         setMotorOn(msg.data.CMSTATUS === 1);
//       }
//     };

//     connectWS(handler);

//     return () => {
//       stopRealtime();
//       disconnectWS(handler);
//     };

//   }, [imei]);

//   const startBounce = () => {
//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(iconScale, {
//           toValue: 1.15,
//           duration: 600,
//           useNativeDriver: true,
//         }),
//         Animated.timing(iconScale, {
//           toValue: 1,
//           duration: 600,
//           useNativeDriver: true,
//         }),
//       ])
//     ).start();
//   };

//   const stopBounce = () => {
//     iconScale.stopAnimation();
//     iconScale.setValue(1);
//   };

//   useEffect(() => {
//     confirmVisible ? startBounce() : stopBounce();
//     return () => stopBounce();
//   }, [confirmVisible]);

//   const confirmMotorAction = async () => {
//     if (pendingMotorState === null || motorPending) return;

//     try {
//       setMotorPending(true);
//       setConfirmVisible(false);

//       await setMotorStatus(imei!, pendingMotorState);
//       setTimeout(() => {
//         startRealtime();
//       }, 7000);

//       setTimeout(() => {
//         startRealtime();
//       }, 10000);
//       setConfirmVisible(false);
//       setTimeout(() => {
//         getMotorCurrentStatus();
//       }, 1500);

//     } catch {
//       setMotorOn(!pendingMotorState);
//     }
//   };

//   const getMotorCurrentStatus = async () => {
//     if (!imei) return;

//     const payload = {
//       topic: `iiot-1/standalonesolarpump/${imei}/config/sub`,
//       timestamp: new Date().toISOString(),
//       type: 'config',
//       cmd: 'read',
//       msgid: '130',
//       CMSTATUS: 0,
//     };

//     await api.post('/set-realtime-frequency', payload);
//   };

//   const getSignalStrength = (RSSI: number) => {
//     if (RSSI === 1 || !RSSI) return { label: 'Weak', color: '#f44336' };
//     if (RSSI === 2) return { label: 'Average', color: '#ff9800' };
//     if (RSSI === 3) return { label: 'Good', color: '#4782dbff' };
//     if (RSSI === 4) return { label: 'Excellent', color: '#00ff08ff' };
//     return { label: 'Excellent', color: '#4caf50' };
//   };

//   useEffect(() => {
//     if (!waitingForDevice) return;

//     const timer = setTimeout(() => {
//       setWaitingForDevice(false);
//       setMotorPending(false);
//     }, 60000);

//     return () => clearTimeout(timer);
//   }, [waitingForDevice]);

//   /*================================================ */

//   const getFaultDescription = (code?: string | number): string => {
//     if (code === undefined || code === null) return 'No Fault';
//     const faultMap: Record<number, string> = {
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
//       1024: "Low Power",
//     };
//     const numericCode = Number(code);
//     if (!Number.isInteger(numericCode) || numericCode <= 0) {
//       return 'No Fault';
//     }
//     return faultMap[numericCode] ?? 'No Fault';
//   };

//   /*================================================ */

//   return (
//     <View style={styles.root}>
//       <StatusBar backgroundColor="#ffffff" barStyle="dark-content" />

//       {/* Motor MODAL */}
//       <Modal
//         visible={confirmVisible}
//         transparent
//         animationType="fade"
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalBox}>

//             {/* ICON + TITLE */}
//             <View style={styles.modalTitleWrap}>

//               {/* Animated Background ONLY */}
//               <Animated.View
//                 style={[
//                   styles.modalIconCircle,
//                   {
//                     transform: [{ scale: iconScale }],
//                   },
//                 ]}
//               />

//               {/* Static Icon */}
//               <View style={styles.modalIconAbsolute}>
//                 <MaterialIcons name="info" size={38} color="#dc2626" />
//               </View>

//               <Text style={styles.modalTitle}>
//                 {pendingMotorState ? 'Start Motor' : 'Stop Motor'}
//               </Text>

//             </View>

//             {/* CONFIRM TEXT */}
//             <Text style={styles.modalDesc}>
//               Are you sure you want to{' '}
//               <Text style={{ fontWeight: '900' }}>
//                 {pendingMotorState ? 'START' : 'STOP'}
//               </Text>{' '}
//               the motor?
//             </Text>

//             {/* ACTION BUTTONS */}
//             <View style={styles.modalBtnRow}>
//               <TouchableOpacity
//                 style={[styles.modalBtn, styles.cancelBtn]}
//                 onPress={() => setConfirmVisible(false)}
//               >
//                 <Text style={styles.modalBtnText}>CANCEL</Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={[styles.modalBtn, styles.confirmBtn]}
//                 onPress={confirmMotorAction}
//               >
//                 <Text style={styles.modalBtnText}>YES</Text>
//               </TouchableOpacity>
//             </View>

//           </View>
//         </View>

//       </Modal>

//       {/* HEADER */}
//       <View style={[
//         styles.header,
//         { paddingTop: 15 + insets.top }
//       ]}>
//         {/* LEFT SIDE */}
//         <View style={styles.headerLeft}>
//           <MaterialIcons name="dashboard" size={26} color="#f89007ff" />
//           <Text style={styles.headerTitle}>Dashboard</Text>
//         </View>

//         {/* RIGHT SIDE */}
//         <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
//           <MaterialIcons name="logout" size={20} color="#ffffffff" />
//         </TouchableOpacity>
//       </View>

//       <ScrollView
//         contentContainerStyle={[
//           styles.container,
//           { paddingBottom: insets.bottom + 24 }
//         ]}
//       >

//         {/* STATUS */}
//         <View style={styles.statusRow}>
//           <StatusTile
//             title="Device"
//             value={deviceStatus?.status ?? '--'}
//             active={deviceStatus?.status === 'online'}
//             icon="devices"
//             color="#16a34a"
//           />
//           <StatusTile
//             title="Motor"
//             value={motorOn ? 'ON' : 'OFF'}
//             active={motorOn}
//             icon="power-settings-new"
//             color={motorOn ? '#16a34a' : '#dc2626'}
//           />
//         </View>

//         <Section title="DEVICE INFORMATION" />

//         {/* <InfoRow icon="fingerprint" label="IMEI" value={imeiInput} color="#334155" /> */}
//         <InfoRow icon="fingerprint" label="IMEI" value={imei ?? '--'} />

//         {(() => {
//           const rssi = deviceStatus?.rssi ?? pumpData?.sigstr;
//           const signal = getSignalStrength(rssi);

//           return (
//             <InfoRow
//               icon="signal-cellular-alt"
//               label="Signal Strength"
//               value={signal.label}
//               color={signal.color}
//             />
//           );
//         })()}

//         <InfoRow
//           icon="access-time"
//           label="Last Update"
//           value={formatTime(deviceStatus?.TIMESTAMP || pumpData?.TIMESTAMP)}
//           color="#64748b"
//         />

//         {/* MOTOR */}
//         <TouchableOpacity
//           style={[
//             styles.motorButton,
//             motorOn ? styles.motorOff : styles.motorOn,
//             motorPending && { opacity: 0.6 },
//             !deviceOnline && { opacity: 0.4 },
//           ]}
//           onPress={() => {
//             setPendingMotorState(!motorOn);
//             setConfirmVisible(true);
//           }}

//           disabled={motorPending || !deviceOnline}
//         >

//           <MaterialIcons name="power-settings-new" size={30} color="#ffffff" />
//           <Text style={styles.motorText}>
//             {motorPending ? 'PLEASE WAIT...' : motorOn ? 'STOP MOTOR' : 'Start Motor'}
//           </Text>
//           {/* {waitingForDevice && (
//             <Text style={styles.waitingText}>
//               Command sent, waiting for device response...
//             </Text>
//           )} */}
//         </TouchableOpacity>

//         {/* <Section title="LIVE PARAMETERS" /> */}
//         <View style={styles.grid}>
//           <Metric
//             icon="solar-power"
//             title="Solar Input Voltage"
//             value={pumpData?.PDC1V1 ?? '--'}
//             unit="V"
//             color="#f59e0b"
//           />
//           <Metric
//             icon="show-chart"
//             title="Solar Input Current"
//             value={pumpData?.PDC1I1 ?? '--'}
//             unit="A"
//             color="#22c55e"
//           />

//           <Metric
//             icon="electrical-services"
//             title="Motor Output Voltage"
//             value={pumpData?.POPV1 ?? '--'}
//             unit="V"
//             color="#2563eb"
//           />

//           <Metric
//             icon="timeline"
//             title="Motor Output Current"
//             value={pumpData?.POPI1 ?? '--'}
//             unit="A"
//             color="#16a34a"
//           />

//           <Metric
//             icon="speed"
//             title="Motor Output Frequency"
//             value={pumpData?.POPFREQ1 ?? '--'}
//             unit="Hz"
//             color="#0ea5e9"
//           />

//           <Metric
//             icon="power"
//             title="Motor Output Power"
//             value={pumpData?.POPKW1 ?? '--'}
//             unit="kW"
//             color="#eab308"
//           />
//           <Metric
//             icon="thermostat"
//             title="Device Temperature"
//             value={pumpData?.CINVTEMP ?? '--'}
//             unit="°C"
//             color="#2563eb"
//           />
//           <Metric
//             icon="priority-high"
//             title="Fault Status"
//             value={getFaultDescription(pumpData?.FAULTCODE)}
//             unit=""
//             color="#dc2626"
//           />
//         </View>
//       </ScrollView>
//     </View>
//   );
// }
// /* ================= COMPONENTS ================= */

// const Section = ({ title }: any) => (
//   <Text style={styles.section}>{title}</Text>
// );

// const StatusTile = ({ title, value, active, icon, color }: any) => (
//   <View style={[styles.statusTile, active && styles.activeTile]}>
//     <MaterialIcons name={icon} size={22} color={active ? color : '#9ca3af'} />
//     <Text style={styles.statusTitle}>{title}</Text>
//     <Text style={styles.statusValue}>{value}</Text>
//   </View>
// );

// const InfoRow = ({ icon, label, value, color }: any) => (
//   <View style={styles.infoRow}>
//     <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
//       <MaterialIcons name={icon} size={18} color={color} />
//       <Text style={[styles.infoLabel, { marginLeft: 6 }]}>{label}</Text>
//     </View>
//     <Text style={styles.infoValue}>{value}</Text>
//   </View>
// );

// const Metric = ({ icon, title, value, unit, color }: any) => (
//   <View style={styles.metricCard}>
//     <MaterialIcons name={icon} size={22} color={color} />
//     <Text style={styles.metricTitle}>{title}</Text>
//     <Text style={styles.metricValue}>
//       {value} <Text style={styles.metricUnit}>{unit}</Text>
//     </Text>
//   </View>
// );

// /* ================= STYLES ================= */
// const styles = StyleSheet.create({
//   root: { flex: 1, backgroundColor: '#f8fafc', },

//   header: {
//     backgroundColor: '#ffffff',
//     paddingBottom: 16,
//     paddingHorizontal: 16,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     borderBottomLeftRadius: 22,
//     borderBottomRightRadius: 22,
//     elevation: 6,
//   },

//   headerLeft: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },

//   headerTitle: {
//     fontSize: 20,
//     fontWeight: '900',
//     color: '#0f172a',
//     marginLeft: 8,
//   },

//   logoutBtn: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#dc2626',
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 12,
//   },
//   container: { padding: 16 },
//   statusRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
//   statusTile: {
//     width: '32%',
//     backgroundColor: '#ffffff',
//     paddingVertical: 14,
//     borderRadius: 14,
//     alignItems: 'center',
//     borderWidth: 1,
//     borderColor: '#e5e7eb',
//   },
//   activeTile: { borderColor: '#22c55e' },
//   statusTitle: { fontSize: 11, color: '#64748b', marginTop: 4 },
//   statusValue: { fontSize: 14, fontWeight: '800', color: '#0f172a' },
//   section: { fontSize: 13, fontWeight: '900', color: '#2563eb', marginBottom: 10 },
//   infoRow: {
//     backgroundColor: '#ffffff',
//     padding: 16,
//     borderRadius: 14,
//     marginBottom: 12,
//     borderWidth: 1,
//     borderColor: '#e5e7eb',
//   },
//   infoLabel: { fontSize: 11, color: '#64748b' },
//   infoValue: { fontSize: 15, fontWeight: '800', color: '#0f172a' },

//   motorButton: {
//     marginVertical: 12,
//     paddingVertical: 16,
//     marginBottom: 22,
//     borderRadius: 16,
//     alignItems: 'center',
//   },
//   motorOn: { backgroundColor: '#15803d' },
//   motorOff: { backgroundColor: '#dc2626' },
//   motorText: { color: '#fff', fontWeight: '900', marginTop: 4 },

//   waitingText: { fontSize: 12, color: '#2563eb', marginTop: 6 },

//   grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
//   metricCard: {
//     width: '48%',
//     backgroundColor: '#ffffff',
//     padding: 18,
//     borderRadius: 16,
//     marginBottom: 14,
//     borderWidth: 1,
//     borderColor: '#e5e7eb',
//   },
//   metricTitle: { fontSize: 12, color: '#64748b', marginTop: 1 },
//   metricValue: { fontSize: 18, fontWeight: '900', color: '#0f172a' },
//   metricUnit: { fontSize: 12, color: '#64748b' },
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0,0,0,0.45)',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   modalBox: {
//     width: '85%',
//     backgroundColor: '#ffffff',
//     padding: 22,
//     borderRadius: 18,
//   },
//   modalTitleWrap: {
//     alignItems: 'center',
//     marginBottom: 12,
//   },
//   modalIconCircle: {
//     width: 52,
//     height: 52,
//     borderRadius: 36,
//     backgroundColor: '#fdd0d0ff',
//   },
//   modalIconAbsolute: {
//     position: 'absolute',
//     top: 7,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   modalTitle: {
//     fontSize: 16,
//     fontWeight: '900',
//     color: '#0f172a',
//     textAlign: 'center',
//     marginTop: 13,
//   },
//   modalDesc: {
//     textAlign: 'center',
//     fontSize: 13,
//     color: '#334155',
//     marginBottom: 20,
//   },
//   modalBtnRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   modalBtn: {
//     width: '45%',
//     paddingVertical: 12,
//     borderRadius: 12,
//     alignItems: 'center',
//   },
//   cancelBtn: {
//     backgroundColor: '#64748b',
//   },
//   confirmBtn: {
//     backgroundColor: '#2563eb',
//   },
//   modalBtnText: {
//     color: '#ffffff',
//     fontWeight: '900',
//   },
//   imeiInput: {
//     borderWidth: 1,
//     borderColor: '#cbd5e1',
//     borderRadius: 12,
//     padding: 14,
//     marginBottom: 16,
//   },
//   imeiBtn: {
//     backgroundColor: '#2563eb',
//     paddingVertical: 14,
//     borderRadius: 12,
//     alignItems: 'center',
//   },
//   imeiBtnText: { color: '#ffffff', fontWeight: '900' },
// });

// hybrid

// import React, { useEffect, useRef, useState } from 'react';
// import { useImei } from '../context/ImeiContext';

// import {
//   Animated,
//   AppState,
//   Dimensions,
//   Easing,
//   Image,
//   ScrollView,
//   StatusBar,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';

// import { MaterialIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
// import { useRouter } from 'expo-router';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import Svg, {
//   Circle,
//   Defs,
//   G,
//   Line,
//   LinearGradient,
//   Path,
//   Rect,
//   Stop,
//   Text as SvgText,
// } from 'react-native-svg';

// import api from '../services/api';
// import { getLastPumpHistory } from '../services/deviceApi';
// import { connectWS, disconnectWS } from '../services/socket';

// const HOUSE_IMAGE = require('../assets/images/Solar-house.png');

// /* ================= LIGHT THEME ================= */
// const C = {
//   bg: '#f8fafc',
//   surface: '#ffffff',
//   line: '#e2e8f0',
//   text: '#0f172a',
//   muted: '#64748b',
//   sun: '#d97706',
//   teal: '#0d9488',
//   online: '#16a34a',
//   offline: '#dc2626',
//   cardShadow: '#cbd5e1',
// };

// const SCREEN_W = Dimensions.get('window').width;
// const HERO_H = Math.round(SCREEN_W * 0.70);

// type ChartPoint = { t: number; v: number };

// type PumpPayload = {
//   PDKWH1?: number;
//   PTOTKWH1?: number;
//   POPKW1?: number;
//   TIMESTAMP?: string;
//   [key: string]: any;
// };

// const normalizePumpPayload = (p: any): PumpPayload => {
//   const src = p?.payload ?? p;
//   return {
//     POPKW1: src.POPKW1 ?? p.popkw1,
//     PDKWH1: src.PDKWH1 ?? p.pdkwh1,
//     PTOTKWH1: src.PTOTKWH1 ?? p.ptotkwh1,
//     TIMESTAMP: p.TIMESTAMP ?? p.timestamp,
//   };
// };

// const fmt = (v: any, digits = 1): string => {
//   if (v === undefined || v === null || v === '') return '--';
//   const n = Number(v);
//   if (!Number.isFinite(n)) return '--';
//   return n.toLocaleString('en-IN', {
//     minimumFractionDigits: digits,
//     maximumFractionDigits: digits,
//   });
// };

// const toPoint = (ts?: string, kw?: any): ChartPoint | null => {
//   if (!ts) return null;
//   const d = new Date(ts);
//   const v = Number(kw);
//   if (isNaN(d.getTime()) || !Number.isFinite(v)) return null;
//   if (d.toDateString() !== new Date().toDateString()) return null;
//   return { t: d.getHours() + d.getMinutes() / 60, v };
// };

// const hhmm = (t: number) => {
//   const h = Math.floor(t);
//   const m = Math.round((t - h) * 60);
//   return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
// };

// const todayLabel = () =>
//   new Date().toLocaleDateString('en-IN', {
//     weekday: 'short',
//     day: '2-digit',
//     month: 'short',
//     year: 'numeric',
//   });

// const isDeviceOffline = (timestamp?: string) => {
//   if (!timestamp) return true;
//   const diffMinutes = (Date.now() - new Date(timestamp).getTime()) / 60000;
//   return diffMinutes > 30;
// };

// /* ================= HERO WITH ACCURATE SVG FLOW LINES ================= */
// const Hero = ({
//   online,
//   onLogout,
//   topInset,
//   powerKw,
// }: {
//   online: boolean;
//   onLogout: () => void;
//   topInset: number;
//   powerKw?: number | string;
// }) => {
//   const animValue = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     const animation = Animated.loop(
//       Animated.timing(animValue, {
//         toValue: 1,
//         duration: 1200,
//         easing: Easing.linear,
//         useNativeDriver: false,
//       })
//     );
//     animation.start();
//     return () => animation.stop();
//   }, [animValue]);

//   // Animated Dash Offset
//   const strokeDashOffset = animValue.interpolate({
//     inputRange: [0, 1],
//     outputRange: [24, 0],
//   });

//   return (
//     <View style={{ height: HERO_H }}>
//       <Image source={HOUSE_IMAGE} style={styles.heroImg} resizeMode="cover" />

//       {/* SVG Container with ViewBox for perfect scaling */}
//       <Svg
//         style={StyleSheet.absoluteFill}
//         width="100%"
//         height="100%"
//         viewBox="0 0 400 260"
//         pointerEvents="none"
//       >
//         <Defs>
//           <LinearGradient id="fadeLightBottom" x1="0" y1="0" x2="0" y2="1">
//             <Stop offset="0.7" stopColor={C.bg} stopOpacity="0" />
//             <Stop offset="1" stopColor={C.bg} stopOpacity="1" />
//           </LinearGradient>
//           <LinearGradient id="fadeLightTop" x1="0" y1="0" x2="0" y2="1">
//             <Stop offset="0" stopColor="#ffffff" stopOpacity="0.5" />
//             <Stop offset="0.25" stopColor="#ffffff" stopOpacity="0" />
//           </LinearGradient>
//         </Defs>

//         <Rect x="0" y="0" width="100%" height="100%" fill="url(#fadeLightTop)" />
//         <Rect x="0" y="0" width="100%" height="100%" fill="url(#fadeLightBottom)" />

//         {/* ================= FLOW PATHS ================= */}

//         {/* 1. Solar Panels -> Inverter (Yellow DC Power) */}
//         <Path
//           d="M 190 40 L 225 55 L 225 95"
//           stroke="#f59e0b"
//           strokeWidth="3.5"
//           fill="none"
//           strokeDasharray="6 6"
//           strokeDashoffset={strokeDashOffset}
//           opacity={online ? 1 : 0.25}
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         />

//         {/* 2. Inverter -> Home Usage (Blue AC Power) */}
//         <Path
//           d="M 218 130 L 218 145 L 152 145 L 152 170"
//           stroke="#3b82f6"
//           strokeWidth="3.5"
//           fill="none"
//           strokeDasharray="6 6"
//           strokeDashoffset={strokeDashOffset}
//           opacity={online ? 1 : 0.25}
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         />

//         {/* 3. Inverter -> Meter -> Utility Grid (Green AC Power) */}
//         <Path
//           d="M 232 130 L 232 145 L 295 145 L 295 185 L 348 185 L 348 100"
//           stroke="#22c55e"
//           strokeWidth="3.5"
//           fill="none"
//           strokeDasharray="6 6"
//           strokeDashoffset={strokeDashOffset}
//           opacity={online ? 1 : 0.25}
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         />

//         {/* Connection Node Dots */}
//         <Circle cx="190" cy="40" r="4" fill="#f59e0b" />
//         <Circle cx="225" cy="95" r="4" fill="#f59e0b" />
//         <Circle cx="152" cy="170" r="4" fill="#3b82f6" />
//         <Circle cx="295" cy="185" r="4" fill="#22c55e" />
//         <Circle cx="348" cy="100" r="4" fill="#22c55e" />
//       </Svg>

//       {/* Header */}
//       <View style={[styles.heroHeader, { paddingTop: topInset + 10 }]}>
//         <View>
//           <Text style={styles.title}>Solar Grid Tie</Text>
//           <View style={styles.livePill}>
//             <View
//               style={[
//                 styles.liveDot,
//                 { backgroundColor: online ? C.online : C.offline },
//               ]}
//             />
//             <Text style={styles.liveText}>
//               {online ? 'Live Connected' : 'Offline'}
//             </Text>
//           </View>
//         </View>

//         <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
//           <MaterialIcons name="logout" size={19} color="#fff" />
//         </TouchableOpacity>
//       </View>

//       {/* Flow Badges */}
//       <View style={styles.flowOverlayContainer}>
//         <View style={styles.flowBadge}>
//           <Ionicons name="sunny" size={13} color="#f59e0b" />
//           <Text style={styles.flowBadgeText}>Solar: {fmt(powerKw)} kW</Text>
//         </View>
//         <View style={styles.flowBadge}>
//           <FontAwesome5 name="home" size={11} color="#3b82f6" />
//           <Text style={styles.flowBadgeText}>Home Load</Text>
//         </View>
//         <View style={styles.flowBadge}>
//           <MaterialIcons name="power" size={13} color="#22c55e" />
//           <Text style={styles.flowBadgeText}>Grid Export</Text>
//         </View>
//       </View>
//     </View>
//   );
// };

// /* ================= ENERGY PANEL ================= */
// const EnergyPanel = ({ today, total }: { today: string; total: string }) => (
//   <View style={styles.panel}>
//     <View style={styles.panelHalf}>
//       <View style={[styles.iconDisc, { backgroundColor: '#fef3c7' }]}>
//         <MaterialIcons name="wb-sunny" size={22} color={C.sun} />
//       </View>
//       <Text style={styles.panelLabel}>Today's Energy Generation</Text>
//       <View style={styles.valueRow}>
//         <Text style={styles.panelValue}>{today}</Text>
//         <Text style={[styles.panelUnit, { color: C.sun }]}>kWh</Text>
//       </View>
//     </View>

//     <View style={styles.divider} />

//     <View style={styles.panelHalf}>
//       <View style={[styles.iconDisc, { backgroundColor: '#ccfbf1' }]}>
//         <MaterialIcons name="bolt" size={24} color={C.teal} />
//       </View>
//       <Text style={styles.panelLabel}>Total Energy Generation</Text>
//       <View style={styles.valueRow}>
//         <Text style={styles.panelValue}>{total}</Text>
//         <Text style={[styles.panelUnit, { color: C.teal }]}>kWh</Text>
//       </View>
//     </View>
//   </View>
// );

// /* ================= GRAPH ================= */
// const EnergyChart = ({ points }: { points: ChartPoint[] }) => {
//   const [w, setW] = useState(0);
//   const H = 210;
//   const padL = 34;
//   const padR = 12;
//   const padT = 22;
//   const padB = 26;
//   const T0 = 6;
//   const T1 = 20;

//   const data = points
//     .filter(p => p.t >= T0 && p.t <= T1)
//     .sort((a, b) => a.t - b.t);

//   const peak = data.reduce<ChartPoint | null>(
//     (m, p) => (!m || p.v > m.v ? p : m),
//     null
//   );

//   const yMax = Math.max(5, Math.ceil(peak?.v ?? 0));
//   const step = Math.ceil(yMax / 5);
//   const ticks: number[] = [];
//   for (let v = 0; v <= yMax; v += step) ticks.push(v);
//   const top = ticks[ticks.length - 1];

//   const innerW = Math.max(w - padL - padR, 1);
//   const innerH = H - padT - padB;
//   const x = (t: number) => padL + ((t - T0) / (T1 - T0)) * innerW;
//   const y = (v: number) => padT + (1 - v / top) * innerH;
//   const baseY = y(0);

//   let line = '';
//   let area = '';
//   if (data.length >= 2) {
//     const pts = data.map(p => ({ x: x(p.t), y: y(p.v) }));
//     line = `M${pts[0].x},${pts[0].y}`;
//     for (let i = 1; i < pts.length; i++) {
//       const cx = (pts[i - 1].x + pts[i].x) / 2;
//       line += ` C${cx},${pts[i - 1].y} ${cx},${pts[i].y} ${pts[i].x},${pts[i].y}`;
//     }
//     area = `${line} L${pts[pts.length - 1].x},${baseY} L${pts[0].x},${baseY} Z`;
//   }

//   const xLabels = [6, 9, 12, 15, 18];

//   return (
//     <View style={styles.chartCard}>
//       <View style={styles.chartHeader}>
//         <View style={{ flex: 1 }}>
//           <Text style={styles.chartTitle}>Today Energy Generation</Text>
//           <Text style={styles.chartDate}>{todayLabel()}</Text>
//         </View>
//         {peak && (
//           <View style={styles.peakBadge}>
//             <Text style={styles.peakLabel}>Peak</Text>
//             <Text style={styles.peakValue}>
//               {peak.v.toFixed(1)} kW <Text style={styles.peakAt}>at {hhmm(peak.t)}</Text>
//             </Text>
//           </View>
//         )}
//       </View>

//       <View onLayout={e => setW(e.nativeEvent.layout.width)} style={{ height: H }}>
//         {w > 0 && (
//           <Svg width={w} height={H}>
//             <Defs>
//               <LinearGradient id="areaLight" x1="0" y1="0" x2="0" y2="1">
//                 <Stop offset="0" stopColor={C.sun} stopOpacity="0.3" />
//                 <Stop offset="1" stopColor={C.sun} stopOpacity="0.0" />
//               </LinearGradient>
//               <LinearGradient id="strokeLight" x1="0" y1="0" x2="1" y2="0">
//                 <Stop offset="0" stopColor={C.teal} />
//                 <Stop offset="1" stopColor={C.sun} />
//               </LinearGradient>
//             </Defs>

//             {ticks.map(v => (
//               <G key={v}>
//                 <Line
//                   x1={padL}
//                   x2={w - padR}
//                   y1={y(v)}
//                   y2={y(v)}
//                   stroke={C.line}
//                   strokeWidth="1"
//                   strokeDasharray={v === 0 ? undefined : '3 5'}
//                 />
//                 <SvgText x={padL - 8} y={y(v) + 3.5} fill={C.muted} fontSize="10" textAnchor="end">
//                   {v}
//                 </SvgText>
//               </G>
//             ))}

//             {xLabels.map(h => (
//               <SvgText key={h} x={x(h)} y={H - 7} fill={C.muted} fontSize="10" textAnchor="middle">
//                 {`${String(h).padStart(2, '0')}:00`}
//               </SvgText>
//             ))}

//             {data.length >= 2 && (
//               <>
//                 <Path d={area} fill="url(#areaLight)" />
//                 <Path d={line} stroke="url(#strokeLight)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
//               </>
//             )}

//             {peak && data.length >= 2 && (
//               <G>
//                 <Line
//                   x1={x(peak.t)}
//                   x2={x(peak.t)}
//                   y1={y(peak.v)}
//                   y2={baseY}
//                   stroke={C.sun}
//                   strokeWidth="1"
//                   strokeDasharray="2 4"
//                   opacity="0.8"
//                 />
//                 <Circle cx={x(peak.t)} cy={y(peak.v)} r="8" fill={C.sun} opacity="0.3" />
//                 <Circle cx={x(peak.t)} cy={y(peak.v)} r="4" fill={C.sun} />
//               </G>
//             )}
//           </Svg>
//         )}

//         {data.length < 2 && (
//           <View style={styles.chartEmpty}>
//             <MaterialIcons name="wb-twilight" size={26} color={C.muted} />
//             <Text style={styles.chartEmptyText}>Today energy generation data is loading...</Text>
//           </View>
//         )}
//       </View>
//       <Text style={styles.axisNote}>kW</Text>
//     </View>
//   );
// };

// /* ================= MAIN SCREEN ================= */
// export default function DashboardScreen() {
//   const insets = useSafeAreaInsets();
//   const { imei, setImei } = useImei();
//   const router = useRouter();

//   const [deviceStatus, setDeviceStatus] = useState<any>(null);
//   const [pumpData, setPumpData] = useState<PumpPayload | null>(null);
//   const [todayPoints, setTodayPoints] = useState<ChartPoint[]>([]);

//   const deviceOnline = deviceStatus?.status === 'online';

//   const loadLastHistoryFromDB = async (imeiValue: string) => {
//     try {
//       const res = await getLastPumpHistory(imeiValue);
//       const list = res.data?.data;
//       if (!Array.isArray(list) || list.length === 0) return;

//       const lastItem = list[0];
//       const payload = lastItem.payload;
//       if (!payload) return;

//       setPumpData(prev => ({
//         ...(prev ?? {}),
//         ...normalizePumpPayload({ ...payload, TIMESTAMP: lastItem.timestamp }),
//       }));

//       const pts = list
//         .map((it: any) => toPoint(it.timestamp, it.payload?.POPKW1 ?? it.payload?.popkw1))
//         .filter(Boolean) as ChartPoint[];
//       if (pts.length) setTodayPoints(pts);

//       setDeviceStatus({
//         status: isDeviceOffline(lastItem.timestamp) ? 'offline' : 'online',
//         TIMESTAMP: lastItem.timestamp,
//       });
//     } catch (err) {
//       console.log('Failed to load last history', err);
//     }
//   };

//   const startRealtime = async () => {
//     if (!imei) return;
//     try {
//       await api.post('/set-realtime-frequency', {
//         imei,
//         frequency: 35,
//         deviceData: {
//           IMEI: imei,
//           CMD: 'READ',
//           TYPE: 'ONDEMAND',
//           MSGID: imei,
//           TIMESTAMP: new Date().toISOString(),
//         },
//       });
//     } catch (err) {
//       console.log('[DASHBOARD] Realtime request FAILED', err);
//     }
//   };

//   const stopRealtime = async () => {
//     if (!imei) return;
//     await api.post('/remove-realtime-frequency', { imei }).catch(() => {});
//   };

//   useEffect(() => {
//     if (!imei) return;
//     const sub = AppState.addEventListener('change', next => {
//       if (next === 'background' || next === 'inactive') stopRealtime();
//     });
//     return () => sub.remove();
//   }, [imei]);

//   useEffect(() => {
//     if (!imei) return;

//     loadLastHistoryFromDB(imei);
//     startRealtime();

//     const handler = (msg: any) => {
//       if (msg.type !== 'pump-data') return;

//       const wsImei = msg?.data?.imei || msg?.data?.data?.imei || msg?.data?.data?.IMEI;
//       if (String(wsImei) !== String(imei)) return;

//       const data = msg?.data?.data?.payload ?? msg?.data?.data ?? msg?.data;

//       setPumpData(prev => ({ ...(prev ?? {}), ...normalizePumpPayload(data) }));

//       const ts = data.TIMESTAMP ?? data.timestamp;
//       setDeviceStatus({
//         status: isDeviceOffline(ts) ? 'offline' : 'online',
//         TIMESTAMP: ts,
//       });

//       const pt = toPoint(ts, data.POPKW1 ?? data.popkw1);
//       if (pt) {
//         setTodayPoints(prev =>
//           [...prev.filter(p => Math.abs(p.t - pt.t) > 0.001), pt].slice(-600)
//         );
//       }
//     };

//     connectWS(handler);
//     return () => {
//       stopRealtime();
//       disconnectWS(handler);
//     };
//   }, [imei]);

//   const handleLogout = async () => {
//     await stopRealtime();
//     await setImei(null);
//     setPumpData(null);
//     setDeviceStatus(null);
//     setTodayPoints([]);
//     router.replace('/(Auth)/login');
//   };

//   return (
//     <View style={styles.root}>
//       <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />

//       <ScrollView
//         showsVerticalScrollIndicator={false}
//         contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}
//       >
//         <Hero
//           online={deviceOnline}
//           onLogout={handleLogout}
//           topInset={insets.top}
//           powerKw={pumpData?.POPKW1}
//         />

//         <View style={styles.body}>
//           <EnergyPanel
//             today={fmt(pumpData?.PDKWH1)}
//             total={fmt(pumpData?.PTOTKWH1, 0)}
//           />
//           <EnergyChart points={todayPoints} />
//         </View>
//       </ScrollView>
//     </View>
//   );
// }

// /* ================= STYLES ================= */
// const styles = StyleSheet.create({
//   root: { flex: 1, backgroundColor: C.bg },

//   heroImg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
//   heroHeader: {
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     right: 0,
//     paddingHorizontal: 18,
//     flexDirection: 'row',
//     alignItems: 'flex-start',
//     justifyContent: 'space-between',
//   },
//   title: {
//     fontSize: 24,
//     fontWeight: '800',
//     color: '#0f172a',
//     letterSpacing: 0.2,
//   },
//   livePill: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     alignSelf: 'flex-start',
//     marginTop: 6,
//     backgroundColor: 'rgba(255,255,255,0.85)',
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 20,
//     borderWidth: 1,
//     borderColor: '#cbd5e1',
//   },
//   liveDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
//   liveText: { color: '#0f172a', fontSize: 12, fontWeight: '600' },
//   logoutBtn: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: '#dc2626',
//     alignItems: 'center',
//     justifyContent: 'center',
//     elevation: 4,
//   },

//   flowOverlayContainer: {
//     position: 'absolute',
//     bottom: 25,
//     left: 16,
//     right: 16,
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   flowBadge: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'rgba(255, 255, 255, 0.92)',
//     paddingHorizontal: 8,
//     paddingVertical: 6,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     elevation: 3,
//   },
//   flowBadgeText: { fontSize: 11, fontWeight: '700', color: '#0f172a', marginLeft: 4 },

//   body: { paddingHorizontal: 16, marginTop: -20 },

//   /* Energy Panel */
//   panel: {
//     flexDirection: 'row',
//     backgroundColor: C.surface,
//     borderRadius: 24,
//     borderWidth: 1,
//     borderColor: C.line,
//     paddingVertical: 18,
//     marginBottom: 14,
//     elevation: 4,
//     shadowColor: C.cardShadow,
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.2,
//     shadowRadius: 8,
//   },
//   panelHalf: { flex: 1, paddingHorizontal: 16 },
//   divider: { width: 1, backgroundColor: C.line, marginVertical: 4 },
//   iconDisc: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginBottom: 12,
//   },
//   panelLabel: { color: C.muted, fontSize: 12, lineHeight: 16, fontWeight: '600' },
//   valueRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 6 },
//   panelValue: { color: C.text, fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
//   panelUnit: { fontSize: 14, fontWeight: '800', marginLeft: 5, marginBottom: 5 },

//   /* Chart Card */
//   chartCard: {
//     backgroundColor: C.surface,
//     borderRadius: 24,
//     borderWidth: 1,
//     borderColor: C.line,
//     padding: 16,
//     elevation: 4,
//     shadowColor: C.cardShadow,
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.2,
//     shadowRadius: 8,
//   },
//   chartHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 6 },
//   chartTitle: { color: C.text, fontSize: 16, fontWeight: '800' },
//   chartDate: { color: C.muted, fontSize: 12, marginTop: 3, fontWeight: '600' },
//   peakBadge: {
//     backgroundColor: '#fef3c7',
//     borderRadius: 12,
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     alignItems: 'flex-end',
//     borderWidth: 1,
//     borderColor: '#fde68a',
//   },
//   peakLabel: { color: C.sun, fontSize: 10, fontWeight: '800' },
//   peakValue: { color: C.text, fontSize: 12, fontWeight: '900' },
//   peakAt: { color: C.muted, fontSize: 10, fontWeight: '600' },
//   chartEmpty: {
//     ...StyleSheet.absoluteFillObject,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   chartEmptyText: { color: C.muted, fontSize: 12, marginTop: 8 },
//   axisNote: {
//     color: C.muted,
//     fontSize: 10,
//     position: 'absolute',
//     left: 18,
//     top: 66,
//     fontWeight: '700',
//   },
// });

// /**
//  * Hybrid Inverter Dashboard (React Native / Expo)
//  *
//  * Install once:  npx expo install react-native-svg
//  *
//  * Layout (top -> bottom):
//  *   1. Energy-flow "home"  : Solar -> House (lights on) , Solar -> Battery , Battery <-> Grid
//  *   2. Today Energy + Total Energy cards
//  *   3. Today's energy graph
//  *
//  * Data: everything comes from `useInverterData()` at the bottom of the imports.
//  * Right now it returns MOCK data. Replace it with your WebSocket / API payload
//  * (see the "PLUG YOUR DATA HERE" comment).
//  */
// import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
// import { useRouter } from 'expo-router';
// import React, { useEffect, useMemo, useRef, useState } from 'react';
// import {
//   Animated,
//   Easing,
//   ScrollView,
//   StatusBar,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   useWindowDimensions,
//   View,
// } from 'react-native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import Svg, {
//   Circle,
//   Defs,
//   Line,
//   LinearGradient,
//   Path,
//   Polygon,
//   Rect,
//   Stop,
//   Text as SvgText,
// } from 'react-native-svg';
// import { useImei } from '../context/ImeiContext';

// /* ================= THEME (same palette as the existing app) ================= */
// const C = {
//   bg: '#f8fafc',
//   card: '#ffffff',
//   border: '#e5e7eb',
//   text: '#0f172a',
//   sub: '#64748b',
//   mute: '#94a3b8',
//   blue: '#2563eb',
//   green: '#16a34a',
//   amber: '#f59e0b',
//   orange: '#f89007',
//   red: '#dc2626',
// };

// /* ================= TYPES ================= */
// type CurvePoint = { h: number; kw: number }; // h = hour of day (0-24)

// type InverterData = {
//   online: boolean;
//   solarKw: number; // PV generation now
//   loadKw: number; // house consumption now
//   batteryKw: number; // + charging, - discharging
//   batterySoc: number; // 0-100
//   gridKw: number; // + exporting to grid, - importing from grid
//   todayKwh: number;
//   totalKwh: number;
//   todayCurve: CurvePoint[]; // generation so far today
//   timestamp: string;
// };

// /* ================= PLUG YOUR DATA HERE ================= */
// const MOCK: InverterData = {
//   online: true,
//   solarKw: 4.2,
//   loadKw: 1.8,
//   batteryKw: 1.4,
//   batterySoc: 76,
//   gridKw: 1.0,
//   todayKwh: 21.0,
//   totalKwh: 12480,
//   todayCurve: [
//     { h: 6, kw: 0.1 },
//     { h: 7, kw: 0.6 },
//     { h: 8, kw: 1.5 },
//     { h: 9, kw: 2.6 },
//     { h: 10, kw: 3.5 },
//     { h: 11, kw: 4.1 },
//     { h: 12, kw: 4.4 },
//     { h: 13, kw: 4.2 },
//   ],
//   timestamp: new Date().toISOString(),
// };

// // Replace this hook with your real data (WebSocket handler + normalize function,
// // same way your pump dashboard does it) and return an InverterData object.
// const useInverterData = (): InverterData => MOCK;

// /* ================= HELPERS ================= */
// type Pt = { x: number; y: number };

// const shorten = (a: Pt, b: Pt, r: number) => {
//   const dx = b.x - a.x;
//   const dy = b.y - a.y;
//   const len = Math.hypot(dx, dy) || 1;
//   const ux = dx / len;
//   const uy = dy / len;
//   return {
//     from: { x: a.x + ux * r, y: a.y + uy * r },
//     to: { x: b.x - ux * r, y: b.y - uy * r },
//   };
// };

// const smoothPath = (pts: Pt[]) => {
//   if (pts.length < 2) return '';
//   let d = `M${pts[0].x},${pts[0].y}`;
//   for (let i = 0; i < pts.length - 1; i++) {
//     const p0 = pts[i - 1] ?? pts[i];
//     const p1 = pts[i];
//     const p2 = pts[i + 1];
//     const p3 = pts[i + 2] ?? p2;
//     const c1x = p1.x + (p2.x - p0.x) / 6;
//     const c1y = p1.y + (p2.y - p0.y) / 6;
//     const c2x = p2.x - (p3.x - p1.x) / 6;
//     const c2y = p2.y - (p3.y - p1.y) / 6;
//     d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2.x},${p2.y}`;
//   }
//   return d;
// };

// const fmtKw = (v: number) => `${Math.abs(v).toFixed(1)} kW`;
// const fmtHour = (h: number) => {
//   const hh = h % 12 === 0 ? 12 : h % 12;
//   return `${hh}${h < 12 || h === 24 ? 'a' : 'p'}`;
// };

// /* ================= FLOW: animated dots travelling along a line ================= */
// const FlowDots = ({
//   from,
//   to,
//   color,
//   active,
//   count = 3,
// }: {
//   from: Pt;
//   to: Pt;
//   color: string;
//   active: boolean;
//   count?: number;
// }) => {
//   const t = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     if (!active) return;
//     t.setValue(0);
//     const loop = Animated.loop(
//       Animated.timing(t, {
//         toValue: 1,
//         duration: 2200,
//         easing: Easing.linear,
//         useNativeDriver: true,
//       })
//     );
//     loop.start();
//     return () => loop.stop();
//   }, [active, t]);

//   if (!active) return null;

//   return (
//     <>
//       {Array.from({ length: count }).map((_, i) => {
//         const p = Animated.modulo(Animated.add(t, i / count), 1);
//         return (
//           <Animated.View
//             key={i}
//             pointerEvents="none"
//             style={[
//               styles.dot,
//               {
//                 backgroundColor: color,
//                 shadowColor: color,
//                 opacity: p.interpolate({
//                   inputRange: [0, 0.1, 0.9, 1],
//                   outputRange: [0, 1, 1, 0],
//                 }),
//                 transform: [
//                   {
//                     translateX: p.interpolate({
//                       inputRange: [0, 1],
//                       outputRange: [from.x - 4.5, to.x - 4.5],
//                     }),
//                   },
//                   {
//                     translateY: p.interpolate({
//                       inputRange: [0, 1],
//                       outputRange: [from.y - 4.5, to.y - 4.5],
//                     }),
//                   },
//                 ],
//               },
//             ]}
//           />
//         );
//       })}
//     </>
//   );
// };

// /* ================= FLOW: node (tile + label) ================= */
// const TILE = 76;
// const LABEL_H = 34;

// const Node = ({
//   cx,
//   cy,
//   title,
//   value,
//   labelPos,
//   children,
// }: {
//   cx: number;
//   cy: number;
//   title: string;
//   value: string;
//   labelPos: 'top' | 'bottom';
//   children: React.ReactNode;
// }) => {
//   const label = (
//     <View style={[styles.nodeLabel, labelPos === 'top' ? { marginBottom: 4 } : { marginTop: 4 }]}>
//       <Text style={styles.nodeTitle}>{title}</Text>
//       <Text style={styles.nodeValue}>{value}</Text>
//     </View>
//   );
//   const top = labelPos === 'top' ? cy - TILE / 2 - LABEL_H - 4 : cy - TILE / 2;
//   return (
//     <View style={[styles.nodeWrap, { left: cx - 52, top }]}>
//       {labelPos === 'top' && label}
//       <View style={styles.tile}>{children}</View>
//       {labelPos === 'bottom' && label}
//     </View>
//   );
// };

// const FlowPill = ({ at, text, color, active }: { at: Pt; text: string; color: string; active: boolean }) => (
//   <View style={[styles.pill, { left: at.x - 36, top: at.y - 12 }, !active && { opacity: 0.55 }]}>
//     <View style={[styles.pillDot, { backgroundColor: active ? color : C.mute }]} />
//     <Text style={styles.pillText}>{text}</Text>
//   </View>
// );

// /* ================= ILLUSTRATIONS ================= */
// const SolarArt = () => {
//   const rays = Array.from({ length: 8 }).map((_, i) => {
//     const a = (i * Math.PI) / 4;
//     return {
//       x1: 16 + Math.cos(a) * 10,
//       y1: 18 + Math.sin(a) * 10,
//       x2: 16 + Math.cos(a) * 13.5,
//       y2: 18 + Math.sin(a) * 13.5,
//     };
//   });
//   return (
//     <Svg width={TILE} height={TILE} viewBox="0 0 76 76">
//       <Defs>
//         <LinearGradient id="pv" x1="0" y1="0" x2="1" y2="1">
//           <Stop offset="0" stopColor="#3b82f6" />
//           <Stop offset="1" stopColor="#1e3a8a" />
//         </LinearGradient>
//       </Defs>
//       {rays.map((r, i) => (
//         <Line key={i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} stroke="#fbbf24" strokeWidth={2} strokeLinecap="round" />
//       ))}
//       <Circle cx={16} cy={18} r={7} fill="#fbbf24" />
//       <Polygon points="26,30 66,30 50,58 10,58" fill="url(#pv)" />
//       {[0.25, 0.5, 0.75].map((f) => (
//         <Line key={f} x1={26 + 40 * f} y1={30} x2={10 + 40 * f} y2={58} stroke="#bfdbfe" strokeWidth={1} opacity={0.7} />
//       ))}
//       <Line x1={18} y1={44} x2={58} y2={44} stroke="#bfdbfe" strokeWidth={1} opacity={0.7} />
//       <Line x1={30} y1={58} x2={30} y2={67} stroke="#94a3b8" strokeWidth={2.5} strokeLinecap="round" />
//       <Line x1={22} y1={67} x2={38} y2={67} stroke="#94a3b8" strokeWidth={2.5} strokeLinecap="round" />
//     </Svg>
//   );
// };

// const HouseArt = ({ lit }: { lit: boolean }) => {
//   const pulse = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     if (!lit) return;
//     const loop = Animated.loop(
//       Animated.sequence([
//         Animated.timing(pulse, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
//         Animated.timing(pulse, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
//       ])
//     );
//     loop.start();
//     return () => loop.stop();
//   }, [lit, pulse]);

//   const win = lit ? '#fbbf24' : '#cbd5e1';

//   return (
//     <View style={{ width: TILE, height: TILE }}>
//       <Svg width={TILE} height={TILE} viewBox="0 0 76 76">
//         <Rect x={50} y={18} width={6} height={14} rx={1.5} fill="#94a3b8" />
//         <Polygon points="10,40 38,14 66,40" fill="#f97316" />
//         <Rect x={17} y={38} width={42} height={28} rx={3} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth={1} />
//         <Rect x={23} y={46} width={11} height={11} rx={2} fill={win} />
//         <Rect x={42} y={46} width={11} height={11} rx={2} fill={win} />
//         <Line x1={28.5} y1={46} x2={28.5} y2={57} stroke="#f1f5f9" strokeWidth={1} />
//         <Line x1={47.5} y1={46} x2={47.5} y2={57} stroke="#f1f5f9" strokeWidth={1} />
//       </Svg>
//       {lit && (
//         <>
//           <Animated.View
//             pointerEvents="none"
//             style={[
//               styles.glow,
//               {
//                 left: 28.5 - 15,
//                 top: 51.5 - 15,
//                 opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.8] }),
//                 transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.25] }) }],
//               },
//             ]}
//           />
//           <Animated.View
//             pointerEvents="none"
//             style={[
//               styles.glow,
//               {
//                 left: 47.5 - 15,
//                 top: 51.5 - 15,
//                 opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.8] }),
//                 transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.25] }) }],
//               },
//             ]}
//           />
//         </>
//       )}
//     </View>
//   );
// };

// const BatteryArt = ({ soc, charging }: { soc: number; charging: boolean }) => {
//   const level = Math.max(0, Math.min(100, soc));
//   const fillH = (42 * level) / 100;
//   const color = level > 50 ? '#16a34a' : level > 20 ? '#f59e0b' : '#dc2626';
//   return (
//     <Svg width={TILE} height={TILE} viewBox="0 0 76 76">
//       <Rect x={32} y={9} width={12} height={5} rx={2} fill="#94a3b8" />
//       <Rect x={24} y={14} width={28} height={52} rx={6} fill="#f1f5f9" stroke="#94a3b8" strokeWidth={2} />
//       <Rect x={28} y={62 - fillH} width={20} height={fillH} rx={3} fill={color} />
//       {charging && (
//         <Polygon points="40,28 31,43 37,43 35,56 46,39 40,39" fill="#ffffff" stroke="rgba(15,23,42,0.25)" strokeWidth={0.8} />
//       )}
//     </Svg>
//   );
// };

// /* ================= ENERGY FLOW CARD ================= */
// const FLOW_H = 384;

// const EnergyFlow = ({ d, width }: { d: InverterData; width: number }) => {
//   const solar: Pt = { x: width / 2, y: 92 };
//   const house: Pt = { x: width * 0.17, y: 200 };
//   const grid: Pt = { x: width * 0.83, y: 200 };
//   const battery: Pt = { x: width / 2, y: 300 };
//   const R = 46;

//   const charging = d.batteryKw > 0.05;
//   const discharging = d.batteryKw < -0.05;
//   const exporting = d.gridKw > 0.05;
//   const importing = d.gridKw < -0.05;

//   // Solar -> House
//   const sh = shorten(solar, house, R);
//   const shActive = d.solarKw > 0.05 && d.loadKw > 0.05;

//   // Solar <-> Battery (reverses when discharging)
//   const sb = shorten(solar, battery, R);
//   const sbActive = charging || discharging;
//   const sbFrom = discharging ? sb.to : sb.from;
//   const sbTo = discharging ? sb.from : sb.to;

//   // Battery <-> Grid (reverses when importing)
//   const bg = shorten(battery, grid, R);
//   const bgActive = exporting || importing;
//   const bgFrom = importing ? bg.to : bg.from;
//   const bgTo = importing ? bg.from : bg.to;

//   const mid = (a: Pt, b: Pt): Pt => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

//   const trackColor = (on: boolean, c: string) => (on ? c : '#cbd5e1');

//   return (
//     <View style={[styles.flowCard, { width, height: FLOW_H }]}>
//       <Svg width={width} height={FLOW_H} style={StyleSheet.absoluteFill}>
//         <Defs>
//           <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
//             <Stop offset="0" stopColor="#fff7ed" />
//             <Stop offset="0.55" stopColor="#ffffff" />
//             <Stop offset="1" stopColor="#f1f5f9" />
//           </LinearGradient>
//         </Defs>
//         <Rect x={0} y={0} width={width} height={FLOW_H} fill="url(#sky)" />

//         <Line x1={sh.from.x} y1={sh.from.y} x2={sh.to.x} y2={sh.to.y} stroke={trackColor(shActive, C.amber)} strokeOpacity={shActive ? 0.28 : 0.6} strokeWidth={4} strokeLinecap="round" />
//         <Line x1={sb.from.x} y1={sb.from.y} x2={sb.to.x} y2={sb.to.y} stroke={trackColor(sbActive, C.green)} strokeOpacity={sbActive ? 0.28 : 0.6} strokeWidth={4} strokeLinecap="round" />
//         <Line x1={bg.from.x} y1={bg.from.y} x2={bg.to.x} y2={bg.to.y} stroke={trackColor(bgActive, C.blue)} strokeOpacity={bgActive ? 0.28 : 0.6} strokeWidth={4} strokeLinecap="round" />
//       </Svg>

//       <FlowDots from={sh.from} to={sh.to} color={C.amber} active={shActive} />
//       <FlowDots from={sbFrom} to={sbTo} color={C.green} active={sbActive} />
//       <FlowDots from={bgFrom} to={bgTo} color={C.blue} active={bgActive} />

//       <FlowPill at={mid(sh.from, sh.to)} text={fmtKw(d.loadKw)} color={C.amber} active={shActive} />
//       <FlowPill at={mid(sb.from, sb.to)} text={fmtKw(d.batteryKw)} color={C.green} active={sbActive} />
//       <FlowPill at={mid(bg.from, bg.to)} text={fmtKw(d.gridKw)} color={C.blue} active={bgActive} />

//       <Node cx={solar.x} cy={solar.y} title="Solar" value={fmtKw(d.solarKw)} labelPos="top">
//         <SolarArt />
//       </Node>

//       <Node cx={house.x} cy={house.y} title="Home load" value={fmtKw(d.loadKw)} labelPos="bottom">
//         <HouseArt lit={d.loadKw > 0.05} />
//       </Node>

//       <Node
//         cx={battery.x}
//         cy={battery.y}
//         title={charging ? 'Battery · charging' : discharging ? 'Battery · discharging' : 'Battery'}
//         value={`${Math.round(d.batterySoc)}%`}
//         labelPos="bottom"
//       >
//         <BatteryArt soc={d.batterySoc} charging={charging} />
//       </Node>

//       <Node
//         cx={grid.x}
//         cy={grid.y}
//         title={exporting ? 'Grid · exporting' : importing ? 'Grid · importing' : 'Grid'}
//         value={fmtKw(d.gridKw)}
//         labelPos="bottom"
//       >
//         <MaterialCommunityIcons name="transmission-tower" size={42} color="#475569" />
//       </Node>
//     </View>
//   );
// };

// /* ================= ENERGY CARDS ================= */
// const EnergyCard = ({
//   icon,
//   tint,
//   title,
//   value,
//   unit,
//   note,
// }: {
//   icon: React.ComponentProps<typeof MaterialIcons>['name'];
//   tint: string;
//   title: string;
//   value: string;
//   unit: string;
//   note: string;
// }) => (
//   <View style={[styles.energyCard, { borderTopColor: tint }]}>
//     <View style={[styles.energyIcon, { backgroundColor: tint + '1f' }]}>
//       <MaterialIcons name={icon} size={22} color={tint} />
//     </View>
//     <Text style={styles.energyTitle}>{title}</Text>
//     <Text style={styles.energyValue} numberOfLines={1} adjustsFontSizeToFit>
//       {value} <Text style={styles.energyUnit}>{unit}</Text>
//     </Text>
//     <Text style={styles.energyNote}>{note}</Text>
//   </View>
// );

// /* ================= TODAY CHART ================= */
// const TodayChart = ({ curve, width }: { curve: CurvePoint[]; width: number }) => {
//   const H = 200;
//   const pad = { l: 32, r: 12, t: 24, b: 26 };
//   const innerW = width - pad.l - pad.r;
//   const innerH = H - pad.t - pad.b;
//   const h0 = 6;
//   const h1 = 19;

//   const { pts, yMax, peak } = useMemo(() => {
//     const max = Math.max(1, ...curve.map((c) => c.kw));
//     const ym = Math.ceil(max + 0.4);
//     const mapped = curve.map((c) => ({
//       x: pad.l + ((c.h - h0) / (h1 - h0)) * innerW,
//       y: pad.t + innerH - (c.kw / ym) * innerH,
//     }));
//     const pk = curve.reduce((a, b) => (b.kw > a.kw ? b : a), curve[0] ?? { h: 0, kw: 0 });
//     return { pts: mapped, yMax: ym, peak: pk };
//   }, [curve, innerW, innerH]);

//   const baseY = pad.t + innerH;
//   const line = smoothPath(pts);
//   const last = pts[pts.length - 1];
//   const area = pts.length > 1 ? `${line} L${last.x},${baseY} L${pts[0].x},${baseY} Z` : '';
//   const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
//     v: yMax * f,
//     y: pad.t + innerH - f * innerH,
//   }));
//   const xTicks = [6, 9, 12, 15, 18];

//   return (
//     <View style={styles.chartCard}>
//       <View style={styles.chartHead}>
//         <View>
//           <Text style={styles.chartTitle}>Today's energy</Text>
//           <Text style={styles.chartSub}>Solar generation (kW)</Text>
//         </View>
//         <View style={styles.peakChip}>
//           <MaterialIcons name="trending-up" size={14} color={C.green} />
//           <Text style={styles.peakText}>
//             Peak {peak.kw.toFixed(1)} kW at {fmtHour(peak.h)}
//           </Text>
//         </View>
//       </View>

//       <Svg width={width} height={H}>
//         <Defs>
//           <LinearGradient id="area" x1="0" y1="0" x2="0" y2="1">
//             <Stop offset="0" stopColor={C.orange} stopOpacity={0.35} />
//             <Stop offset="1" stopColor={C.orange} stopOpacity={0.02} />
//           </LinearGradient>
//         </Defs>

//         {yTicks.map((t, i) => (
//           <React.Fragment key={i}>
//             <Line x1={pad.l} y1={t.y} x2={width - pad.r} y2={t.y} stroke="#e2e8f0" strokeWidth={1} strokeDasharray={i === 0 ? undefined : '3,4'} />
//             <SvgText x={pad.l - 6} y={t.y + 3.5} fontSize={10} fill={C.mute} textAnchor="end">
//               {t.v.toFixed(t.v % 1 === 0 ? 0 : 1)}
//             </SvgText>
//           </React.Fragment>
//         ))}

//         {xTicks.map((h) => {
//           const x = pad.l + ((h - h0) / (h1 - h0)) * innerW;
//           return (
//             <SvgText key={h} x={x} y={H - 8} fontSize={10} fill={C.mute} textAnchor="middle">
//               {fmtHour(h)}
//             </SvgText>
//           );
//         })}

//         {area !== '' && <Path d={area} fill="url(#area)" />}
//         {line !== '' && <Path d={line} fill="none" stroke={C.orange} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />}

//         {last && (
//           <>
//             <Line x1={last.x} y1={pad.t} x2={last.x} y2={baseY} stroke={C.orange} strokeWidth={1} strokeDasharray="3,3" opacity={0.6} />
//             <Circle cx={last.x} cy={last.y} r={9} fill={C.orange} opacity={0.18} />
//             <Circle cx={last.x} cy={last.y} r={4.5} fill="#fff" stroke={C.orange} strokeWidth={2.5} />
//             <SvgText x={last.x} y={Math.max(12, last.y - 14)} fontSize={11} fontWeight="bold" fill={C.text} textAnchor="middle">
//               {`${curve[curve.length - 1].kw.toFixed(1)} kW`}
//             </SvgText>
//           </>
//         )}
//       </Svg>
//     </View>
//   );
// };

// /* ================= SCREEN ================= */
// export default function HybridInverterDashboard() {
//   const insets = useSafeAreaInsets();
//   const router = useRouter();
//   const { imei, setImei } = useImei();
//   const { width } = useWindowDimensions();
//   const data = useInverterData();
//   const [now] = useState(new Date());

//   const cardW = width - 32; // screen padding 16 each side
//   const chartW = cardW - 24; // chart card padding 12

//   // blinking status dot
//   const blink = useRef(new Animated.Value(1)).current;
//   useEffect(() => {
//     const loop = Animated.loop(
//       Animated.sequence([
//         Animated.timing(blink, { toValue: 0.25, duration: 900, useNativeDriver: true }),
//         Animated.timing(blink, { toValue: 1, duration: 900, useNativeDriver: true }),
//       ])
//     );
//     loop.start();
//     return () => loop.stop();
//   }, [blink]);

//   const handleLogout = async () => {
//     await setImei(null);
//     router.replace('/(Auth)/login');
//   };

//   const updated = new Date(data.timestamp).toLocaleString('en-IN', {
//     day: '2-digit',
//     month: 'short',
//     hour: '2-digit',
//     minute: '2-digit',
//     hour12: true,
//   });

//   return (
//     <View style={styles.root}>
//       <StatusBar backgroundColor="#ffffff" barStyle="dark-content" />

//       {/* HEADER */}
//       <View style={[styles.header, { paddingTop: 15 + insets.top }]}>
//         <View style={styles.headerLeft}>
//           <MaterialIcons name="dashboard" size={26} color="#f89007" />
//           <View style={{ marginLeft: 8 }}>
//             <Text style={styles.headerTitle}>Dashboard</Text>
//             <Text style={styles.headerSub}>{imei ? `IMEI ${imei}` : 'Hybrid inverter'}</Text>
//           </View>
//         </View>

//         <View style={styles.headerRight}>
//           <View style={[styles.statusChip, { backgroundColor: data.online ? '#dcfce7' : '#fee2e2' }]}>
//             <Animated.View
//               style={[styles.statusDot, { backgroundColor: data.online ? C.green : C.red, opacity: blink }]}
//             />
//             <Text style={[styles.statusText, { color: data.online ? '#166534' : '#991b1b' }]}>
//               {data.online ? 'Online' : 'Offline'}
//             </Text>
//           </View>
//           <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
//             <MaterialIcons name="logout" size={20} color="#ffffff" />
//           </TouchableOpacity>
//         </View>
//       </View>

//       <ScrollView contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 24 }]} showsVerticalScrollIndicator={false}>
//         {/* 1. HOME / ENERGY FLOW */}
//         <EnergyFlow d={data} width={cardW} />
//         <Text style={styles.updated}>Last update {updated}</Text>

//         {/* 2. TODAY + TOTAL */}
//         <View style={styles.energyRow}>
//           <EnergyCard
//             icon="wb-sunny"
//             tint={C.orange}
//             title="Today energy"
//             value={data.todayKwh.toFixed(1)}
//             unit="kWh"
//             note="Generated since sunrise"
//           />
//           <EnergyCard
//             icon="bolt"
//             tint={C.blue}
//             title="Total energy"
//             value={data.totalKwh.toLocaleString('en-IN')}
//             unit="kWh"
//             note="Lifetime generation"
//           />
//         </View>

//         {/* 3. TODAY GRAPH */}
//         <StatisticsChart history={history} chartOnly />
//       </ScrollView>
//     </View>
//   );
// }

// /* ================= STYLES ================= */
// const shadow = {
//   shadowColor: '#0f172a',
//   shadowOpacity: 0.06,
//   shadowRadius: 12,
//   shadowOffset: { width: 0, height: 4 },
//   elevation: 3,
// } as const;

// const styles = StyleSheet.create({
//   root: { flex: 1, backgroundColor: C.bg },

//   /* header */
//   header: {
//     backgroundColor: '#ffffff',
//     paddingBottom: 16,
//     paddingHorizontal: 16,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     borderBottomLeftRadius: 22,
//     borderBottomRightRadius: 22,
//     elevation: 6,
//     shadowColor: '#0f172a',
//     shadowOpacity: 0.08,
//     shadowRadius: 10,
//     shadowOffset: { width: 0, height: 4 },
//   },
//   headerLeft: { flexDirection: 'row', alignItems: 'center' },
//   headerTitle: { fontSize: 20, fontWeight: '900', color: C.text },
//   headerSub: { fontSize: 11, color: C.sub, marginTop: 1 },
//   headerRight: { flexDirection: 'row', alignItems: 'center' },
//   statusChip: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 12,
//     marginRight: 8,
//   },
//   statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
//   statusText: { fontSize: 12, fontWeight: '800' },
//   logoutBtn: {
//     backgroundColor: C.red,
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 12,
//   },

//   container: { padding: 16 },

//   /* flow card */
//   flowCard: {
//     borderRadius: 24,
//     overflow: 'hidden',
//     borderWidth: 1,
//     borderColor: C.border,
//     backgroundColor: '#fff',
//     ...shadow,
//   },
//   nodeWrap: { position: 'absolute', width: 104, alignItems: 'center' },
//   tile: {
//     width: TILE,
//     height: TILE,
//     borderRadius: 24,
//     backgroundColor: '#ffffff',
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     alignItems: 'center',
//     justifyContent: 'center',
//     overflow: 'hidden',
//     ...shadow,
//   },
//   nodeLabel: { height: LABEL_H, alignItems: 'center', justifyContent: 'center' },
//   nodeTitle: { fontSize: 11, color: C.sub, fontWeight: '600' },
//   nodeValue: { fontSize: 15, fontWeight: '900', color: C.text, marginTop: 1 },
//   glow: {
//     position: 'absolute',
//     width: 30,
//     height: 30,
//     borderRadius: 15,
//     backgroundColor: 'rgba(251,191,36,0.55)',
//   },
//   dot: {
//     position: 'absolute',
//     left: 0,
//     top: 0,
//     width: 9,
//     height: 9,
//     borderRadius: 5,
//     shadowOpacity: 0.8,
//     shadowRadius: 4,
//     shadowOffset: { width: 0, height: 0 },
//     elevation: 2,
//   },
//   pill: {
//     position: 'absolute',
//     width: 72,
//     height: 24,
//     borderRadius: 12,
//     backgroundColor: '#ffffff',
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   pillDot: { width: 6, height: 6, borderRadius: 3, marginRight: 5 },
//   pillText: { fontSize: 11, fontWeight: '800', color: C.text },
//   updated: { fontSize: 11, color: C.mute, textAlign: 'center', marginTop: 8, marginBottom: 14 },

//   /* energy cards */
//   energyRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
//   energyCard: {
//     width: '48%',
//     backgroundColor: C.card,
//     borderRadius: 18,
//     padding: 16,
//     borderWidth: 1,
//     borderColor: C.border,
//     borderTopWidth: 3,
//     ...shadow,
//   },
//   energyIcon: {
//     width: 38,
//     height: 38,
//     borderRadius: 12,
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginBottom: 10,
//   },
//   energyTitle: { fontSize: 12, color: C.sub, fontWeight: '600' },
//   energyValue: { fontSize: 24, fontWeight: '900', color: C.text, marginTop: 2 },
//   energyUnit: { fontSize: 13, fontWeight: '700', color: C.sub },
//   energyNote: { fontSize: 11, color: C.mute, marginTop: 4 },

//   /* chart */
//   chartCard: {
//     backgroundColor: C.card,
//     borderRadius: 20,
//     padding: 12,
//     borderWidth: 1,
//     borderColor: C.border,
//     ...shadow,
//   },
//   chartHead: {
//     flexDirection: 'row',
//     alignItems: 'flex-start',
//     justifyContent: 'space-between',
//     paddingHorizontal: 4,
//     paddingTop: 4,
//   },
//   chartTitle: { fontSize: 15, fontWeight: '900', color: C.text },
//   chartSub: { fontSize: 11, color: C.sub, marginTop: 2 },
//   peakChip: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#dcfce7',
//     borderRadius: 10,
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//   },
//   peakText: { fontSize: 11, fontWeight: '700', color: '#166534', marginLeft: 3 },
// });

// /**
//  * Hybrid Inverter Dashboard V2 (React Native / Expo) - "real house" hero
//  *
//  * Install once:  npx expo install react-native-svg
//  * Put house.png next to this file (or change the require path below).
//  *
//  * Layout:
//  *   1. Realistic house photo with glowing energy-flow lines + small value chips
//  *   2. Today energy / Total energy (compact cards)
//  *   3. Today's energy graph
//  *
//  * IMPORTANT: node + path coordinates (NODES, PATHS) are in IMAGE pixels of house.png (469 x 732).
//  * If you use a different image, only change IW / IH / NODES / PATHS.
//  */
// import { MaterialIcons } from '@expo/vector-icons';
// import { useRouter } from 'expo-router';
// import React, { useEffect, useMemo, useRef } from 'react';
// import {
//   Animated,
//   Easing,
//   Image,
//   ScrollView,
//   StatusBar,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   useWindowDimensions,
//   View,
// } from 'react-native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import Svg, {
//   Circle,
//   Defs,
//   LinearGradient,
//   Path,
//   Stop,
//   Line,
//   Text as SvgText,
// } from 'react-native-svg';
// import { useImei } from '../context/ImeiContext';

// const HOUSE = require('../assets/images/house.png');
// const IW = 469; // image width  (px)
// const IH = 732; // image height (px)

// /* ================= THEME ================= */
// const C = {
//   bg: '#f8fafc',
//   card: '#ffffff',
//   border: '#e5e7eb',
//   text: '#0f172a',
//   sub: '#64748b',
//   mute: '#94a3b8',
//   blue: '#2563eb',
//   cyan: '#38bdf8',
//   green: '#16a34a',
//   amber: '#f59e0b',
//   orange: '#f89007',
//   red: '#dc2626',
// };

// /* ================= TYPES + DATA ================= */
// type CurvePoint = { h: number; kw: number };

// type InverterData = {
//   online: boolean;
//   solarKw: number;
//   loadKw: number;
//   batteryKw: number; // + charging, - discharging
//   batterySoc: number;
//   gridKw: number; // + export, - import
//   todayKwh: number;
//   totalKwh: number;
//   todayCurve: CurvePoint[];
//   timestamp: string;
// };

// const MOCK: InverterData = {
//   online: true,
//   solarKw: 4.2,
//   loadKw: 1.8,
//   batteryKw: 1.4,
//   batterySoc: 76,
//   gridKw: 1.0,
//   todayKwh: 21.0,
//   totalKwh: 12480,
//   todayCurve: [
//     { h: 6, kw: 0.1 },
//     { h: 7, kw: 0.6 },
//     { h: 8, kw: 1.5 },
//     { h: 9, kw: 2.6 },
//     { h: 10, kw: 3.5 },
//     { h: 11, kw: 4.1 },
//     { h: 12, kw: 4.4 },
//     { h: 13, kw: 4.2 },
//   ],
//   timestamp: new Date().toISOString(),
// };

// // >>> PLUG YOUR DATA HERE: replace with your WebSocket / API payload <<<
// const useInverterData = (): InverterData => MOCK;

// /* ================= HERO GEOMETRY (image coordinates) ================= */
// type Pt = [number, number];

// const NODES = {
//   solar: { x: 127, y: 300 },
//   home: { x: 223, y: 372 },
//   battery: { x: 257, y: 556 },
//   grid: { x: 345, y: 566 },
// };

// const PATHS: Record<'solarHome' | 'solarBattery' | 'batteryGrid', Pt[]> = {
//   solarHome: [[127, 262], [127, 372], [200, 372]],
//   solarBattery: [[127, 372], [127, 444], [215, 444], [215, 602], [236, 602]],
//   batteryGrid: [[280, 640], [300, 640], [300, 612], [318, 612]],
// };

// /* ================= HELPERS ================= */
// const fmtKw = (v: number) => `${Math.abs(v).toFixed(1)} kW`;
// const fmtHour = (h: number) => {
//   const hh = h % 12 === 0 ? 12 : h % 12;
//   return `${hh}${h < 12 || h === 24 ? 'a' : 'p'}`;
// };
// const toD = (pts: Pt[]) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');

// const smoothPath = (pts: { x: number; y: number }[]) => {
//   if (pts.length < 2) return '';
//   let d = `M${pts[0].x},${pts[0].y}`;
//   for (let i = 0; i < pts.length - 1; i++) {
//     const p0 = pts[i - 1] ?? pts[i];
//     const p1 = pts[i];
//     const p2 = pts[i + 1];
//     const p3 = pts[i + 2] ?? p2;
//     d += ` C${p1.x + (p2.x - p0.x) / 6},${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6},${p2.y - (p3.y - p1.y) / 6} ${p2.x},${p2.y}`;
//   }
//   return d;
// };

// /* ================= ANIMATED DOTS ALONG A POLYLINE ================= */
// const PolyDots = ({
//   pts,
//   s,
//   color,
//   active,
//   reverse,
//   count = 3,
// }: {
//   pts: Pt[];
//   s: number;
//   color: string;
//   active: boolean;
//   reverse?: boolean;
//   count?: number;
// }) => {
//   const t = useRef(new Animated.Value(0)).current;

//   const { input, outX, outY } = useMemo(() => {
//     const p = reverse ? [...pts].reverse() : pts;
//     const cum = [0];
//     for (let i = 1; i < p.length; i++) {
//       cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
//     }
//     const total = cum[cum.length - 1] || 1;
//     return {
//       input: cum.map((c) => c / total),
//       outX: p.map((q) => q[0] * s - 4),
//       outY: p.map((q) => q[1] * s - 4),
//     };
//   }, [pts, s, reverse]);

//   useEffect(() => {
//     if (!active) return;
//     t.setValue(0);
//     const loop = Animated.loop(
//       Animated.timing(t, { toValue: 1, duration: 2600, easing: Easing.linear, useNativeDriver: true })
//     );
//     loop.start();
//     return () => loop.stop();
//   }, [active, t]);

//   if (!active) return null;

//   return (
//     <>
//       {Array.from({ length: count }).map((_, i) => {
//         const p = Animated.modulo(Animated.add(t, i / count), 1);
//         return (
//           <Animated.View
//             key={i}
//             pointerEvents="none"
//             style={[
//               styles.dot,
//               {
//                 backgroundColor: color,
//                 shadowColor: color,
//                 opacity: p.interpolate({ inputRange: [0, 0.06, 0.94, 1], outputRange: [0, 1, 1, 0] }),
//                 transform: [
//                   { translateX: p.interpolate({ inputRange: input, outputRange: outX }) },
//                   { translateY: p.interpolate({ inputRange: input, outputRange: outY }) },
//                 ],
//               },
//             ]}
//           />
//         );
//       })}
//     </>
//   );
// };

// /* ================= MARKER + CHIP ================= */
// const Marker = ({
//   at,
//   s,
//   icon,
//   color,
// }: {
//   at: { x: number; y: number };
//   s: number;
//   icon: React.ComponentProps<typeof MaterialIcons>['name'];
//   color: string;
// }) => (
//   <View
//     pointerEvents="none"
//     style={[
//       styles.marker,
//       { left: at.x * s - 13, top: at.y * s - 13, borderColor: color, shadowColor: color },
//     ]}
//   >
//     <MaterialIcons name={icon} size={15} color={color} />
//   </View>
// );

// const Chip = ({
//   at,
//   s,
//   label,
//   value,
//   color,
//   side = 'right',
// }: {
//   at: { x: number; y: number };
//   s: number;
//   label: string;
//   value: string;
//   color: string;
//   side?: 'right' | 'left';
// }) => (
//   <View
//     pointerEvents="none"
//     style={[
//       styles.chip,
//       side === 'right'
//         ? { left: at.x * s + 18, top: at.y * s - 11 }
//         : { right: undefined, left: at.x * s - 18 - 74, top: at.y * s - 11, width: 74 },
//     ]}
//   >
//     <View style={[styles.chipBar, { backgroundColor: color }]} />
//     <View>
//       <Text style={styles.chipLabel}>{label}</Text>
//       <Text style={styles.chipValue}>{value}</Text>
//     </View>
//   </View>
// );

// /* ================= HERO ================= */
// const HouseHero = ({ d, width }: { d: InverterData; width: number }) => {
//   const s = width / IW;
//   const height = IH * s;

//   const charging = d.batteryKw > 0.05;
//   const discharging = d.batteryKw < -0.05;
//   const exporting = d.gridKw > 0.05;
//   const importing = d.gridKw < -0.05;

//   const shActive = d.solarKw > 0.05 && d.loadKw > 0.05;
//   const sbActive = charging || discharging;
//   const bgActive = exporting || importing;

//   const greenPct =
//     d.loadKw > 0 ? Math.round(Math.max(0, Math.min(1, 1 - Math.max(0, -d.gridKw) / d.loadKw)) * 100) : 100;

//   const flows = [
//     { key: 'sh', pts: PATHS.solarHome, color: C.amber, on: shActive, rev: false },
//     { key: 'sb', pts: PATHS.solarBattery, color: '#4ade80', on: sbActive, rev: discharging },
//     { key: 'bg', pts: PATHS.batteryGrid, color: C.cyan, on: bgActive, rev: importing },
//   ];

//   return (
//     <View style={[styles.hero, { width, height }]}>
//       <Image source={HOUSE} style={{ width, height }} resizeMode="cover" />

//       {/* glowing lines (drawn in image coordinates) */}
//       <Svg width={width} height={height} viewBox={`0 0 ${IW} ${IH}`} style={StyleSheet.absoluteFill}>
//         {flows.map((f) => (
//           <React.Fragment key={f.key}>
//             <Path d={toD(f.pts)} stroke={f.on ? f.color : '#94a3b8'} strokeOpacity={f.on ? 0.28 : 0.35} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
//             <Path d={toD(f.pts)} stroke={f.on ? f.color : '#cbd5e1'} strokeOpacity={f.on ? 0.95 : 0.6} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
//           </React.Fragment>
//         ))}
//       </Svg>

//       {flows.map((f) => (
//         <PolyDots key={f.key} pts={f.pts} s={s} color={f.color} active={f.on} reverse={f.rev} />
//       ))}

//       {/* nodes */}
//       <Marker at={NODES.solar} s={s} icon="solar-power" color={C.amber} />
//       <Marker at={NODES.home} s={s} icon="home" color={C.amber} />
//       <Marker at={NODES.battery} s={s} icon={charging ? 'battery-charging-full' : 'battery-full'} color={C.green} />
//       <Marker at={NODES.grid} s={s} icon="electrical-services" color={C.cyan} />

//       {/* small values */}
//       <Chip at={NODES.solar} s={s} label="Solar" value={fmtKw(d.solarKw)} color={C.amber} />
//       <Chip at={NODES.home} s={s} label="Home load" value={fmtKw(d.loadKw)} color={C.amber} />
//       <Chip
//         at={NODES.battery}
//         s={s}
//         side="left"
//         label={charging ? 'Charging' : discharging ? 'Discharging' : 'Battery'}
//         value={`${Math.round(d.batterySoc)}% · ${fmtKw(d.batteryKw)}`}
//         color={C.green}
//       />
//       <Chip
//         at={NODES.grid}
//         s={s}
//         label={exporting ? 'Grid export' : importing ? 'Grid import' : 'Grid'}
//         value={fmtKw(d.gridKw)}
//         color={C.cyan}
//       />

//       {/* top badges */}
//       <View style={styles.liveBadge}>
//         <View style={[styles.liveDot, { backgroundColor: d.online ? '#22c55e' : C.red }]} />
//         <Text style={styles.badgeText}>{d.online ? 'Live' : 'Offline'}</Text>
//       </View>
//       <View style={styles.greenBadge}>
//         <MaterialIcons name="eco" size={13} color={C.green} />
//         <Text style={styles.badgeText}>{greenPct}% self-powered</Text>
//       </View>
//     </View>
//   );
// };

// /* ================= ENERGY CARDS (compact) ================= */
// const EnergyCard = ({
//   icon,
//   tint,
//   title,
//   value,
//   unit,
// }: {
//   icon: React.ComponentProps<typeof MaterialIcons>['name'];
//   tint: string;
//   title: string;
//   value: string;
//   unit: string;
// }) => (
//   <View style={styles.energyCard}>
//     <View style={[styles.energyIcon, { backgroundColor: tint + '1f' }]}>
//       <MaterialIcons name={icon} size={20} color={tint} />
//     </View>
//     <View style={{ flex: 1 }}>
//       <Text style={styles.energyTitle}>{title}</Text>
//       <Text style={styles.energyValue} numberOfLines={1} adjustsFontSizeToFit>
//         {value} <Text style={styles.energyUnit}>{unit}</Text>
//       </Text>
//     </View>
//   </View>
// );

// /* ================= TODAY CHART ================= */
// const TodayChart = ({ curve, width }: { curve: CurvePoint[]; width: number }) => {
//   const H = 180;
//   const pad = { l: 30, r: 12, t: 22, b: 24 };
//   const innerW = width - pad.l - pad.r;
//   const innerH = H - pad.t - pad.b;
//   const h0 = 6;
//   const h1 = 19;

//   const { pts, yMax, peak } = useMemo(() => {
//     const max = Math.max(1, ...curve.map((c) => c.kw));
//     const ym = Math.ceil(max + 0.4);
//     const mapped = curve.map((c) => ({
//       x: pad.l + ((c.h - h0) / (h1 - h0)) * innerW,
//       y: pad.t + innerH - (c.kw / ym) * innerH,
//     }));
//     const pk = curve.reduce((a, b) => (b.kw > a.kw ? b : a), curve[0] ?? { h: 0, kw: 0 });
//     return { pts: mapped, yMax: ym, peak: pk };
//   }, [curve, innerW, innerH]);

//   const baseY = pad.t + innerH;
//   const line = smoothPath(pts);
//   const last = pts[pts.length - 1];
//   const area = pts.length > 1 ? `${line} L${last.x},${baseY} L${pts[0].x},${baseY} Z` : '';
//   const yTicks = [0, 0.5, 1].map((f) => ({ v: yMax * f, y: pad.t + innerH - f * innerH }));

//   return (
//     <View style={styles.chartCard}>
//       <View style={styles.chartHead}>
//         <View>
//           <Text style={styles.chartTitle}>Today's energy</Text>
//           <Text style={styles.chartSub}>Solar generation (kW)</Text>
//         </View>
//         <View style={styles.peakChip}>
//           <MaterialIcons name="trending-up" size={14} color={C.green} />
//           <Text style={styles.peakText}>
//             Peak {peak.kw.toFixed(1)} kW at {fmtHour(peak.h)}
//           </Text>
//         </View>
//       </View>

//       <Svg width={width} height={H}>
//         <Defs>
//           <LinearGradient id="area" x1="0" y1="0" x2="0" y2="1">
//             <Stop offset="0" stopColor={C.orange} stopOpacity={0.35} />
//             <Stop offset="1" stopColor={C.orange} stopOpacity={0.02} />
//           </LinearGradient>
//         </Defs>

//         {yTicks.map((t, i) => (
//           <React.Fragment key={i}>
//             <Line x1={pad.l} y1={t.y} x2={width - pad.r} y2={t.y} stroke="#e2e8f0" strokeWidth={1} strokeDasharray={i === 0 ? undefined : '3,4'} />
//             <SvgText x={pad.l - 6} y={t.y + 3.5} fontSize={10} fill={C.mute} textAnchor="end">
//               {t.v.toFixed(t.v % 1 === 0 ? 0 : 1)}
//             </SvgText>
//           </React.Fragment>
//         ))}

//         {[6, 9, 12, 15, 18].map((h) => (
//           <SvgText key={h} x={pad.l + ((h - h0) / (h1 - h0)) * innerW} y={H - 7} fontSize={10} fill={C.mute} textAnchor="middle">
//             {fmtHour(h)}
//           </SvgText>
//         ))}

//         {area !== '' && <Path d={area} fill="url(#area)" />}
//         {line !== '' && <Path d={line} fill="none" stroke={C.orange} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />}

//         {last && (
//           <>
//             <Line x1={last.x} y1={pad.t} x2={last.x} y2={baseY} stroke={C.orange} strokeWidth={1} strokeDasharray="3,3" opacity={0.6} />
//             <Circle cx={last.x} cy={last.y} r={9} fill={C.orange} opacity={0.18} />
//             <Circle cx={last.x} cy={last.y} r={4.5} fill="#fff" stroke={C.orange} strokeWidth={2.5} />
//             <SvgText x={last.x} y={Math.max(12, last.y - 14)} fontSize={11} fontWeight="bold" fill={C.text} textAnchor="middle">
//               {`${curve[curve.length - 1].kw.toFixed(1)} kW`}
//             </SvgText>
//           </>
//         )}
//       </Svg>
//     </View>
//   );
// };

// /* ================= SCREEN ================= */
// export default function HybridInverterDashboardV2() {
//   const insets = useSafeAreaInsets();
//   const router = useRouter();
//   const { imei, setImei } = useImei();
//   const { width } = useWindowDimensions();
//   const data = useInverterData();

//   const cardW = width - 32;
//   const chartW = cardW - 24;

//   const handleLogout = async () => {
//     await setImei(null);
//     router.replace('/(Auth)/login');
//   };

//   const updated = new Date(data.timestamp).toLocaleString('en-IN', {
//     day: '2-digit',
//     month: 'short',
//     hour: '2-digit',
//     minute: '2-digit',
//     hour12: true,
//   });

//   return (
//     <View style={styles.root}>
//       <StatusBar backgroundColor="#ffffff" barStyle="dark-content" />

//       <View style={[styles.header, { paddingTop: 15 + insets.top }]}>
//         <View style={styles.headerLeft}>
//           <MaterialIcons name="dashboard" size={26} color="#f89007" />
//           <View style={{ marginLeft: 8 }}>
//             <Text style={styles.headerTitle}>Dashboard</Text>
//             <Text style={styles.headerSub}>{imei ? `IMEI ${imei}` : 'Hybrid inverter'}</Text>
//           </View>
//         </View>
//         <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
//           <MaterialIcons name="logout" size={20} color="#ffffff" />
//         </TouchableOpacity>
//       </View>

//       <ScrollView contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 24 }]} showsVerticalScrollIndicator={false}>
//         <HouseHero d={data} width={cardW} />
//         <Text style={styles.updated}>Last update {updated}</Text>

//         <View style={styles.energyRow}>
//           <EnergyCard icon="wb-sunny" tint={C.orange} title="Today energy" value={data.todayKwh.toFixed(1)} unit="kWh" />
//           <EnergyCard icon="bolt" tint={C.blue} title="Total energy" value={data.totalKwh.toLocaleString('en-IN')} unit="kWh" />
//         </View>

//         <StatisticsChart history={history} chartOnly />
//       </ScrollView>
//     </View>
//   );
// }

// /* ================= STYLES ================= */
// const shadow = {
//   shadowColor: '#0f172a',
//   shadowOpacity: 0.07,
//   shadowRadius: 12,
//   shadowOffset: { width: 0, height: 4 },
//   elevation: 3,
// } as const;

// const styles = StyleSheet.create({
//   root: { flex: 1, backgroundColor: C.bg },

//   header: {
//     backgroundColor: '#ffffff',
//     paddingBottom: 16,
//     paddingHorizontal: 16,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     borderBottomLeftRadius: 22,
//     borderBottomRightRadius: 22,
//     elevation: 6,
//     shadowColor: '#0f172a',
//     shadowOpacity: 0.08,
//     shadowRadius: 10,
//     shadowOffset: { width: 0, height: 4 },
//   },
//   headerLeft: { flexDirection: 'row', alignItems: 'center' },
//   headerTitle: { fontSize: 20, fontWeight: '900', color: C.text },
//   headerSub: { fontSize: 11, color: C.sub, marginTop: 1 },
//   logoutBtn: { backgroundColor: C.red, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },

//   container: { padding: 16 },

//   /* hero */
//   hero: { borderRadius: 24, overflow: 'hidden', backgroundColor: '#1e293b', ...shadow },
//   dot: {
//     position: 'absolute',
//     left: 0,
//     top: 0,
//     width: 8,
//     height: 8,
//     borderRadius: 4,
//     shadowOpacity: 1,
//     shadowRadius: 5,
//     shadowOffset: { width: 0, height: 0 },
//     elevation: 4,
//   },
//   marker: {
//     position: 'absolute',
//     width: 26,
//     height: 26,
//     borderRadius: 13,
//     backgroundColor: 'rgba(255,255,255,0.94)',
//     borderWidth: 1.5,
//     alignItems: 'center',
//     justifyContent: 'center',
//     shadowOpacity: 0.9,
//     shadowRadius: 6,
//     shadowOffset: { width: 0, height: 0 },
//     elevation: 4,
//   },
//   chip: {
//     position: 'absolute',
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'rgba(255,255,255,0.93)',
//     borderRadius: 9,
//     paddingVertical: 3,
//     paddingHorizontal: 6,
//     shadowColor: '#000',
//     shadowOpacity: 0.18,
//     shadowRadius: 5,
//     shadowOffset: { width: 0, height: 2 },
//     elevation: 3,
//   },
//   chipBar: { width: 3, height: 20, borderRadius: 2, marginRight: 6 },
//   chipLabel: { fontSize: 8.5, color: C.sub, fontWeight: '600' },
//   chipValue: { fontSize: 11, color: C.text, fontWeight: '900', marginTop: -1 },
//   liveBadge: {
//     position: 'absolute',
//     top: 12,
//     left: 12,
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'rgba(255,255,255,0.92)',
//     borderRadius: 10,
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//   },
//   liveDot: { width: 7, height: 7, borderRadius: 4, marginRight: 5 },
//   greenBadge: {
//     position: 'absolute',
//     top: 12,
//     right: 12,
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'rgba(255,255,255,0.92)',
//     borderRadius: 10,
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//   },
//   badgeText: { fontSize: 11, fontWeight: '800', color: C.text, marginLeft: 3 },
//   updated: { fontSize: 11, color: C.mute, textAlign: 'center', marginTop: 8, marginBottom: 12 },

//   /* energy */
//   energyRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
//   energyCard: {
//     width: '48.5%',
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: C.card,
//     borderRadius: 16,
//     padding: 12,
//     borderWidth: 1,
//     borderColor: C.border,
//     ...shadow,
//   },
//   energyIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
//   energyTitle: { fontSize: 11, color: C.sub, fontWeight: '600' },
//   energyValue: { fontSize: 19, fontWeight: '900', color: C.text, marginTop: 1 },
//   energyUnit: { fontSize: 11, fontWeight: '700', color: C.sub },

//   /* chart */
//   chartCard: { backgroundColor: C.card, borderRadius: 20, padding: 12, borderWidth: 1, borderColor: C.border, ...shadow },
//   chartHead: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', paddingHorizontal: 4, paddingTop: 4 },
//   chartTitle: { fontSize: 15, fontWeight: '900', color: C.text },
//   chartSub: { fontSize: 11, color: C.sub, marginTop: 2 },
//   peakChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#dcfce7', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
//   peakText: { fontSize: 11, fontWeight: '700', color: '#166534', marginLeft: 3 },
// });

// import { MaterialIcons } from '@expo/vector-icons';
// import { useRouter } from 'expo-router';
// import React, { useEffect, useMemo, useRef } from 'react';
// import {
//   Animated,
//   Easing,
//   ScrollView,
//   StatusBar,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   useWindowDimensions,
//   View,
// } from 'react-native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import Svg, {
//   Circle,
//   Defs,
//   Ellipse,
//   G,
//   Line,
//   LinearGradient,
//   Path,
//   Polygon,
//   RadialGradient,
//   Rect,
//   Stop,
//   Text as SvgText,
// } from 'react-native-svg';
// import { useImei } from '../context/ImeiContext';

// /* ================= THEME ================= */
// const C = {
//   bg: '#f8fafc',
//   card: '#ffffff',
//   border: '#e5e7eb',
//   text: '#0f172a',
//   sub: '#64748b',
//   mute: '#94a3b8',
//   blue: '#2563eb',
//   cyan: '#0ea5e9',
//   green: '#16a34a',
//   amber: '#f59e0b',
//   orange: '#f89007',
//   red: '#dc2626',
// };

// /* ================= TYPES + DATA ================= */
// type CurvePoint = { h: number; kw: number };

// type InverterData = {
//   online: boolean;
//   solarKw: number;
//   loadKw: number;
//   batteryKw: number; // + charging, - discharging
//   batterySoc: number;
//   gridKw: number; // + export, - import
//   todayKwh: number;
//   totalKwh: number;
//   todayCurve: CurvePoint[];
//   timestamp: string;
// };

// const MOCK: InverterData = {
//   online: true,
//   solarKw: 4.2,
//   loadKw: 1.8,
//   batteryKw: 1.4,
//   batterySoc: 76,
//   gridKw: 1.0,
//   todayKwh: 21.0,
//   totalKwh: 12480,
//   todayCurve: [
//     { h: 6, kw: 0.1 },
//     { h: 7, kw: 0.6 },
//     { h: 8, kw: 1.5 },
//     { h: 9, kw: 2.6 },
//     { h: 10, kw: 3.5 },
//     { h: 11, kw: 4.1 },
//     { h: 12, kw: 4.4 },
//     { h: 13, kw: 4.2 },
//   ],
//   timestamp: new Date().toISOString(),
// };

// // >>> PLUG YOUR DATA HERE: replace with your WebSocket / API payload <<<
// const useInverterData = (): InverterData => MOCK;

// /* ================= SCENE GEOMETRY (viewBox 440 x 560) ================= */
// const IW = 440;
// const IH = 560;
// type Pt = [number, number];

// // inverter placement on the utility wall
// const INV = { x: 225, y: 348, w: 94, h: 76 };

// const PATHS: Record<'solarInv' | 'invHome' | 'invBattery' | 'invGrid', Pt[]> = {
//   solarInv: [[186, 162], [268, 162], [268, 346]],
//   invHome: [[225, 392], [165, 392]],
//   invBattery: [[300, 442], [300, 454], [355, 454], [355, 444]],
//   invGrid: [[319, 372], [330, 372], [330, 336], [399, 336]],
// };

// /* ================= HELPERS ================= */
// const fmtKw = (v: number) => `${Math.abs(v).toFixed(1)} kW`;
// const fmtHour = (h: number) => {
//   const hh = h % 12 === 0 ? 12 : h % 12;
//   return `${hh}${h < 12 || h === 24 ? 'a' : 'p'}`;
// };
// const toD = (pts: Pt[]) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');

// const smoothPath = (pts: { x: number; y: number }[]) => {
//   if (pts.length < 2) return '';
//   let d = `M${pts[0].x},${pts[0].y}`;
//   for (let i = 0; i < pts.length - 1; i++) {
//     const p0 = pts[i - 1] ?? pts[i];
//     const p1 = pts[i];
//     const p2 = pts[i + 1];
//     const p3 = pts[i + 2] ?? p2;
//     d += ` C${p1.x + (p2.x - p0.x) / 6},${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6},${p2.y - (p3.y - p1.y) / 6} ${p2.x},${p2.y}`;
//   }
//   return d;
// };
// /* ================= ANIMATED DOTS ALONG A POLYLINE ================= */
// const PolyDots = ({
//   pts,
//   s,
//   color,
//   active,
//   reverse,
//   count = 3,
// }: {
//   pts: Pt[];
//   s: number;
//   color: string;
//   active: boolean;
//   reverse?: boolean;
//   count?: number;
// }) => {
//   const t = useRef(new Animated.Value(0)).current;

//   const { input, outX, outY } = useMemo(() => {
//     const p = reverse ? [...pts].reverse() : pts;
//     const cum = [0];
//     for (let i = 1; i < p.length; i++) {
//       cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
//     }
//     const total = cum[cum.length - 1] || 1;
//     return {
//       input: cum.map((c) => c / total),
//       outX: p.map((q) => q[0] * s - 4),
//       outY: p.map((q) => q[1] * s - 4),
//     };
//   }, [pts, s, reverse]);

//   useEffect(() => {
//     if (!active) return;
//     t.setValue(0);
//     const loop = Animated.loop(
//       Animated.timing(t, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: true })
//     );
//     loop.start();
//     return () => loop.stop();
//   }, [active, t]);

//   if (!active) return null;

//   return (
//     <>
//       {Array.from({ length: count }).map((_, i) => {
//         const p = Animated.modulo(Animated.add(t, i / count), 1);
//         return (
//           <Animated.View
//             key={i}
//             pointerEvents="none"
//             style={[
//               styles.dot,
//               {
//                 backgroundColor: color,
//                 shadowColor: color,
//                 opacity: p.interpolate({ inputRange: [0, 0.06, 0.94, 1], outputRange: [0, 1, 1, 0] }),
//                 transform: [
//                   { translateX: p.interpolate({ inputRange: input, outputRange: outX }) },
//                   { translateY: p.interpolate({ inputRange: input, outputRange: outY }) },
//                 ],
//               },
//             ]}
//           />
//         );
//       })}
//     </>
//   );
// };
// /* ================= MARKER + CHIP ================= */
// const CHIP_W = 92;

// const Marker = ({
//   x,
//   y,
//   icon,
//   color,
// }: {
//   x: number;
//   y: number;
//   icon: React.ComponentProps<typeof MaterialIcons>['name'];
//   color: string;
// }) => (
//   <View pointerEvents="none" style={[styles.marker, { left: x - 13, top: y - 13, borderColor: color, shadowColor: color }]}>
//     <MaterialIcons name={icon} size={15} color={color} />
//   </View>
// );

// const Chip = ({
//   x,
//   y,
//   label,
//   value,
//   color,
// }: {
//   x: number;
//   y: number;
//   label: string;
//   value: string;
//   color: string;
// }) => (
//   <View pointerEvents="none" style={[styles.chip, { left: x, top: y, width: CHIP_W }]}>
//     <View style={[styles.chipBar, { backgroundColor: color }]} />
//     <View>
//       <Text style={styles.chipLabel}>{label}</Text>
//       <Text style={styles.chipValue}>{value}</Text>
//     </View>
//   </View>
// );

// /* ================= LAMP GLOW (shared pulse) ================= */
// const LampGlow = ({ x, y, pulse, size = 40 }: { x: number; y: number; pulse: Animated.Value; size?: number }) => (
//   <Animated.View
//     pointerEvents="none"
//     style={[
//       styles.lampGlow,
//       {
//         width: size,
//         height: size,
//         borderRadius: size / 2,
//         left: x - size / 2,
//         top: y - size / 2,
//         opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.75] }),
//         transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.2] }) }],
//       },
//     ]}
//   />
// );

// /* ================= SCENE PARTS ================= */
// type WinKind = 'living' | 'study' | 'kitchen';

// const Win = ({ x, y, w, h, lit, kind }: { x: number; y: number; w: number; h: number; lit: boolean; kind: WinKind }) => (
//   <G>
//     {/* frame + glass */}
//     <Rect x={x - 3} y={y - 3} width={w + 6} height={h + 6} rx={3} fill="#2b3544" />
//     <Rect x={x} y={y} width={w} height={h} fill={lit ? 'url(#glassLit)' : 'url(#glassOff)'} />

//     {/* interiors */}
//     {kind === 'living' && (
//       <>
//         <Rect x={x + 8} y={y + h - 34} width={w * 0.55} height={14} rx={6} fill="#7b8aa0" />
//         <Rect x={x + 8} y={y + h - 24} width={w * 0.55} height={16} rx={6} fill="#64748b" />
//         <Rect x={x + w * 0.66} y={y + h - 48} width={14} height={18} rx={1.5} fill="#ffffff" />
//         <Rect x={x + w * 0.66 + 2} y={y + h - 46} width={10} height={14} fill="#38bdf8" opacity={0.6} />
//         <Line x1={x + w * 0.72} y1={y} x2={x + w * 0.72} y2={y + 14} stroke="#475569" strokeWidth={1} />
//         <Path d={`M${x + w * 0.72 - 7},${y + 22} Q${x + w * 0.72},${y + 8} ${x + w * 0.72 + 7},${y + 22} Z`} fill="#334155" />
//         <Circle cx={x + w * 0.72} cy={y + 24} r={3.5} fill={lit ? '#fde047' : '#cbd5e1'} />
//       </>
//     )}
//     {kind === 'study' && (
//       <>
//         <Rect x={x + 6} y={y + 8} width={w * 0.26} height={h - 14} fill="#8a4b1f" opacity={0.85} />
//         {[0.28, 0.5, 0.72].map((f) => (
//           <Rect key={f} x={x + 6} y={y + 8 + (h - 14) * f} width={w * 0.26} height={1.5} fill="#5b3213" />
//         ))}
//         <Rect x={x + w * 0.38} y={y + h - 22} width={w * 0.52} height={5} rx={1.5} fill="#7c4a2a" />
//         <Rect x={x + w * 0.42} y={y + h - 38} width={16} height={11} rx={1.5} fill="#1f2937" />
//         <Rect x={x + w * 0.42 + 1.5} y={y + h - 36.5} width={13} height={8} fill="#38bdf8" opacity={0.7} />
//         <Line x1={x + w * 0.8} y1={y + h - 22} x2={x + w * 0.8} y2={y + h - 36} stroke="#334155" strokeWidth={1.5} />
//         <Circle cx={x + w * 0.8} cy={y + h - 38} r={4} fill={lit ? '#fde047' : '#cbd5e1'} />
//       </>
//     )}
//     {kind === 'kitchen' && (
//       <>
//         <Rect x={x + 4} y={y + 6} width={w * 0.34} height={16} rx={1.5} fill="#e7e5e4" />
//         <Rect x={x + w - 32} y={y + 8} width={26} height={h - 8} rx={2} fill="#cbd5e1" />
//         <Line x1={x + w - 32} y1={y + 30} x2={x + w - 6} y2={y + 30} stroke="#94a3b8" />
//         <Rect x={x + w * 0.3} y={y + h - 20} width={w * 0.38} height={14} rx={2} fill="#f5f5f4" />
//         <Rect x={x + w * 0.3} y={y + h - 22} width={w * 0.38} height={3} fill="#a8a29e" />
//         {[0.38, 0.62].map((f) => (
//           <G key={f}>
//             <Line x1={x + w * f} y1={y} x2={x + w * f} y2={y + 14} stroke="#475569" strokeWidth={1} />
//             <Path d={`M${x + w * f - 6},${y + 22} Q${x + w * f},${y + 8} ${x + w * f + 6},${y + 22} Z`} fill="#334155" />
//             <Circle cx={x + w * f} cy={y + 23} r={3} fill={lit ? '#fde047' : '#cbd5e1'} />
//           </G>
//         ))}
//       </>
//     )}

//     {/* curtains, mullion, reflections */}
//     <Rect x={x} y={y} width={w * 0.1} height={h} fill="#ffffff" opacity={0.4} />
//     <Rect x={x + w * 0.9} y={y} width={w * 0.1} height={h} fill="#ffffff" opacity={0.4} />
//     <Rect x={x + w / 2 - 1.5} y={y} width={3} height={h} fill="#2b3544" />
//     <Rect x={x} y={y + h * 0.3} width={w} height={2} fill="#2b3544" />
//     <Polygon points={`${x + w * 0.55},${y} ${x + w * 0.74},${y} ${x + w * 0.34},${y + h} ${x + w * 0.15},${y + h}`} fill="#ffffff" opacity={0.17} />
//     <Polygon points={`${x + w * 0.8},${y} ${x + w * 0.86},${y} ${x + w * 0.46},${y + h} ${x + w * 0.4},${y + h}`} fill="#ffffff" opacity={0.1} />

//     {/* sill */}
//     <Rect x={x - 6} y={y + h + 3} width={w + 12} height={4} rx={1.5} fill="#e5e7eb" />
//     <Rect x={x - 6} y={y + h + 7} width={w + 12} height={2.5} fill="#000" opacity={0.12} />
//   </G>
// );

// const Tree = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => (
//   <G>
//     <Rect x={x - 5 * k} y={y} width={10 * k} height={125 * k} fill="#7c4a2a" />
//     <Circle cx={x} cy={y - 10 * k} r={44 * k} fill="#166534" />
//     <Circle cx={x - 28 * k} cy={y + 8 * k} r={32 * k} fill="#15803d" />
//     <Circle cx={x + 28 * k} cy={y + 6 * k} r={34 * k} fill="#15803d" />
//     <Circle cx={x - 10 * k} cy={y - 26 * k} r={26 * k} fill="#22c55e" opacity={0.75} />
//     <Circle cx={x + 12 * k} cy={y - 18 * k} r={18 * k} fill="#4ade80" opacity={0.5} />
//   </G>
// );

// const Bush = ({ x, y, r = 12 }: { x: number; y: number; r?: number }) => (
//   <G>
//     <Circle cx={x} cy={y} r={r} fill="#15803d" />
//     <Circle cx={x - r * 0.7} cy={y + r * 0.3} r={r * 0.75} fill="#16a34a" />
//     <Circle cx={x + r * 0.7} cy={y + r * 0.3} r={r * 0.75} fill="#16a34a" />
//     <Circle cx={x - r * 0.25} cy={y - r * 0.35} r={r * 0.5} fill="#4ade80" opacity={0.7} />
//   </G>
// );

// const Cloud = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => (
//   <G>
//     <Ellipse cx={x} cy={y + 5 * k} rx={46 * k} ry={9 * k} fill="#cbd5e1" opacity={0.35} />
//     <Ellipse cx={x} cy={y} rx={42 * k} ry={11 * k} fill="#ffffff" opacity={0.95} />
//     <Ellipse cx={x + 22 * k} cy={y - 8 * k} rx={24 * k} ry={11 * k} fill="#ffffff" opacity={0.95} />
//     <Ellipse cx={x - 16 * k} cy={y - 7 * k} rx={20 * k} ry={9 * k} fill="#ffffff" opacity={0.95} />
//   </G>
// );

// /** The user's inverter: grey wall-mount box, LCD (CoolNX) + 4 buttons + LED, 3 connectors on the bottom */
// const InverterArt = ({ x, y, w, h, kw }: { x: number; y: number; w: number; h: number; kw: string }) => {
//   const fx = (f: number) => x + f * w;
//   const fy = (f: number) => y + f * h;
//   return (
//     <G>
//       {/* mounting plate */}
//       <Rect x={x - 4} y={y - 6} width={w + 8} height={h + 28} rx={6} fill="#2f3a4a" />
//       {[x + 1, x + w - 1].map((cx) => (
//         <Circle key={cx} cx={cx} cy={y - 1} r={1.3} fill="#94a3b8" />
//       ))}

//       {/* cast shadow */}
//       <Rect x={x + 2} y={y + 4} width={w} height={h} rx={10} fill="#000" opacity={0.25} />

//       {/* body */}
//       <Rect x={x} y={y} width={w} height={h} rx={10} fill="url(#invBezel)" stroke="#8b9099" strokeWidth={1} />
//       <Rect x={x + 3.5} y={y + 3.5} width={w - 7} height={h - 7} rx={8} fill="url(#invFace)" stroke="#a9aeb6" strokeWidth={0.8} />
//       <Rect x={x + 9} y={y + 5} width={w - 18} height={1.6} rx={0.8} fill="#ffffff" opacity={0.65} />
//       <Rect x={x - 1.5} y={fy(0.38)} width={3} height={11} rx={1.5} fill="#9ca3af" />
//       <Rect x={x + w - 1.5} y={fy(0.38)} width={3} height={11} rx={1.5} fill="#9ca3af" />

//       {/* display panel */}
//       <Rect x={fx(0.44)} y={fy(0.31)} width={w * 0.5} height={h * 0.34} rx={3.5} fill="#45454b" />
//       <Rect x={fx(0.48)} y={fy(0.355)} width={w * 0.27} height={h * 0.25} rx={1.5} fill="#ffffff" />
//       <SvgText x={fx(0.615)} y={fy(0.46)} fontSize={5} fontWeight="bold" fill="#f97316" textAnchor="middle">
//         CastNX
//       </SvgText>
//       <SvgText x={fx(0.615)} y={fy(0.56)} fontSize={6.2} fontWeight="bold" fill="#0f172a" textAnchor="middle">
//         {kw}
//       </SvgText>
//       <Circle cx={fx(0.79)} cy={fy(0.375)} r={1.3} fill="#84cc16" />
//       {[
//         [0.85, 0.4],
//         [0.8, 0.48],
//         [0.9, 0.48],
//         [0.85, 0.57],
//       ].map(([bx, by], i) => (
//         <Circle key={i} cx={fx(bx)} cy={fy(by)} r={2.9} fill="#575760" stroke="#d6a15a" strokeWidth={0.9} />
//       ))}

//       {/* connectors */}
//       <Rect x={fx(0.13)} y={y + h - 1} width={6.5} height={9} rx={1.5} fill="#dc2626" />
//       <Rect x={fx(0.13)} y={y + h + 7} width={6.5} height={2.5} fill="#7f1d1d" />
//       <Rect x={fx(0.33)} y={y + h - 1} width={6.5} height={9} rx={1.5} fill="#1f2937" />
//       <Line x1={fx(0.33) + 1.5} y1={y + h + 3} x2={fx(0.33) + 5} y2={y + h + 3} stroke="#4b5563" strokeWidth={0.8} />
//       <Rect x={fx(0.73)} y={y + h - 1} width={14} height={17} rx={2.5} fill="#111827" />
//       {[3, 7, 11].map((o) => (
//         <Line key={o} x1={fx(0.73) + 1.5} y1={y + h + o + 1} x2={fx(0.73) + 12.5} y2={y + h + o + 1} stroke="#374151" strokeWidth={1.2} />
//       ))}
//     </G>
//   );
// };

// /* ================= THE SCENE ================= */
// const Scene = ({ lit, soc, charging, kw }: { lit: boolean; soc: number; charging: boolean; kw: string }) => {
//   // roof geometry (hip roof, trapezoid)
//   const xRoofL = (y: number) => 50 - (40 * (y - 128)) / 68;
//   const xRoofR = (y: number) => 186 + (40 * (y - 128)) / 68;
//   const slateLines: number[] = [];
//   for (let y = 134; y < 196; y += 6) slateLines.push(y);

//   // solar array (3 rows x 6 columns)
//   const pT = { l: 58, r: 178, y: 138 };
//   const pB = { l: 28, r: 208, y: 188 };
//   const rowY = [pT.y + (pB.y - pT.y) / 3, pT.y + (2 * (pB.y - pT.y)) / 3];
//   const rowX = (y: number) => {
//     const f = (y - pT.y) / (pB.y - pT.y);
//     return { l: pT.l + (pB.l - pT.l) * f, r: pT.r + (pB.r - pT.r) * f };
//   };

//   const level = Math.max(0, Math.min(100, soc));
//   const batH = (62 * level) / 100;
//   const batColor = level > 50 ? '#22c55e' : level > 20 ? '#f59e0b' : '#ef4444';

//   return (
//     <>
//       <Defs>
//         <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
//           <Stop offset="0" stopColor="#9ccaf5" />
//           <Stop offset="0.5" stopColor="#d6ecfb" />
//           <Stop offset="0.8" stopColor="#fdf0c9" />
//         </LinearGradient>
//         <RadialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
//           <Stop offset="0" stopColor="#fde68a" stopOpacity={0.95} />
//           <Stop offset="1" stopColor="#fde68a" stopOpacity={0} />
//         </RadialGradient>
//         <LinearGradient id="lawn" x1="0" y1="0" x2="0" y2="1">
//           <Stop offset="0" stopColor="#7dd87f" />
//           <Stop offset="1" stopColor="#3fa75a" />
//         </LinearGradient>
//         <LinearGradient id="drive" x1="0" y1="0" x2="0" y2="1">
//           <Stop offset="0" stopColor="#c9c5be" />
//           <Stop offset="1" stopColor="#e9e6e0" />
//         </LinearGradient>
//         <LinearGradient id="wall" x1="0" y1="0" x2="1" y2="0">
//           <Stop offset="0" stopColor="#f8f4ea" />
//           <Stop offset="1" stopColor="#e2dac8" />
//         </LinearGradient>
//         <LinearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
//           <Stop offset="0" stopColor="#b8733a" />
//           <Stop offset="1" stopColor="#8a4b1f" />
//         </LinearGradient>
//         <LinearGradient id="slate" x1="0" y1="0" x2="0" y2="1">
//           <Stop offset="0" stopColor="#566277" />
//           <Stop offset="1" stopColor="#2a3342" />
//         </LinearGradient>
//         <LinearGradient id="pv" x1="0" y1="0" x2="1" y2="1">
//           <Stop offset="0" stopColor="#4f86d9" />
//           <Stop offset="1" stopColor="#14295e" />
//         </LinearGradient>
//         <LinearGradient id="glassLit" x1="0" y1="0" x2="0" y2="1">
//           <Stop offset="0" stopColor="#fff6d5" />
//           <Stop offset="1" stopColor="#f7b955" />
//         </LinearGradient>
//         <LinearGradient id="glassOff" x1="0" y1="0" x2="0" y2="1">
//           <Stop offset="0" stopColor="#d4e6f6" />
//           <Stop offset="1" stopColor="#8aaed3" />
//         </LinearGradient>
//         <LinearGradient id="eave" x1="0" y1="0" x2="0" y2="1">
//           <Stop offset="0" stopColor="#000" stopOpacity={0.28} />
//           <Stop offset="1" stopColor="#000" stopOpacity={0} />
//         </LinearGradient>
//         <LinearGradient id="ao" x1="0" y1="0" x2="0" y2="1">
//           <Stop offset="0" stopColor="#0b2e13" stopOpacity={0.35} />
//           <Stop offset="1" stopColor="#0b2e13" stopOpacity={0} />
//         </LinearGradient>
//         <LinearGradient id="invBezel" x1="0" y1="0" x2="1" y2="1">
//           <Stop offset="0" stopColor="#e3e5e8" />
//           <Stop offset="1" stopColor="#a9adb4" />
//         </LinearGradient>
//         <LinearGradient id="invFace" x1="0" y1="0" x2="0" y2="1">
//           <Stop offset="0" stopColor="#d9dce0" />
//           <Stop offset="1" stopColor="#bfc3c9" />
//         </LinearGradient>
//         <LinearGradient id="batt" x1="0" y1="0" x2="1" y2="0">
//           <Stop offset="0" stopColor="#ffffff" />
//           <Stop offset="1" stopColor="#d5dbe4" />
//         </LinearGradient>
//         <LinearGradient id="pole" x1="0" y1="0" x2="1" y2="0">
//           <Stop offset="0" stopColor="#a8a29e" />
//           <Stop offset="1" stopColor="#6b645e" />
//         </LinearGradient>
//         <LinearGradient id="carBody" x1="0" y1="0" x2="0" y2="1">
//           <Stop offset="0" stopColor="#4cc2fb" />
//           <Stop offset="1" stopColor="#0b6aa6" />
//         </LinearGradient>
//         <LinearGradient id="carGlass" x1="0" y1="0" x2="0" y2="1">
//           <Stop offset="0" stopColor="#e6f4ff" />
//           <Stop offset="1" stopColor="#7fa6c8" />
//         </LinearGradient>
//         <RadialGradient id="lampHalo" cx="0.5" cy="0.5" r="0.5">
//           <Stop offset="0" stopColor="#fde047" stopOpacity={0.75} />
//           <Stop offset="1" stopColor="#fde047" stopOpacity={0} />
//         </RadialGradient>
//       </Defs>

//       {/* ---------- sky ---------- */}
//       <Rect x={0} y={0} width={IW} height={IH} fill="url(#sky)" />
//       <Circle cx={64} cy={64} r={64} fill="url(#sun)" />
//       <Circle cx={64} cy={64} r={21} fill="#fbbf24" />
//       <Cloud x={330} y={62} k={1} />
//       <Cloud x={190} y={40} k={0.75} />
//       <Cloud x={398} y={118} k={0.6} />

//       {/* ---------- far hills / trees ---------- */}
//       <Path d="M0,420 Q60,380 130,408 T270,398 T440,412 L440,460 L0,460 Z" fill="#a6dcc0" opacity={0.75} />
//       <Path d="M0,436 Q90,410 180,432 T340,424 T440,436 L440,470 L0,470 Z" fill="#7fcfa0" opacity={0.8} />
//       <Tree x={2} y={320} k={1} />
//       <Tree x={438} y={372} k={0.7} />

//       {/* ---------- ground ---------- */}
//       <Rect x={0} y={440} width={IW} height={120} fill="url(#lawn)" />
//       {[452, 482, 512, 542].map((yy, i) => (
//         <Rect key={yy} x={0} y={yy} width={IW} height={15} fill="#ffffff" opacity={i % 2 ? 0.05 : 0.09} />
//       ))}
//       <Polygon points="60,444 196,444 292,560 -34,560" fill="url(#drive)" />
//       <Line x1={52} y1={470} x2={226} y2={470} stroke="#b9b5ad" strokeWidth={1} />
//       <Line x1={38} y1={500} x2={246} y2={500} stroke="#b9b5ad" strokeWidth={1} />
//       <Line x1={22} y1={532} x2={268} y2={532} stroke="#b9b5ad" strokeWidth={1} />

//       {/* ---------- MAIN HOUSE ---------- */}
//       <Ellipse cx={120} cy={446} rx={118} ry={6} fill="#0b2e13" opacity={0.3} />

//       {/* roof slope */}
//       <Polygon points="10,196 50,128 186,128 226,196" fill="url(#slate)" />
//       {slateLines.map((y) => (
//         <Line key={y} x1={xRoofL(y)} y1={y} x2={xRoofR(y)} y2={y} stroke="#0f172a" strokeWidth={0.8} opacity={0.35} />
//       ))}
//       <Line x1={50} y1={128} x2={186} y2={128} stroke="#94a3b8" strokeWidth={2.5} strokeLinecap="round" />

//       {/* solar array */}
//       <Polygon points={`${pT.l},${pT.y} ${pT.r},${pT.y} ${pB.r},${pB.y} ${pB.l},${pB.y}`} fill="#cfd6e0" />
//       <Polygon points={`${pT.l + 1.5},${pT.y + 1.5} ${pT.r - 1.5},${pT.y + 1.5} ${pB.r - 2.5},${pB.y - 1.5} ${pB.l + 2.5},${pB.y - 1.5}`} fill="url(#pv)" />
//       {[1, 2, 3, 4, 5].map((k) => (
//         <Line key={k} x1={pT.l + ((pT.r - pT.l) * k) / 6} y1={pT.y} x2={pB.l + ((pB.r - pB.l) * k) / 6} y2={pB.y} stroke="#cfe0ff" strokeWidth={0.9} opacity={0.55} />
//       ))}
//       {rowY.map((y) => (
//         <Line key={y} x1={rowX(y).l} y1={y} x2={rowX(y).r} y2={y} stroke="#cfe0ff" strokeWidth={0.9} opacity={0.55} />
//       ))}
//       <Polygon points={`${pT.l + 6},${pT.y + 2} ${pT.l + 40},${pT.y + 2} ${pB.l + 18},${pB.y - 2} ${pB.l + 2},${pB.y - 2}`} fill="#ffffff" opacity={0.16} />

//       {/* fascia + eave shadow */}
//       <Rect x={4} y={194} width={228} height={8} rx={2} fill="#e5e7eb" />
//       <Rect x={4} y={200} width={228} height={2} fill="#9ca3af" />
//       <Rect x={20} y={202} width={196} height={14} fill="url(#eave)" />

//       {/* upper wall */}
//       <Rect x={20} y={202} width={196} height={110} fill="url(#wall)" />
//       <Win x={34} y={222} w={76} h={70} lit={lit} kind="living" />
//       <Win x={126} y={222} w={76} h={70} lit={lit} kind="study" />

//       {/* wood cladding band */}
//       <Rect x={20} y={312} width={196} height={18} fill="url(#wood)" />
//       {[318, 324].map((y) => (
//         <Line key={y} x1={20} y1={y} x2={216} y2={y} stroke="#5b3213" strokeWidth={0.8} opacity={0.6} />
//       ))}
//       <Rect x={20} y={330} width={196} height={3} fill="#000" opacity={0.18} />

//       {/* ground floor wall */}
//       <Rect x={20} y={333} width={196} height={111} fill="url(#wall)" />

//       {/* door */}
//       <Rect x={32} y={348} width={38} height={96} rx={2} fill="#e5e7eb" />
//       <Rect x={35} y={351} width={32} height={93} rx={1.5} fill="#1f2937" />
//       <Rect x={40} y={358} width={9} height={64} rx={1.5} fill="url(#glassLit)" opacity={lit ? 1 : 0.5} />
//       <Rect x={55} y={358} width={9} height={64} rx={1.5} fill="#2b3544" />
//       <Rect x={58.5} y={398} width={2} height={18} rx={1} fill="#cbd5e1" />
//       <Rect x={74} y={366} width={5} height={12} rx={1.5} fill="#334155" />
//       <Circle cx={76.5} cy={372} r={10} fill="url(#lampHalo)" opacity={lit ? 1 : 0} />

//       <Win x={92} y={352} w={110} h={68} lit={lit} kind="kitchen" />

//       {/* plinth, steps */}
//       <Rect x={20} y={436} width={196} height={9} fill="#6b7280" />
//       {[20, 46, 72, 98, 124, 150, 176, 202].map((x) => (
//         <Line key={x} x1={x} y1={436} x2={x} y2={445} stroke="#4b5563" strokeWidth={0.8} />
//       ))}
//       <Rect x={28} y={445} width={46} height={4} fill="#d6d3d1" />
//       <Rect x={24} y={449} width={54} height={4} fill="#bdb9b2" />
//       <Rect x={20} y={444} width={196} height={9} fill="url(#ao)" />

//       {/* ---------- UTILITY ANNEX ---------- */}
//       <Rect x={212} y={322} width={116} height={10} rx={2} fill="#d1d5db" />
//       <Rect x={212} y={330} width={116} height={2} fill="#6b7280" />
//       <Rect x={216} y={332} width={106} height={112} fill="#46556a" />
//       {[340, 350, 360, 370, 380, 390, 400, 410, 420, 430].map((y) => (
//         <Line key={y} x1={216} y1={y} x2={322} y2={y} stroke="#2f3a4a" strokeWidth={0.8} opacity={0.55} />
//       ))}
//       <Rect x={216} y={332} width={106} height={12} fill="url(#eave)" />
//       <Rect x={216} y={436} width={106} height={8} fill="#2f3a4a" />

//       {/* ---------- YOUR INVERTER ---------- */}
//       <InverterArt x={INV.x} y={INV.y} w={INV.w} h={INV.h} kw={kw} />

//       {/* ---------- BATTERY ---------- */}
//       <Ellipse cx={355} cy={446} rx={28} ry={4} fill="#0b2e13" opacity={0.3} />
//       <Rect x={336} y={352} width={38} height={92} rx={9} fill="url(#batt)" stroke="#9aa3b2" strokeWidth={1.2} />
//       <Rect x={343} y={364} width={24} height={68} rx={5} fill="#dbe2ea" />
//       <Rect x={344.5} y={430 - batH} width={21} height={batH} rx={3.5} fill={batColor} />
//       {charging && <Polygon points="355,376 346,398 352,398 350,418 363,392 357,392" fill="#ffffff" stroke="rgba(15,23,42,0.28)" strokeWidth={0.8} />}
//       <Rect x={346} y={438} width={18} height={2.5} rx={1.2} fill={batColor} />

//       {/* ---------- GRID POLE + TRANSFORMER ---------- */}
//       <Rect x={407} y={300} width={9} height={150} rx={2} fill="url(#pole)" />
//       <Rect x={392} y={306} width={38} height={5} rx={2} fill="#57534e" />
//       {[395, 411, 427].map((cx) => (
//         <Rect key={cx} x={cx - 1.5} y={300} width={3} height={6} rx={1} fill="#e5e7eb" />
//       ))}
//       <Rect x={399} y={318} width={26} height={38} rx={5} fill="#a8b2c0" stroke="#6b7686" strokeWidth={1.2} />
//       <Rect x={399} y={318} width={26} height={7} rx={3} fill="#8b95a5" />
//       {[330, 338, 346].map((y) => (
//         <Line key={y} x1={402} y1={y} x2={422} y2={y} stroke="#7c8696" strokeWidth={1} />
//       ))}
//       <Path d="M395,303 Q360,322 326,328" stroke="#1f2937" strokeWidth={1.2} fill="none" />
//       <Path d="M427,303 Q440,300 452,292" stroke="#1f2937" strokeWidth={1.2} fill="none" />

//       {/* ---------- foreground: bushes, flowers ---------- */}
//       <Bush x={14} y={440} r={14} />
//       <Bush x={92} y={446} r={9} />
//       <Bush x={210} y={446} r={11} />
//       <Bush x={388} y={446} r={13} />
//       {[
//         [88, 450, '#f472b6'],
//         [97, 452, '#fde047'],
//         [104, 449, '#f472b6'],
//         [166, 451, '#fde047'],
//         [176, 449, '#fb7185'],
//         [184, 452, '#f472b6'],
//       ].map(([fx, fy, col], i) => (
//         <Circle key={i} cx={fx as number} cy={fy as number} r={2.2} fill={col as string} />
//       ))}

//       {/* ---------- EV on the driveway ---------- */}
//       <Ellipse cx={122} cy={554} rx={96} ry={6} fill="#000" opacity={0.22} />
//       <Path
//         d="M40,538 L40,516 Q40,506 52,504 L80,500 L104,482 Q110,478 118,478 L152,478 Q162,478 168,484 L184,502 L196,506 Q204,510 204,520 L204,538 Z"
//         fill="url(#carBody)"
//       />
//       <Polygon points="94,500 112,484 150,484 170,500" fill="url(#carGlass)" />
//       <Line x1={132} y1={484} x2={132} y2={500} stroke="#0b6aa6" strokeWidth={2} />
//       <Rect x={44} y={512} width={5} height={7} rx={1.5} fill="#ef4444" />
//       <Rect x={196} y={513} width={8} height={5} rx={2} fill="#fef9c3" />
//       <Path d="M52,508 Q120,502 192,512" stroke="#ffffff" strokeWidth={1.2} opacity={0.35} fill="none" />
//       <Circle cx={76} cy={538} r={16} fill="#0f172a" />
//       <Circle cx={172} cy={538} r={16} fill="#0f172a" />
//       {[76, 172].map((cx) => (
//         <G key={cx}>
//           <Circle cx={cx} cy={540} r={13} fill="#111827" />
//           <Circle cx={cx} cy={540} r={8} fill="#cbd5e1" />
//           <Circle cx={cx} cy={540} r={3} fill="#64748b" />
//         </G>
//       ))}

//       {/* wall charger post + cable */}
//       <Rect x={216} y={500} width={11} height={46} rx={3} fill="#e5e7eb" stroke="#94a3b8" />
//       <Circle cx={221.5} cy={508} r={2.4} fill="#22c55e" />
//       <Path d="M221,518 Q214,534 202,526" stroke="#1f2937" strokeWidth={2} fill="none" />
//     </>
//   );
// };

// /* ================= HERO ================= */
// const HouseHero = ({ d, width }: { d: InverterData; width: number }) => {
//   const s = width / IW;
//   const height = IH * s;

//   const charging = d.batteryKw > 0.05;
//   const discharging = d.batteryKw < -0.05;
//   const exporting = d.gridKw > 0.05;
//   const importing = d.gridKw < -0.05;

//   const solarOn = d.solarKw > 0.05;
//   const homeOn = d.loadKw > 0.05;
//   const batOn = charging || discharging;
//   const gridOn = exporting || importing;

//   const greenPct =
//     d.loadKw > 0 ? Math.round(Math.max(0, Math.min(1, 1 - Math.max(0, -d.gridKw) / d.loadKw)) * 100) : 100;

//   // shared pulse for window lamps
//   const pulse = useRef(new Animated.Value(0)).current;
//   useEffect(() => {
//     if (!homeOn) return;
//     const loop = Animated.loop(
//       Animated.sequence([
//         Animated.timing(pulse, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
//         Animated.timing(pulse, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
//       ])
//     );
//     loop.start();
//     return () => loop.stop();
//   }, [homeOn, pulse]);

//   const flows = [
//     { key: 'solar', pts: PATHS.solarInv, color: C.amber, on: solarOn, rev: false, count: 4 },
//     { key: 'home', pts: PATHS.invHome, color: '#f97316', on: homeOn, rev: false, count: 2 },
//     { key: 'bat', pts: PATHS.invBattery, color: '#2e9d57', on: batOn, rev: discharging, count: 3 },
//     { key: 'grid', pts: PATHS.invGrid, color: C.cyan, on: gridOn, rev: importing, count: 3 },
//   ];

//   const clampX = (x: number) => Math.max(6, Math.min(width - CHIP_W - 6, x));

//   return (
//     <View style={[styles.hero, { width, height }]}>
//       <Svg width={width} height={height} viewBox={`0 0 ${IW} ${IH}`} style={StyleSheet.absoluteFill}>
//         <Scene lit={homeOn} soc={d.batterySoc} charging={charging} kw={fmtKw(d.solarKw)} />
//         {flows.map((f) => (
//           <React.Fragment key={f.key}>
//             <Path d={toD(f.pts)} stroke={f.on ? f.color : '#94a3b8'} strokeOpacity={f.on ? 0.28 : 0.25} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
//             <Path d={toD(f.pts)} stroke={f.on ? f.color : '#cbd5e1'} strokeOpacity={f.on ? 1 : 0.6} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
//           </React.Fragment>
//         ))}
//       </Svg>

//       {homeOn && (
//         <>
//           <LampGlow x={89 * s} y={246 * s} pulse={pulse} />
//           <LampGlow x={185 * s} y={254 * s} pulse={pulse} />
//           <LampGlow x={134 * s} y={375 * s} pulse={pulse} />
//           <LampGlow x={166 * s} y={375 * s} pulse={pulse} />
//         </>
//       )}

//       {flows.map((f) => (
//         <PolyDots key={f.key} pts={f.pts} s={s} color={f.color} active={f.on} reverse={f.rev} count={f.count} />
//       ))}

//       {/* markers */}
//       <Marker x={118 * s} y={162 * s} icon="solar-power" color={C.amber} />
//       <Marker x={150 * s} y={392 * s} icon="home" color="#f97316" />
//       <Marker x={412 * s} y={337 * s} icon="electrical-services" color={C.cyan} />

//       {/* small values */}
//       <Chip x={clampX(118 * s - CHIP_W / 2)} y={162 * s - 52} label="Solar" value={fmtKw(d.solarKw)} color={C.amber} />
//       <Chip x={clampX(146 * s - CHIP_W / 2)} y={392 * s + 18} label="Home load" value={fmtKw(d.loadKw)} color="#f97316" />
//       <Chip
//         x={clampX(355 * s - CHIP_W / 2)}
//         y={454 * s + 12}
//         label={charging ? 'Battery · charging' : discharging ? 'Battery · discharging' : 'Battery'}
//         value={`${Math.round(d.batterySoc)}% · ${fmtKw(d.batteryKw)}`}
//         color="#22c55e"
//       />
//       <Chip
//         x={clampX(412 * s - CHIP_W / 2)}
//         y={337 * s - 64}
//         label={exporting ? 'Grid export' : importing ? 'Grid import' : 'Grid'}
//         value={fmtKw(d.gridKw)}
//         color={C.cyan}
//       />

//       {/* top badges */}
//       <View style={styles.liveBadge}>
//         <View style={[styles.liveDot, { backgroundColor: d.online ? '#22c55e' : C.red }]} />
//         <Text style={styles.badgeText}>{d.online ? 'Live' : 'Offline'}</Text>
//       </View>
//       <View style={styles.greenBadge}>
//         <MaterialIcons name="eco" size={13} color={C.green} />
//         <Text style={styles.badgeText}>{greenPct}% self-powered</Text>
//       </View>
//     </View>
//   );
// };

// /* ================= ENERGY CARDS (compact) ================= */
// const EnergyCard = ({
//   icon,
//   tint,
//   title,
//   value,
//   unit,
// }: {
//   icon: React.ComponentProps<typeof MaterialIcons>['name'];
//   tint: string;
//   title: string;
//   value: string;
//   unit: string;
// }) => (
//   <View style={styles.energyCard}>
//     <View style={[styles.energyIcon, { backgroundColor: tint + '1f' }]}>
//       <MaterialIcons name={icon} size={20} color={tint} />
//     </View>
//     <View style={{ flex: 1 }}>
//       <Text style={styles.energyTitle}>{title}</Text>
//       <Text style={styles.energyValue} numberOfLines={1} adjustsFontSizeToFit>
//         {value} <Text style={styles.energyUnit}>{unit}</Text>
//       </Text>
//     </View>
//   </View>
// );

// /* ================= TODAY CHART ================= */
// const TodayChart = ({ curve, width }: { curve: CurvePoint[]; width: number }) => {
//   const H = 180;
//   const pad = { l: 30, r: 12, t: 22, b: 24 };
//   const innerW = width - pad.l - pad.r;
//   const innerH = H - pad.t - pad.b;
//   const h0 = 6;
//   const h1 = 19;

//   const { pts, yMax, peak } = useMemo(() => {
//     const max = Math.max(1, ...curve.map((c) => c.kw));
//     const ym = Math.ceil(max + 0.4);
//     const mapped = curve.map((c) => ({
//       x: pad.l + ((c.h - h0) / (h1 - h0)) * innerW,
//       y: pad.t + innerH - (c.kw / ym) * innerH,
//     }));
//     const pk = curve.reduce((a, b) => (b.kw > a.kw ? b : a), curve[0] ?? { h: 0, kw: 0 });
//     return { pts: mapped, yMax: ym, peak: pk };
//   }, [curve, innerW, innerH]);

//   const baseY = pad.t + innerH;
//   const line = smoothPath(pts);
//   const last = pts[pts.length - 1];
//   const area = pts.length > 1 ? `${line} L${last.x},${baseY} L${pts[0].x},${baseY} Z` : '';
//   const yTicks = [0, 0.5, 1].map((f) => ({ v: yMax * f, y: pad.t + innerH - f * innerH }));

//   return (
//     <View style={styles.chartCard}>
//       <View style={styles.chartHead}>
//         <View>
//           <Text style={styles.chartTitle}>Today's energy</Text>
//           <Text style={styles.chartSub}>Solar generation (kW)</Text>
//         </View>
//         <View style={styles.peakChip}>
//           <MaterialIcons name="trending-up" size={14} color={C.green} />
//           <Text style={styles.peakText}>
//             Peak {peak.kw.toFixed(1)} kW at {fmtHour(peak.h)}
//           </Text>
//         </View>
//       </View>

//       <Svg width={width} height={H}>
//         <Defs>
//           <LinearGradient id="area" x1="0" y1="0" x2="0" y2="1">
//             <Stop offset="0" stopColor={C.orange} stopOpacity={0.35} />
//             <Stop offset="1" stopColor={C.orange} stopOpacity={0.02} />
//           </LinearGradient>
//         </Defs>

//         {yTicks.map((t, i) => (
//           <React.Fragment key={i}>
//             <Line x1={pad.l} y1={t.y} x2={width - pad.r} y2={t.y} stroke="#e2e8f0" strokeWidth={1} strokeDasharray={i === 0 ? undefined : '3,4'} />
//             <SvgText x={pad.l - 6} y={t.y + 3.5} fontSize={10} fill={C.mute} textAnchor="end">
//               {t.v.toFixed(t.v % 1 === 0 ? 0 : 1)}
//             </SvgText>
//           </React.Fragment>
//         ))}

//         {[6, 9, 12, 15, 18].map((h) => (
//           <SvgText key={h} x={pad.l + ((h - h0) / (h1 - h0)) * innerW} y={H - 7} fontSize={10} fill={C.mute} textAnchor="middle">
//             {fmtHour(h)}
//           </SvgText>
//         ))}

//         {area !== '' && <Path d={area} fill="url(#area)" />}
//         {line !== '' && <Path d={line} fill="none" stroke={C.orange} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />}

//         {last && (
//           <>
//             <Line x1={last.x} y1={pad.t} x2={last.x} y2={baseY} stroke={C.orange} strokeWidth={1} strokeDasharray="3,3" opacity={0.6} />
//             <Circle cx={last.x} cy={last.y} r={9} fill={C.orange} opacity={0.18} />
//             <Circle cx={last.x} cy={last.y} r={4.5} fill="#fff" stroke={C.orange} strokeWidth={2.5} />
//             <SvgText x={last.x} y={Math.max(12, last.y - 14)} fontSize={11} fontWeight="bold" fill={C.text} textAnchor="middle">
//               {`${curve[curve.length - 1].kw.toFixed(1)} kW`}
//             </SvgText>
//           </>
//         )}
//       </Svg>
//     </View>
//   );
// };

// /* ================= SCREEN ================= */
// export default function HybridInverterDashboardV4() {
//   const insets = useSafeAreaInsets();
//   const router = useRouter();
//   const { imei, setImei } = useImei();
//   const { width } = useWindowDimensions();
//   const data = useInverterData();

//   const cardW = width - 32;
//   const chartW = cardW - 24;

//   const handleLogout = async () => {
//     await setImei(null);
//     router.replace('/(Auth)/login');
//   };

//   const updated = new Date(data.timestamp).toLocaleString('en-IN', {
//     day: '2-digit',
//     month: 'short',
//     hour: '2-digit',
//     minute: '2-digit',
//     hour12: true,
//   });

//   return (
//     <View style={styles.root}>
//       <StatusBar backgroundColor="#ffffff" barStyle="dark-content" />

//       <View style={[styles.header, { paddingTop: 15 + insets.top }]}>
//         <View style={styles.headerLeft}>
//           <MaterialIcons name="dashboard" size={26} color="#f89007" />
//           <View style={{ marginLeft: 8 }}>
//             <Text style={styles.headerTitle}>Dashboard</Text>
//             <Text style={styles.headerSub}>{imei ? `IMEI ${imei}` : 'Hybrid inverter'}</Text>
//           </View>
//         </View>
//         <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
//           <MaterialIcons name="logout" size={20} color="#ffffff" />
//         </TouchableOpacity>
//       </View>

//       <ScrollView contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 24 }]} showsVerticalScrollIndicator={false}>
//         <HouseHero d={data} width={cardW} />
//         <Text style={styles.updated}>Last update {updated}</Text>

//         <View style={styles.energyRow}>
//           <EnergyCard icon="wb-sunny" tint={C.orange} title="Today energy" value={data.todayKwh.toFixed(1)} unit="kWh" />
//           <EnergyCard icon="bolt" tint={C.blue} title="Total energy" value={data.totalKwh.toLocaleString('en-IN')} unit="kWh" />
//         </View>

//         <StatisticsChart history={history} chartOnly />
//       </ScrollView>
//     </View>
//   );
// }

// /* ================= STYLES ================= */
// const shadow = {
//   shadowColor: '#0f172a',
//   shadowOpacity: 0.07,
//   shadowRadius: 12,
//   shadowOffset: { width: 0, height: 4 },
//   elevation: 3,
// } as const;

// const styles = StyleSheet.create({
//   root: { flex: 1, backgroundColor: C.bg },
//   header: {
//     backgroundColor: '#ffffff',
//     paddingBottom: 16,
//     paddingHorizontal: 16,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     borderBottomLeftRadius: 22,
//     borderBottomRightRadius: 22,
//     elevation: 6,
//     shadowColor: '#0f172a',
//     shadowOpacity: 0.08,
//     shadowRadius: 10,
//     shadowOffset: { width: 0, height: 4 },
//   },
//   headerLeft: { flexDirection: 'row', alignItems: 'center' },
//   headerTitle: { fontSize: 20, fontWeight: '900', color: C.text },
//   headerSub: { fontSize: 11, color: C.sub, marginTop: 1 },
//   logoutBtn: { backgroundColor: C.red, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
//   container: { padding: 16 },

//   /* hero */
//   hero: { borderRadius: 24, overflow: 'hidden', backgroundColor: '#d6ecfb', borderWidth: 1, borderColor: C.border, ...shadow },
//   dot: {
//     position: 'absolute',
//     left: 0,
//     top: 0,
//     width: 8,
//     height: 8,
//     borderRadius: 4,
//     shadowOpacity: 1,
//     shadowRadius: 5,
//     shadowOffset: { width: 0, height: 0 },
//     elevation: 4,
//   },
//   lampGlow: {
//     position: 'absolute',
//     backgroundColor: 'rgba(253,224,71,0.5)',
//   },
//   marker: {
//     position: 'absolute',
//     width: 26,
//     height: 26,
//     borderRadius: 13,
//     backgroundColor: 'rgba(255,255,255,0.96)',
//     borderWidth: 1.5,
//     alignItems: 'center',
//     justifyContent: 'center',
//     shadowOpacity: 0.7,
//     shadowRadius: 6,
//     shadowOffset: { width: 0, height: 0 },
//     elevation: 4,
//   },
//   chip: {
//     position: 'absolute',
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'rgba(255,255,255,0.95)',
//     borderRadius: 9,
//     paddingVertical: 3,
//     paddingHorizontal: 6,
//     shadowColor: '#0f172a',
//     shadowOpacity: 0.15,
//     shadowRadius: 5,
//     shadowOffset: { width: 0, height: 2 },
//     elevation: 3,
//   },
//   chipBar: { width: 3, height: 20, borderRadius: 2, marginRight: 6 },
//   chipLabel: { fontSize: 8.5, color: C.sub, fontWeight: '600' },
//   chipValue: { fontSize: 11, color: C.text, fontWeight: '900', marginTop: -1 },
//   liveBadge: {
//     position: 'absolute',
//     top: 12,
//     left: 12,
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'rgba(255,255,255,0.92)',
//     borderRadius: 10,
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//   },
//   liveDot: { width: 7, height: 7, borderRadius: 4, marginRight: 5 },
//   greenBadge: {
//     position: 'absolute',
//     top: 12,
//     right: 12,
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'rgba(255,255,255,0.92)',
//     borderRadius: 10,
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//   },
//   badgeText: { fontSize: 11, fontWeight: '800', color: C.text, marginLeft: 3 },
//   updated: { fontSize: 11, color: C.mute, textAlign: 'center', marginTop: 8, marginBottom: 12 },

//   /* energy */
//   energyRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
//   energyCard: {
//     width: '48.5%',
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: C.card,
//     borderRadius: 16,
//     padding: 12,
//     borderWidth: 1,
//     borderColor: C.border,
//     ...shadow,
//   },
//   energyIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
//   energyTitle: { fontSize: 11, color: C.sub, fontWeight: '600' },
//   energyValue: { fontSize: 19, fontWeight: '900', color: C.text, marginTop: 1 },
//   energyUnit: { fontSize: 11, fontWeight: '700', color: C.sub },

//   /* chart */
//   chartCard: { backgroundColor: C.card, borderRadius: 20, padding: 12, borderWidth: 1, borderColor: C.border, ...shadow },
//   chartHead: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', paddingHorizontal: 4, paddingTop: 4 },
//   chartTitle: { fontSize: 15, fontWeight: '900', color: C.text },
//   chartSub: { fontSize: 11, color: C.sub, marginTop: 2 },
//   peakChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#dcfce7', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
//   peakText: { fontSize: 11, fontWeight: '700', color: '#166534', marginLeft: 3 },
// });

import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
  TSpan,
} from "react-native-svg";
import {
  CurvePoint,
  InverterData,
  useInverterData,
} from "../../hooks/Useinverterdata";
import { useImei } from "../context/ImeiContext";
import api from "../services/api";
import { getLastPumpHistory } from "../services/deviceApi";
import StatisticsChart from "./StatisticsChart";

/* ================= THEME ================= */
const C = {
  bg: "#f8fafc",
  card: "#ffffff",
  border: "#e5e7eb",
  text: "#0f172a",
  sub: "#64748b",
  mute: "#94a3b8",
  blue: "#2563eb",
  cyan: "#0ea5e9",
  green: "#16a34a",
  amber: "#f59e0b",
  orange: "#f89007",
  red: "#dc2626",
};

/* ================= SCENE GEOMETRY (viewBox 440 x 560) ================= */
const IW = 440;
const IH = 560;
type Pt = [number, number];

// inverter placement on the utility wall
const INV = { x: 219, y: 348, w: 100, h: 76 };

const PATHS: Record<"solarInv" | "invGrid", Pt[]> = {
  solarInv: [
    [186, 162],
    [268, 162],
    [268, 314],
    [215, 314],
    [215, 446],
    [261, 446],
    [261, 431],
  ],
  invGrid: [
    [293, 441],
    [293, 452],
    [355, 452],
    [355, 336],
    [399, 336],
  ],
};

/* ================= HELPERS ================= */
const fmtKw = (v: number) => `${Math.abs(v).toFixed(1)} W`;
const fmtHour = (h: number) => {
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}${h < 12 || h === 24 ? "a" : "p"}`;
};
const toD = (pts: Pt[]) =>
  pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");

const smoothPath = (pts: { x: number; y: number }[]) => {
  if (pts.length < 2) return "";
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d += ` C${p1.x + (p2.x - p0.x) / 6},${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6},${p2.y - (p3.y - p1.y) / 6} ${p2.x},${p2.y}`;
  }
  return d;
};
/* ================= ANIMATED DOTS ALONG A POLYLINE ================= */
const PolyDots = ({
  pts,
  s,
  color,
  active,
  reverse,
  count = 3,
}: {
  pts: Pt[];
  s: number;
  color: string;
  active: boolean;
  reverse?: boolean;
  count?: number;
}) => {
  const t = useRef(new Animated.Value(0)).current;

  const { input, outX, outY } = useMemo(() => {
    const p = reverse ? [...pts].reverse() : pts;
    const cum = [0];
    for (let i = 1; i < p.length; i++) {
      cum.push(
        cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]),
      );
    }
    const total = cum[cum.length - 1] || 1;
    return {
      input: cum.map((c) => c / total),
      outX: p.map((q) => q[0] * s - 4),
      outY: p.map((q) => q[1] * s - 4),
    };
  }, [pts, s, reverse]);

  useEffect(() => {
    if (!active) return;
    t.setValue(0);
    const loop = Animated.loop(
      Animated.timing(t, {
        toValue: 1,
        duration: 2400,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [active, t]);

  if (!active) return null;

  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const p = Animated.modulo(Animated.add(t, i / count), 1);
        return (
          <Animated.View
            key={i}
            pointerEvents="none"
            style={[
              styles.dot,
              {
                backgroundColor: color,
                shadowColor: color,
                opacity: p.interpolate({
                  inputRange: [0, 0.06, 0.94, 1],
                  outputRange: [0, 1, 1, 0],
                }),
                transform: [
                  {
                    translateX: p.interpolate({
                      inputRange: input,
                      outputRange: outX,
                    }),
                  },
                  {
                    translateY: p.interpolate({
                      inputRange: input,
                      outputRange: outY,
                    }),
                  },
                ],
              },
            ]}
          />
        );
      })}
    </>
  );
};
/* ================= MARKER + CHIP ================= */
const CHIP_W = 92;

const Marker = ({
  x,
  y,
  icon,
  color,
}: {
  x: number;
  y: number;
  icon: React.ComponentProps<typeof MaterialIcons>["name"];
  color: string;
}) => (
  <View
    pointerEvents="none"
    style={[
      styles.marker,
      { left: x - 13, top: y - 13, borderColor: color, shadowColor: color },
    ]}
  >
    <MaterialIcons name={icon} size={15} color={color} />
  </View>
);

const Chip = ({
  x,
  y,
  label,
  value,
  color,
}: {
  x: number;
  y: number;
  label: string;
  value: string;
  color: string;
}) => (
  <View
    pointerEvents="none"
    style={[styles.chip, { left: x, top: y, width: CHIP_W }]}
  >
    <View style={[styles.chipBar, { backgroundColor: color }]} />
    <View>
      <Text style={styles.chipLabel}>{label}</Text>
      <Text style={styles.chipValue}>{value}</Text>
    </View>
  </View>
);

/* ================= LAMP GLOW (shared pulse) ================= */
const LampGlow = ({
  x,
  y,
  pulse,
  size = 40,
}: {
  x: number;
  y: number;
  pulse: Animated.Value;
  size?: number;
}) => (
  <Animated.View
    pointerEvents="none"
    style={[
      styles.lampGlow,
      {
        width: size,
        height: size,
        borderRadius: size / 2,
        left: x - size / 2,
        top: y - size / 2,
        opacity: pulse.interpolate({
          inputRange: [0, 1],
          outputRange: [0.3, 0.75],
        }),
        transform: [
          {
            scale: pulse.interpolate({
              inputRange: [0, 1],
              outputRange: [0.85, 1.2],
            }),
          },
        ],
      },
    ]}
  />
);

/* ================= SCENE PARTS ================= */
type WinKind = "living" | "study" | "kitchen";

const Win = ({
  x,
  y,
  w,
  h,
  lit,
  kind,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  lit: boolean;
  kind: WinKind;
}) => (
  <G>
    {/* frame + glass */}
    <Rect
      x={x - 3}
      y={y - 3}
      width={w + 6}
      height={h + 6}
      rx={3}
      fill="#2b3544"
    />
    <Rect
      x={x}
      y={y}
      width={w}
      height={h}
      fill={lit ? "url(#glassLit)" : "url(#glassOff)"}
    />

    {/* interiors */}
    {kind === "living" && (
      <>
        <Rect
          x={x + 8}
          y={y + h - 34}
          width={w * 0.55}
          height={14}
          rx={6}
          fill="#7b8aa0"
        />
        <Rect
          x={x + 8}
          y={y + h - 24}
          width={w * 0.55}
          height={16}
          rx={6}
          fill="#64748b"
        />
        <Rect
          x={x + w * 0.66}
          y={y + h - 48}
          width={14}
          height={18}
          rx={1.5}
          fill="#ffffff"
        />
        <Rect
          x={x + w * 0.66 + 2}
          y={y + h - 46}
          width={10}
          height={14}
          fill="#38bdf8"
          opacity={0.6}
        />
        <Line
          x1={x + w * 0.72}
          y1={y}
          x2={x + w * 0.72}
          y2={y + 14}
          stroke="#475569"
          strokeWidth={1}
        />
        <Path
          d={`M${x + w * 0.72 - 7},${y + 22} Q${x + w * 0.72},${y + 8} ${x + w * 0.72 + 7},${y + 22} Z`}
          fill="#334155"
        />
        <Circle
          cx={x + w * 0.72}
          cy={y + 24}
          r={3.5}
          fill={lit ? "#fde047" : "#cbd5e1"}
        />
      </>
    )}
    {kind === "study" && (
      <>
        <Rect
          x={x + 6}
          y={y + 8}
          width={w * 0.26}
          height={h - 14}
          fill="#8a4b1f"
          opacity={0.85}
        />
        {[0.28, 0.5, 0.72].map((f) => (
          <Rect
            key={f}
            x={x + 6}
            y={y + 8 + (h - 14) * f}
            width={w * 0.26}
            height={1.5}
            fill="#5b3213"
          />
        ))}
        <Rect
          x={x + w * 0.38}
          y={y + h - 22}
          width={w * 0.52}
          height={5}
          rx={1.5}
          fill="#7c4a2a"
        />
        <Rect
          x={x + w * 0.42}
          y={y + h - 38}
          width={16}
          height={11}
          rx={1.5}
          fill="#1f2937"
        />
        <Rect
          x={x + w * 0.42 + 1.5}
          y={y + h - 36.5}
          width={13}
          height={8}
          fill="#38bdf8"
          opacity={0.7}
        />
        <Line
          x1={x + w * 0.8}
          y1={y + h - 22}
          x2={x + w * 0.8}
          y2={y + h - 36}
          stroke="#334155"
          strokeWidth={1.5}
        />
        <Circle
          cx={x + w * 0.8}
          cy={y + h - 38}
          r={4}
          fill={lit ? "#fde047" : "#cbd5e1"}
        />
      </>
    )}
    {kind === "kitchen" && (
      <>
        <Rect
          x={x + 4}
          y={y + 6}
          width={w * 0.34}
          height={16}
          rx={1.5}
          fill="#e7e5e4"
        />
        <Rect
          x={x + w - 32}
          y={y + 8}
          width={26}
          height={h - 8}
          rx={2}
          fill="#cbd5e1"
        />
        <Line
          x1={x + w - 32}
          y1={y + 30}
          x2={x + w - 6}
          y2={y + 30}
          stroke="#94a3b8"
        />
        <Rect
          x={x + w * 0.3}
          y={y + h - 20}
          width={w * 0.38}
          height={14}
          rx={2}
          fill="#f5f5f4"
        />
        <Rect
          x={x + w * 0.3}
          y={y + h - 22}
          width={w * 0.38}
          height={3}
          fill="#a8a29e"
        />
        {[0.38, 0.62].map((f) => (
          <G key={f}>
            <Line
              x1={x + w * f}
              y1={y}
              x2={x + w * f}
              y2={y + 14}
              stroke="#475569"
              strokeWidth={1}
            />
            <Path
              d={`M${x + w * f - 6},${y + 22} Q${x + w * f},${y + 8} ${x + w * f + 6},${y + 22} Z`}
              fill="#334155"
            />
            <Circle
              cx={x + w * f}
              cy={y + 23}
              r={3}
              fill={lit ? "#fde047" : "#cbd5e1"}
            />
          </G>
        ))}
      </>
    )}

    {/* curtains, mullion, reflections */}
    <Rect x={x} y={y} width={w * 0.1} height={h} fill="#ffffff" opacity={0.4} />
    <Rect
      x={x + w * 0.9}
      y={y}
      width={w * 0.1}
      height={h}
      fill="#ffffff"
      opacity={0.4}
    />
    <Rect x={x + w / 2 - 1.5} y={y} width={3} height={h} fill="#2b3544" />
    <Rect x={x} y={y + h * 0.3} width={w} height={2} fill="#2b3544" />
    <Polygon
      points={`${x + w * 0.55},${y} ${x + w * 0.74},${y} ${x + w * 0.34},${y + h} ${x + w * 0.15},${y + h}`}
      fill="#ffffff"
      opacity={0.17}
    />
    <Polygon
      points={`${x + w * 0.8},${y} ${x + w * 0.86},${y} ${x + w * 0.46},${y + h} ${x + w * 0.4},${y + h}`}
      fill="#ffffff"
      opacity={0.1}
    />

    {/* sill */}
    <Rect
      x={x - 6}
      y={y + h + 3}
      width={w + 12}
      height={4}
      rx={1.5}
      fill="#e5e7eb"
    />
    <Rect
      x={x - 6}
      y={y + h + 7}
      width={w + 12}
      height={2.5}
      fill="#000"
      opacity={0.12}
    />
  </G>
);

const Tree = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => (
  <G>
    <Rect x={x - 5 * k} y={y} width={10 * k} height={125 * k} fill="#7c4a2a" />
    <Circle cx={x} cy={y - 10 * k} r={44 * k} fill="#166534" />
    <Circle cx={x - 28 * k} cy={y + 8 * k} r={32 * k} fill="#15803d" />
    <Circle cx={x + 28 * k} cy={y + 6 * k} r={34 * k} fill="#15803d" />
    <Circle
      cx={x - 10 * k}
      cy={y - 26 * k}
      r={26 * k}
      fill="#22c55e"
      opacity={0.75}
    />
    <Circle
      cx={x + 12 * k}
      cy={y - 18 * k}
      r={18 * k}
      fill="#4ade80"
      opacity={0.5}
    />
  </G>
);

const Bush = ({ x, y, r = 12 }: { x: number; y: number; r?: number }) => (
  <G>
    <Circle cx={x} cy={y} r={r} fill="#15803d" />
    <Circle cx={x - r * 0.7} cy={y + r * 0.3} r={r * 0.75} fill="#16a34a" />
    <Circle cx={x + r * 0.7} cy={y + r * 0.3} r={r * 0.75} fill="#16a34a" />
    <Circle
      cx={x - r * 0.25}
      cy={y - r * 0.35}
      r={r * 0.5}
      fill="#4ade80"
      opacity={0.7}
    />
  </G>
);

const Cloud = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => (
  <G>
    <Ellipse
      cx={x}
      cy={y + 5 * k}
      rx={46 * k}
      ry={9 * k}
      fill="#cbd5e1"
      opacity={0.35}
    />
    <Ellipse
      cx={x}
      cy={y}
      rx={42 * k}
      ry={11 * k}
      fill="#ffffff"
      opacity={0.95}
    />
    <Ellipse
      cx={x + 22 * k}
      cy={y - 8 * k}
      rx={24 * k}
      ry={11 * k}
      fill="#ffffff"
      opacity={0.95}
    />
    <Ellipse
      cx={x - 16 * k}
      cy={y - 7 * k}
      rx={20 * k}
      ry={9 * k}
      fill="#ffffff"
      opacity={0.95}
    />
  </G>
);

/** The user's inverter: grey wall-mount box, LCD (CoolNX) + 4 buttons + LED, 3 connectors on the bottom */
const InverterArt = ({
  x,
  y,
  w,
  h,
  kw,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  kw: string;
}) => {
  const fx = (f: number) => x + f * w;
  const fy = (f: number) => y + f * h;
  return (
    <G>
      {/* cast shadow */}
      <Rect
        x={x + 2}
        y={y + 4}
        width={w}
        height={h}
        rx={9}
        fill="#000"
        opacity={0.22}
      />

      {/* bottom connectors (reference: red cap, small black MC4, stepped black AC gland) */}
      {/* Red DC cap (left) */}
      <Rect
        x={fx(0.21)}
        y={y + h - 2}
        width={6}
        height={7}
        rx={1.8}
        fill="#dc2626"
      />
      <Rect
        x={fx(0.215)}
        y={y + h + 3.5}
        width={5}
        height={2}
        rx={1}
        fill="#991b1b"
      />

      {/* Small black MC4 connector (center-left, yellow wire at x=261, y=431) */}
      <Rect
        x={fx(0.39)}
        y={y + h - 2}
        width={6}
        height={4}
        fill="#1f2937"
      />
      <Rect
        x={fx(0.385)}
        y={y + h + 1.5}
        width={7}
        height={3}
        rx={0.8}
        fill="#374151"
      />
      <Rect
        x={fx(0.395)}
        y={y + h + 4.5}
        width={5}
        height={2.5}
        rx={0.8}
        fill="#111827"
      />

      {/* Stepped black AC waterproof gland (right, blue wire at x=293, y=441) */}
      <Rect
        x={fx(0.67)}
        y={y + h - 2}
        width={14}
        height={4.5}
        rx={1}
        fill="#1f2937"
      />
      <Rect
        x={fx(0.68)}
        y={y + h + 2.5}
        width={12}
        height={7}
        rx={1}
        fill="#374151"
      />
      {[4.5, 7].map((o) => (
        <Line
          key={o}
          x1={fx(0.68) + 1.5}
          y1={y + h + o}
          x2={fx(0.68) + 10.5}
          y2={y + h + o}
          stroke="#1f2937"
          strokeWidth={0.9}
        />
      ))}
      <Rect
        x={fx(0.695)}
        y={y + h + 9.5}
        width={9}
        height={5}
        rx={0.8}
        fill="#1f2937"
      />
      <Rect
        x={fx(0.70)}
        y={y + h + 14.5}
        width={8}
        height={3}
        rx={1}
        fill="#111827"
      />

      {/* matte-white inverter housing */}
      <Rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={9}
        fill="#f8fafc"
        stroke="#cbd5e1"
        strokeWidth={1}
      />
      {/* subtle bottom recessed lip */}
      <Rect
        x={x + 2}
        y={y + h - 7}
        width={w - 4}
        height={6}
        rx={3}
        fill="#e2e8f0"
      />
      {/* bottom corner notches */}
      <Rect x={fx(0.06)} y={y + h - 5} width={3.5} height={5} rx={1.5} fill="#cbd5e1" />
      <Rect x={fx(0.90)} y={y + h - 5} width={3.5} height={5} rx={1.5} fill="#cbd5e1" />

      {/* top specular highlight */}
      <Rect
        x={x + 8}
        y={y + 2}
        width={w - 16}
        height={1.4}
        rx={0.7}
        fill="#ffffff"
        opacity={0.9}
      />

      {/* dark charcoal control panel */}
      <Rect
        x={fx(0.41)}
        y={fy(0.24)}
        width={w * 0.54}
        height={h * 0.39}
        rx={2.5}
        fill="#2f343b"
        stroke="#1e293b"
        strokeWidth={0.6}
      />

      {/* black OLED display */}
      <Rect
        x={fx(0.44)}
        y={fy(0.285)}
        width={w * 0.28}
        height={h * 0.29}
        rx={1.5}
        fill="#090d14"
        stroke="#475569"
        strokeWidth={0.6}
      />
      <SvgText
        x={fx(0.54)}
        y={fy(0.405)}
        fontSize={4.8}
        fontWeight="bold"
        textAnchor="middle"
      >
        <TSpan fill="#f97316">Cast</TSpan>
        <TSpan fill="#ffffff">NX</TSpan>
      </SvgText>
      <SvgText
        x={fx(0.58)}
        y={fy(0.52)}
        fontSize={5.2}
        fontWeight="bold"
        fill="#f8fafc"
        textAnchor="middle"
      >
        {kw}
      </SvgText>

      {/* status LEDs */}
      <Circle cx={fx(0.75)} cy={fy(0.325)} r={1.2} fill="#84cc16" />
      <Circle cx={fx(0.75)} cy={fy(0.535)} r={1.2} fill="#94a3b8" />

      {/* 4-way directional pad */}
      <Line
        x1={fx(0.845)}
        y1={fy(0.34)}
        x2={fx(0.845)}
        y2={fy(0.54)}
        stroke="#cbd5e1"
        strokeWidth={0.6}
      />
      <Line
        x1={fx(0.785)}
        y1={fy(0.44)}
        x2={fx(0.905)}
        y2={fy(0.44)}
        stroke="#cbd5e1"
        strokeWidth={0.6}
      />
      {[
        [0.845, 0.34],
        [0.785, 0.44],
        [0.905, 0.44],
        [0.845, 0.54],
      ].map(([bx, by], i) => (
        <Circle
          key={i}
          cx={fx(bx)}
          cy={fy(by)}
          r={2.5}
          fill="#404650"
          stroke="#d6a15a"
          strokeWidth={0.8}
        />
      ))}
      <Circle cx={fx(0.845)} cy={fy(0.44)} r={1.2} fill="#e2e8f0" />

      {/* SIM slot plate */}
      <Rect
        x={fx(0.59)}
        y={fy(0.68)}
        width={w * 0.23}
        height={h * 0.11}
        rx={2}
        fill="#f1f5f9"
        stroke="#cbd5e1"
        strokeWidth={0.6}
      />
      <Circle cx={fx(0.615)} cy={fy(0.735)} r={0.9} fill="#94a3b8" />
      <Circle cx={fx(0.795)} cy={fy(0.735)} r={0.9} fill="#94a3b8" />
      <SvgText
        x={fx(0.705)}
        y={fy(0.755)}
        fontSize={4.2}
        fontWeight="bold"
        fill="#475569"
        textAnchor="middle"
      >
        SIM
      </SvgText>
    </G>
  );
};

/* ================= THE SCENE ================= */
const Scene = ({
  lit,
  soc,
  charging,
  kw,
}: {
  lit: boolean;
  soc: number;
  charging: boolean;
  kw: string;
}) => {
  // roof geometry (hip roof, trapezoid)
  const xRoofL = (y: number) => 50 - (40 * (y - 128)) / 68;
  const xRoofR = (y: number) => 186 + (40 * (y - 128)) / 68;
  const slateLines: number[] = [];
  for (let y = 134; y < 196; y += 6) slateLines.push(y);

  // solar array (3 rows x 6 columns)
  const pT = { l: 58, r: 178, y: 138 };
  const pB = { l: 28, r: 208, y: 188 };
  const rowY = [pT.y + (pB.y - pT.y) / 3, pT.y + (2 * (pB.y - pT.y)) / 3];
  const rowX = (y: number) => {
    const f = (y - pT.y) / (pB.y - pT.y);
    return { l: pT.l + (pB.l - pT.l) * f, r: pT.r + (pB.r - pT.r) * f };
  };

  const level = Math.max(0, Math.min(100, soc));
  const batH = (62 * level) / 100;
  const batColor = level > 50 ? "#22c55e" : level > 20 ? "#f59e0b" : "#ef4444";

  return (
    <>
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#9ccaf5" />
          <Stop offset="0.5" stopColor="#d6ecfb" />
          <Stop offset="0.8" stopColor="#fdf0c9" />
        </LinearGradient>
        <RadialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#fde68a" stopOpacity={0.95} />
          <Stop offset="1" stopColor="#fde68a" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="lawn" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#7dd87f" />
          <Stop offset="1" stopColor="#3fa75a" />
        </LinearGradient>
        <LinearGradient id="drive" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#c9c5be" />
          <Stop offset="1" stopColor="#e9e6e0" />
        </LinearGradient>
        <LinearGradient id="wall" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#f8f4ea" />
          <Stop offset="1" stopColor="#e2dac8" />
        </LinearGradient>
        <LinearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#b8733a" />
          <Stop offset="1" stopColor="#8a4b1f" />
        </LinearGradient>
        <LinearGradient id="slate" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#566277" />
          <Stop offset="1" stopColor="#2a3342" />
        </LinearGradient>
        <LinearGradient id="pv" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#4f86d9" />
          <Stop offset="1" stopColor="#14295e" />
        </LinearGradient>
        <LinearGradient id="glassLit" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#fff6d5" />
          <Stop offset="1" stopColor="#f7b955" />
        </LinearGradient>
        <LinearGradient id="glassOff" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#d4e6f6" />
          <Stop offset="1" stopColor="#8aaed3" />
        </LinearGradient>
        <LinearGradient id="eave" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#000" stopOpacity={0.28} />
          <Stop offset="1" stopColor="#000" stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id="ao" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#0b2e13" stopOpacity={0.35} />
          <Stop offset="1" stopColor="#0b2e13" stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id="invBezel" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#e3e5e8" />
          <Stop offset="1" stopColor="#a9adb4" />
        </LinearGradient>
        <LinearGradient id="invFace" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#d9dce0" />
          <Stop offset="1" stopColor="#bfc3c9" />
        </LinearGradient>
        <LinearGradient id="batt" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#ffffff" />
          <Stop offset="1" stopColor="#d5dbe4" />
        </LinearGradient>
        <LinearGradient id="pole" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#a8a29e" />
          <Stop offset="1" stopColor="#6b645e" />
        </LinearGradient>
        <LinearGradient id="carBody" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#4cc2fb" />
          <Stop offset="1" stopColor="#0b6aa6" />
        </LinearGradient>
        <LinearGradient id="carGlass" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#e6f4ff" />
          <Stop offset="1" stopColor="#7fa6c8" />
        </LinearGradient>
        <RadialGradient id="lampHalo" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#fde047" stopOpacity={0.75} />
          <Stop offset="1" stopColor="#fde047" stopOpacity={0} />
        </RadialGradient>
      </Defs>

      {/* ---------- sky ---------- */}
      <Rect x={0} y={0} width={IW} height={IH} fill="url(#sky)" />
      <Circle cx={64} cy={64} r={64} fill="url(#sun)" />
      <Circle cx={64} cy={64} r={21} fill="#fbbf24" />
      <Cloud x={330} y={62} k={1} />
      <Cloud x={190} y={40} k={0.75} />
      <Cloud x={398} y={118} k={0.6} />

      {/* ---------- far hills / trees ---------- */}
      <Path
        d="M0,420 Q60,380 130,408 T270,398 T440,412 L440,460 L0,460 Z"
        fill="#a6dcc0"
        opacity={0.75}
      />
      <Path
        d="M0,436 Q90,410 180,432 T340,424 T440,436 L440,470 L0,470 Z"
        fill="#7fcfa0"
        opacity={0.8}
      />
      <Tree x={2} y={320} k={1} />
      <Tree x={438} y={372} k={0.7} />

      {/* ---------- ground ---------- */}
      <Rect x={0} y={440} width={IW} height={120} fill="url(#lawn)" />
      {[452, 482, 512, 542].map((yy, i) => (
        <Rect
          key={yy}
          x={0}
          y={yy}
          width={IW}
          height={15}
          fill="#ffffff"
          opacity={i % 2 ? 0.05 : 0.09}
        />
      ))}
      <Polygon points="60,444 196,444 292,560 -34,560" fill="url(#drive)" />
      <Line
        x1={52}
        y1={470}
        x2={226}
        y2={470}
        stroke="#b9b5ad"
        strokeWidth={1}
      />
      <Line
        x1={38}
        y1={500}
        x2={246}
        y2={500}
        stroke="#b9b5ad"
        strokeWidth={1}
      />
      <Line
        x1={22}
        y1={532}
        x2={268}
        y2={532}
        stroke="#b9b5ad"
        strokeWidth={1}
      />

      {/* ---------- MAIN HOUSE ---------- */}
      <Ellipse cx={120} cy={446} rx={118} ry={6} fill="#0b2e13" opacity={0.3} />

      {/* roof slope */}
      <Polygon points="10,196 50,128 186,128 226,196" fill="url(#slate)" />
      {slateLines.map((y) => (
        <Line
          key={y}
          x1={xRoofL(y)}
          y1={y}
          x2={xRoofR(y)}
          y2={y}
          stroke="#0f172a"
          strokeWidth={0.8}
          opacity={0.35}
        />
      ))}
      <Line
        x1={50}
        y1={128}
        x2={186}
        y2={128}
        stroke="#94a3b8"
        strokeWidth={2.5}
        strokeLinecap="round"
      />

      {/* solar array */}
      <Polygon
        points={`${pT.l},${pT.y} ${pT.r},${pT.y} ${pB.r},${pB.y} ${pB.l},${pB.y}`}
        fill="#cfd6e0"
      />
      <Polygon
        points={`${pT.l + 1.5},${pT.y + 1.5} ${pT.r - 1.5},${pT.y + 1.5} ${pB.r - 2.5},${pB.y - 1.5} ${pB.l + 2.5},${pB.y - 1.5}`}
        fill="url(#pv)"
      />
      {[1, 2, 3, 4, 5].map((k) => (
        <Line
          key={k}
          x1={pT.l + ((pT.r - pT.l) * k) / 6}
          y1={pT.y}
          x2={pB.l + ((pB.r - pB.l) * k) / 6}
          y2={pB.y}
          stroke="#cfe0ff"
          strokeWidth={0.9}
          opacity={0.55}
        />
      ))}
      {rowY.map((y) => (
        <Line
          key={y}
          x1={rowX(y).l}
          y1={y}
          x2={rowX(y).r}
          y2={y}
          stroke="#cfe0ff"
          strokeWidth={0.9}
          opacity={0.55}
        />
      ))}
      <Polygon
        points={`${pT.l + 6},${pT.y + 2} ${pT.l + 40},${pT.y + 2} ${pB.l + 18},${pB.y - 2} ${pB.l + 2},${pB.y - 2}`}
        fill="#ffffff"
        opacity={0.16}
      />

      {/* fascia + eave shadow */}
      <Rect x={4} y={194} width={228} height={8} rx={2} fill="#e5e7eb" />
      <Rect x={4} y={200} width={228} height={2} fill="#9ca3af" />
      <Rect x={20} y={202} width={196} height={14} fill="url(#eave)" />

      {/* upper wall */}
      <Rect x={20} y={202} width={196} height={110} fill="url(#wall)" />
      <Win x={34} y={222} w={76} h={70} lit={lit} kind="living" />
      <Win x={126} y={222} w={76} h={70} lit={lit} kind="study" />

      {/* wood cladding band */}
      <Rect x={20} y={312} width={196} height={18} fill="url(#wood)" />
      {[318, 324].map((y) => (
        <Line
          key={y}
          x1={20}
          y1={y}
          x2={216}
          y2={y}
          stroke="#5b3213"
          strokeWidth={0.8}
          opacity={0.6}
        />
      ))}
      <Rect x={20} y={330} width={196} height={3} fill="#000" opacity={0.18} />

      {/* ground floor wall */}
      <Rect x={20} y={333} width={196} height={111} fill="url(#wall)" />

      {/* door */}
      <Rect x={32} y={348} width={38} height={96} rx={2} fill="#e5e7eb" />
      <Rect x={35} y={351} width={32} height={93} rx={1.5} fill="#1f2937" />
      <Rect
        x={40}
        y={358}
        width={9}
        height={64}
        rx={1.5}
        fill="url(#glassLit)"
        opacity={lit ? 1 : 0.5}
      />
      <Rect x={55} y={358} width={9} height={64} rx={1.5} fill="#2b3544" />
      <Rect x={58.5} y={398} width={2} height={18} rx={1} fill="#cbd5e1" />
      <Rect x={74} y={366} width={5} height={12} rx={1.5} fill="#334155" />
      <Circle
        cx={76.5}
        cy={372}
        r={10}
        fill="url(#lampHalo)"
        opacity={lit ? 1 : 0}
      />

      <Win x={92} y={352} w={110} h={68} lit={lit} kind="kitchen" />

      {/* plinth, steps */}
      <Rect x={20} y={436} width={196} height={9} fill="#6b7280" />
      {[20, 46, 72, 98, 124, 150, 176, 202].map((x) => (
        <Line
          key={x}
          x1={x}
          y1={436}
          x2={x}
          y2={445}
          stroke="#4b5563"
          strokeWidth={0.8}
        />
      ))}
      <Rect x={28} y={445} width={46} height={4} fill="#d6d3d1" />
      <Rect x={24} y={449} width={54} height={4} fill="#bdb9b2" />
      <Rect x={20} y={444} width={196} height={9} fill="url(#ao)" />

      {/* ---------- UTILITY ANNEX ---------- */}
      <Rect x={212} y={322} width={116} height={10} rx={2} fill="#d1d5db" />
      <Rect x={212} y={330} width={116} height={2} fill="#6b7280" />
      <Rect x={216} y={332} width={106} height={112} fill="#46556a" />
      {[340, 350, 360, 370, 380, 390, 400, 410, 420, 430].map((y) => (
        <Line
          key={y}
          x1={216}
          y1={y}
          x2={322}
          y2={y}
          stroke="#2f3a4a"
          strokeWidth={0.8}
          opacity={0.55}
        />
      ))}
      <Rect x={216} y={332} width={106} height={12} fill="url(#eave)" />
      <Rect x={216} y={436} width={106} height={8} fill="#2f3a4a" />

      {/* ---------- YOUR INVERTER ---------- */}
      <InverterArt x={INV.x} y={INV.y} w={INV.w} h={INV.h} kw={kw} />

      {/* ---------- GRID POLE + TRANSFORMER ---------- */}
      <Rect x={407} y={300} width={9} height={150} rx={2} fill="url(#pole)" />
      <Rect x={392} y={306} width={38} height={5} rx={2} fill="#57534e" />
      {[395, 411, 427].map((cx) => (
        <Rect
          key={cx}
          x={cx - 1.5}
          y={300}
          width={3}
          height={6}
          rx={1}
          fill="#e5e7eb"
        />
      ))}
      <Rect
        x={399}
        y={318}
        width={26}
        height={38}
        rx={5}
        fill="#a8b2c0"
        stroke="#6b7686"
        strokeWidth={1.2}
      />
      <Rect x={399} y={318} width={26} height={7} rx={3} fill="#8b95a5" />
      {[330, 338, 346].map((y) => (
        <Line
          key={y}
          x1={402}
          y1={y}
          x2={422}
          y2={y}
          stroke="#7c8696"
          strokeWidth={1}
        />
      ))}
      <Path
        d="M395,303 Q360,322 326,328"
        stroke="#1f2937"
        strokeWidth={1.2}
        fill="none"
      />
      <Path
        d="M427,303 Q440,300 452,292"
        stroke="#1f2937"
        strokeWidth={1.2}
        fill="none"
      />

      {/* ---------- foreground: bushes, flowers ---------- */}
      <Bush x={14} y={440} r={14} />
      <Bush x={92} y={446} r={9} />
      <Bush x={210} y={446} r={11} />
      <Bush x={388} y={446} r={13} />
      {[
        [88, 450, "#f472b6"],
        [97, 452, "#fde047"],
        [104, 449, "#f472b6"],
        [166, 451, "#fde047"],
        [176, 449, "#fb7185"],
        [184, 452, "#f472b6"],
      ].map(([fx, fy, col], i) => (
        <Circle
          key={i}
          cx={fx as number}
          cy={fy as number}
          r={2.2}
          fill={col as string}
        />
      ))}

      {/* ---------- EV on the driveway ---------- */}
      <Ellipse cx={122} cy={554} rx={96} ry={6} fill="#000" opacity={0.22} />
      <Path
        d="M40,538 L40,516 Q40,506 52,504 L80,500 L104,482 Q110,478 118,478 L152,478 Q162,478 168,484 L184,502 L196,506 Q204,510 204,520 L204,538 Z"
        fill="url(#carBody)"
      />
      <Polygon points="94,500 112,484 150,484 170,500" fill="url(#carGlass)" />
      <Line
        x1={132}
        y1={484}
        x2={132}
        y2={500}
        stroke="#0b6aa6"
        strokeWidth={2}
      />
      <Rect x={44} y={512} width={5} height={7} rx={1.5} fill="#ef4444" />
      <Rect x={196} y={513} width={8} height={5} rx={2} fill="#fef9c3" />
      <Path
        d="M52,508 Q120,502 192,512"
        stroke="#ffffff"
        strokeWidth={1.2}
        opacity={0.35}
        fill="none"
      />
      <Circle cx={76} cy={538} r={16} fill="#0f172a" />
      <Circle cx={172} cy={538} r={16} fill="#0f172a" />
      {[76, 172].map((cx) => (
        <G key={cx}>
          <Circle cx={cx} cy={540} r={13} fill="#111827" />
          <Circle cx={cx} cy={540} r={8} fill="#cbd5e1" />
          <Circle cx={cx} cy={540} r={3} fill="#64748b" />
        </G>
      ))}

      {/* wall charger post + cable */}
      <Rect
        x={216}
        y={500}
        width={11}
        height={46}
        rx={3}
        fill="#e5e7eb"
        stroke="#94a3b8"
      />
      <Circle cx={221.5} cy={508} r={2.4} fill="#22c55e" />
      <Path
        d="M221,518 Q214,534 202,526"
        stroke="#1f2937"
        strokeWidth={2}
        fill="none"
      />
    </>
  );
};

/* ================= HERO ================= */
const HouseHero = ({ d, width }: { d: InverterData; width: number }) => {
  const s = width / IW;
  const height = IH * s;

  const charging = d.batteryKw > 0.05;
  const discharging = d.batteryKw < -0.05;
  const exporting = d.gridKw > 0.05;
  const importing = d.gridKw < -0.05;

  const solarOn = d.solarKw > 0.05;
  const homeOn = d.loadKw > 0.05;
  const batOn = charging || discharging;
  const gridOn = exporting || importing;

  const greenPct =
    d.loadKw > 0
      ? Math.round(
          Math.max(0, Math.min(1, 1 - Math.max(0, -d.gridKw) / d.loadKw)) * 100,
        )
      : 100;

  // shared pulse for window lamps
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!homeOn) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [homeOn, pulse]);

  const flows = [
    {
      key: "solar",
      pts: PATHS.solarInv,
      color: C.amber,
      on: solarOn,
      rev: false,
      count: 4,
    },
    {
      key: "grid",
      pts: PATHS.invGrid,
      color: C.cyan,
      on: gridOn,
      rev: importing,
      count: 3,
    },
  ];

  const clampX = (x: number) => Math.max(6, Math.min(width - CHIP_W - 6, x));

  return (
    <View style={[styles.hero, { width, height }]}>
      <Svg
        width={width}
        height={height}
        viewBox={`0 0 ${IW} ${IH}`}
        style={StyleSheet.absoluteFill}
      >
        <Scene
          lit={homeOn}
          soc={d.batterySoc}
          charging={charging}
          kw={fmtKw(d.solarKw)}
        />
        {flows.map((f) => (
          <React.Fragment key={f.key}>
            <Path
              d={toD(f.pts)}
              stroke={f.on ? f.color : "#94a3b8"}
              strokeOpacity={f.on ? 0.28 : 0.25}
              strokeWidth={8}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <Path
              d={toD(f.pts)}
              stroke={f.on ? f.color : "#cbd5e1"}
              strokeOpacity={f.on ? 1 : 0.6}
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </React.Fragment>
        ))}
      </Svg>

      {homeOn && (
        <>
          <LampGlow x={89 * s} y={246 * s} pulse={pulse} />
          <LampGlow x={185 * s} y={254 * s} pulse={pulse} />
          <LampGlow x={134 * s} y={375 * s} pulse={pulse} />
          <LampGlow x={166 * s} y={375 * s} pulse={pulse} />
        </>
      )}

      {flows.map((f) => (
        <PolyDots
          key={f.key}
          pts={f.pts}
          s={s}
          color={f.color}
          active={f.on}
          reverse={f.rev}
          count={f.count}
        />
      ))}

      {/* markers */}
      <Marker x={118 * s} y={162 * s} icon="solar-power" color={C.amber} />
      <Marker
        x={412 * s}
        y={337 * s}
        icon="electrical-services"
        color={C.cyan}
      />

      {/* small values */}
      <Chip
        x={clampX(258 * s - CHIP_W / 2)}
        y={172 * s - 52}
        label="PV power"
        value={fmtKw(d.solarKw)}
        color={C.amber}
      />
      {/* <Chip
        x={clampX(146 * s - CHIP_W / 2)}
        y={392 * s + 18}
        label="Home load"
        value={fmtKw(d.loadKw)}
        color="#f97316"
      /> */}
      {/* <Chip
        x={clampX(355 * s - CHIP_W / 2)}
        y={454 * s + 12}
        label={
          charging
            ? "Battery · charging"
            : discharging
              ? "Battery · discharging"
              : "Battery"
        }
        value={`${Math.round(d.batterySoc)}% · ${fmtKw(d.batteryKw)}`}
        color="#22c55e"
      /> */}
      <Chip
        x={clampX(412 * s - CHIP_W / 2)}
        y={337 * s - 64}
        label={"Grid Power"}
        value={fmtKw(d.gridKw)}
        color={C.cyan}
      />

      {/* top badges */}
      <View
        style={[
          styles.liveBadge,
          {
            backgroundColor: d.online ? "#16a34a" : "#dc2626",
            borderColor: d.online ? "#bbf7d0" : "#fecaca",
          },
        ]}
      >
        <View
          style={[
            styles.liveDot,
            { backgroundColor: "#ffffff" },
          ]}
        />
        <Text style={styles.liveBadgeText}>
          {d.online ? "Online" : "Offline"}
        </Text>
      </View>
      <View style={styles.greenBadge}>
        <MaterialIcons name="eco" size={13} color={C.green} />
        <Text style={styles.badgeText}>{greenPct}% self-powered</Text>
      </View>
    </View>
  );
};

/* ================= ENERGY CARDS (compact) ================= */
const EnergyCard = ({
  icon,
  tint,
  title,
  value,
  unit,
}: {
  icon: React.ComponentProps<typeof MaterialIcons>["name"];
  tint: string;
  title: string;
  value: string;
  unit: string;
}) => (
  <View style={styles.energyCard}>
    <View style={[styles.energyIcon, { backgroundColor: tint + "1f" }]}>
      <MaterialIcons name={icon} size={20} color={tint} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.energyTitle}>{title}</Text>
      <Text style={styles.energyValue} numberOfLines={1} adjustsFontSizeToFit>
        {value} <Text style={styles.energyUnit}>{unit}</Text>
      </Text>
    </View>
  </View>
);

/* ================= TODAY CHART ================= */
const TodayChart = ({
  curve,
  width,
}: {
  curve: CurvePoint[];
  width: number;
}) => {
  const H = 180;
  const pad = { l: 30, r: 12, t: 22, b: 24 };
  const innerW = width - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;
  const h0 = 6;
  const h1 = 19;

  const { pts, yMax, peak } = useMemo(() => {
    const max = Math.max(1, ...curve.map((c) => c.kw));
    const ym = Math.ceil(max + 0.4);
    const mapped = curve.map((c) => ({
      x: pad.l + ((c.h - h0) / (h1 - h0)) * innerW,
      y: pad.t + innerH - (c.kw / ym) * innerH,
    }));
    const pk = curve.reduce(
      (a, b) => (b.kw > a.kw ? b : a),
      curve[0] ?? { h: 0, kw: 0 },
    );
    return { pts: mapped, yMax: ym, peak: pk };
  }, [curve, innerW, innerH]);

  const baseY = pad.t + innerH;
  const line = smoothPath(pts);
  const last = pts[pts.length - 1];
  const area =
    pts.length > 1 ? `${line} L${last.x},${baseY} L${pts[0].x},${baseY} Z` : "";
  const yTicks = [0, 0.5, 1].map((f) => ({
    v: yMax * f,
    y: pad.t + innerH - f * innerH,
  }));

  return (
    <View style={styles.chartCard}>
      <View style={styles.chartHead}>
        <View>
          <Text style={styles.chartTitle}>Today's energy</Text>
          <Text style={styles.chartSub}>Solar generation (kW)</Text>
        </View>
        <View style={styles.peakChip}>
          <MaterialIcons name="trending-up" size={14} color={C.green} />
          <Text style={styles.peakText}>
            Peak {peak.kw.toFixed(1)} kW at {fmtHour(peak.h)}
          </Text>
        </View>
      </View>

      <Svg width={width} height={H}>
        <Defs>
          <LinearGradient id="area" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={C.orange} stopOpacity={0.35} />
            <Stop offset="1" stopColor={C.orange} stopOpacity={0.02} />
          </LinearGradient>
        </Defs>

        {yTicks.map((t, i) => (
          <React.Fragment key={i}>
            <Line
              x1={pad.l}
              y1={t.y}
              x2={width - pad.r}
              y2={t.y}
              stroke="#e2e8f0"
              strokeWidth={1}
              strokeDasharray={i === 0 ? undefined : "3,4"}
            />
            <SvgText
              x={pad.l - 6}
              y={t.y + 3.5}
              fontSize={10}
              fill={C.mute}
              textAnchor="end"
            >
              {t.v.toFixed(t.v % 1 === 0 ? 0 : 1)}
            </SvgText>
          </React.Fragment>
        ))}

        {[6, 9, 12, 15, 18].map((h) => (
          <SvgText
            key={h}
            x={pad.l + ((h - h0) / (h1 - h0)) * innerW}
            y={H - 7}
            fontSize={10}
            fill={C.mute}
            textAnchor="middle"
          >
            {fmtHour(h)}
          </SvgText>
        ))}

        {area !== "" && <Path d={area} fill="url(#area)" />}
        {line !== "" && (
          <Path
            d={line}
            fill="none"
            stroke={C.orange}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {last && (
          <>
            <Line
              x1={last.x}
              y1={pad.t}
              x2={last.x}
              y2={baseY}
              stroke={C.orange}
              strokeWidth={1}
              strokeDasharray="3,3"
              opacity={0.6}
            />
            <Circle
              cx={last.x}
              cy={last.y}
              r={9}
              fill={C.orange}
              opacity={0.18}
            />
            <Circle
              cx={last.x}
              cy={last.y}
              r={4.5}
              fill="#fff"
              stroke={C.orange}
              strokeWidth={2.5}
            />
            <SvgText
              x={last.x}
              y={Math.max(12, last.y - 14)}
              fontSize={11}
              fontWeight="bold"
              fill={C.text}
              textAnchor="middle"
            >
              {`${curve[curve.length - 1].kw.toFixed(1)} kW`}
            </SvgText>
          </>
        )}
      </Svg>
    </View>
  );
};

/* ================= FAULT 5 MAP ================= */
const FAULT5_MAP: Record<number, string> = {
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

const getFault5Message = (code: number) => {
  if (!code) return "No Active Fault";
  const active = Object.keys(FAULT5_MAP)
    .map(Number)
    .filter((bit) => (code & bit) === bit)
    .map((bit) => FAULT5_MAP[bit]);
  return active.length ? active.join(", ") : `Fault Code ${code}`;
};

/* ================= SCREEN ================= */
export default function HybridInverterDashboardV4() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { imei, setImei } = useImei();
  const { width } = useWindowDimensions();

  // live data: API (history) + WebSocket (MQTT)
  const data = useInverterData(imei);
  const [history, setHistory] = useState<any[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  console.log("data::", data);
  const cardW = width - 32;

  useEffect(() => {
    if (!imei) return;
    getLastPumpHistory(imei)
      .then((res) => {
        if (Array.isArray(res.data?.data)) setHistory(res.data.data);
      })
      .catch((err) => console.log("[DASHBOARD:HISTORY_ERR]", err));
  }, [imei]);

  const handleLogout = async () => {
    await api.post("/remove-realtime-frequency", { imei }).catch(() => {});
    await setImei(null);
    router.replace("/(Auth)/login");
  };

  const latestPayload = history[0]?.payload ?? history[0];
  const historyTodayKwh = Number.isFinite(Number(latestPayload?.TKWH))
    ? Number(latestPayload.TKWH)
    : 0;
  const historyTotalKwh = Number.isFinite(Number(latestPayload?.LKWH))
    ? Number(latestPayload.LKWH)
    : 0;

  const serialNo = latestPayload?.ASN_31 ?? null;

  const updated = data.timestamp
    ? new Date(data.timestamp).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    : "--";

  return (
    <View style={styles.root}>
      <StatusBar backgroundColor="#ffffff" barStyle="dark-content" />

      <View style={[styles.header, { paddingTop: 15 + insets.top }]}>
        <View style={styles.headerLeft}>
          <MaterialIcons name="dashboard" size={26} color="#f89007" />
          <View style={{ marginLeft: 8 }}>
            <Text style={styles.headerTitle}>Dashboard</Text>
            <Text style={styles.headerSub}>
              {imei ? `IMEI ${imei}` : "Hybrid inverter"}
            </Text>
            {imei ? (
              <Text style={styles.headerSub}>
                Serial No {serialNo || "--"}
              </Text>
            ) : null}
          </View>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.notifBtn}
            onPress={() => setNotifOpen(true)}
          >
            <MaterialIcons
              name={data.faultCode5 ? "notifications-active" : "notifications-none"}
              size={22}
              color={data.faultCode5 ? C.red : C.text}
            />
            {data.faultCode5 > 0 && (
              <View style={styles.notifDot}>
                <Text style={styles.notifDotText}>!</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <MaterialIcons name="logout" size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>

      <Modal
        visible={notifOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setNotifOpen(false)}
      >
        <TouchableOpacity
          style={styles.notifOverlay}
          activeOpacity={1}
          onPress={() => setNotifOpen(false)}
        >
          <View style={styles.notifModal}>
            <View style={styles.notifModalHeader}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <MaterialIcons
                  name={data.faultCode5 ? "warning" : "check-circle"}
                  size={20}
                  color={data.faultCode5 ? C.red : "#16a34a"}
                />
                <Text style={styles.notifModalTitle}>Fault Code 5</Text>
              </View>
              <TouchableOpacity onPress={() => setNotifOpen(false)}>
                <MaterialIcons name="close" size={20} color={C.sub} />
              </TouchableOpacity>
            </View>

            <View
              style={[
                styles.notifBody,
                {
                  backgroundColor: data.faultCode5 ? "#fef2f2" : "#f0fdf4",
                  borderColor: data.faultCode5 ? "#fecaca" : "#bbf7d0",
                },
              ]}
            >
              <Text
                style={[
                  styles.notifCode,
                  { color: data.faultCode5 ? C.red : "#15803d" },
                ]}
              >
                Code: {data.faultCode5}
              </Text>
              <Text style={styles.notifMsg}>
                {getFault5Message(data.faultCode5)}
              </Text>
              <Text style={styles.notifTime}>Last update: {updated}</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <HouseHero d={data} width={cardW} />
        <Text style={styles.updated}>Last update {updated}</Text>
        {/* CHANGE */}
        <View style={styles.energyRow}>
          <EnergyCard
            icon="wb-sunny"
            tint={C.orange}
            title="Today energy"
            value={historyTodayKwh.toFixed(1)}
            unit="kWh"
          />
          <EnergyCard
            icon="bolt"
            tint={C.blue}
            title="Total energy"
            value={historyTotalKwh.toLocaleString("en-IN")}
            unit="kWh"
          />
        </View>

        <StatisticsChart history={history} chartOnly />
      </ScrollView>
    </View>
  );
}

/* ================= STYLES ================= */
const shadow = {
  shadowColor: "#0f172a",
  shadowOpacity: 0.07,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: {
    backgroundColor: "#ffffff",
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    elevation: 6,
    shadowColor: "#0f172a",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  headerLeft: { flexDirection: "row", alignItems: "center" },
  headerTitle: { fontSize: 20, fontWeight: "900", color: C.text },
  headerSub: { fontSize: 11, color: C.sub, marginTop: 1 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  notifBtn: {
    position: "relative",
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  notifDot: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: C.red,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  notifDotText: { color: "#ffffff", fontSize: 10, fontWeight: "900" },
  notifOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.35)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  notifModal: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 16,
    ...shadow,
  },
  notifModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  notifModalTitle: { fontSize: 16, fontWeight: "900", color: C.text },
  notifBody: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  notifCode: { fontSize: 14, fontWeight: "900" },
  notifMsg: { fontSize: 13, fontWeight: "700", color: C.text },
  notifTime: { fontSize: 11, color: C.sub, marginTop: 4 },
  logoutBtn: {
    backgroundColor: C.red,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  container: { padding: 16 },

  /* hero */
  hero: {
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#d6ecfb",
    borderWidth: 1,
    borderColor: C.border,
    ...shadow,
  },
  dot: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 8,
    height: 8,
    borderRadius: 4,
    shadowOpacity: 1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  lampGlow: {
    position: "absolute",
    backgroundColor: "rgba(253,224,71,0.5)",
  },
  marker: {
    position: "absolute",
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.96)",
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    shadowOpacity: 0.7,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  chip: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 9,
    paddingVertical: 3,
    paddingHorizontal: 6,
    shadowColor: "#0f172a",
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  chipBar: { width: 3, height: 20, borderRadius: 2, marginRight: 6 },
  chipLabel: { fontSize: 8.5, color: C.sub, fontWeight: "600" },
  chipValue: { fontSize: 11, color: C.text, fontWeight: "900", marginTop: -1 },
  liveBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    shadowColor: "#0f172a",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  liveDot: { width: 9, height: 9, borderRadius: 5, marginRight: 6 },
  liveBadgeText: {
    fontSize: 13,
    fontWeight: "900",
    color: "#ffffff",
    letterSpacing: 0.6,
  },
  greenBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: { fontSize: 11, fontWeight: "800", color: C.text, marginLeft: 3 },
  updated: {
    fontSize: 11,
    color: C.mute,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 12,
  },

  /* energy */
  energyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  energyCard: {
    width: "48.5%",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: C.border,
    ...shadow,
  },
  energyIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  energyTitle: { fontSize: 11, color: C.sub, fontWeight: "600" },
  energyValue: { fontSize: 19, fontWeight: "900", color: C.text, marginTop: 1 },
  energyUnit: { fontSize: 11, fontWeight: "700", color: C.sub },

  /* chart */
  chartCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: C.border,
    ...shadow,
  },
  chartHead: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    paddingTop: 4,
  },
  chartTitle: { fontSize: 15, fontWeight: "900", color: C.text },
  chartSub: { fontSize: 11, color: C.sub, marginTop: 2 },
  peakChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#dcfce7",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  peakText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#166534",
    marginLeft: 3,
  },
});
