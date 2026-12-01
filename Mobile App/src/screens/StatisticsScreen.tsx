// // import { MaterialIcons } from '@expo/vector-icons';
// // import { useRouter } from 'expo-router';
// // import React, { useEffect, useState } from 'react';
// // import {
// //   AppState,
// //   ScrollView,
// //   StyleSheet,
// //   Text,
// //   TouchableOpacity,
// //   View,
// // } from 'react-native';
// // import { useSafeAreaInsets } from 'react-native-safe-area-context';
// // import { useImei } from '../context/ImeiContext';
// // import api from '../services/api';
// // import { getLastPumpHistory } from '../services/deviceApi';
// // import { connectWS, disconnectWS } from '../services/socket';

// // /* ================= TYPES ================= */

// // type StatsPayload = {
// //   PDHR1?: string;
// //   PTOTHR1?: string;
// //   POPDWD1?: string;

// //   POPTOTWD1?: string;
// //   POPFLW1?: string;
// //   CINVTEMP?: string;
// //   PDKWH1?: number;
// //   PTOTKWH1?: number;
// //   PDC1V1?: string;
// //   PDC1I1?: string;
// //   POPI1?: string;
// //   POPV1?: string;
// //   POPFREQ1?: string;
// //   POPKW1?: string;
// //   FAULTCODE?: string;
// //   rpm?: number;
// //   timestamp?: string;
// // };

// // /* ================= NORMALIZER ================= */

// // const normalizeStats = (p: any): StatsPayload => {
// //   const src = p?.payload ?? p;

// //   return {
// //     PDHR1: src.PDHR1 ?? p.PDHR1,
// //     PTOTHR1: src.PTOTHR1 ?? p.PTOTHR1,
// //     POPDWD1: src.POPDWD1 ?? p.POPDWD1,
// //     POPTOTWD1: src.POPTOTWD1,
// //     POPFLW1: src.POPFLW1 ?? p.popflw1,
// //     CINVTEMP: src.CINVTEMP,
// //     PDC1V1: src.PDC1V1,
// //     PDC1I1: src.PDC1I1,
// //     PDKWH1: src.PDKWH1 ?? p.pdkwh1,
// //     PTOTKWH1: src.PTOTKWH1 ?? p.ptotkwh1,
// //     POPV1: src.POPV1,
// //     POPI1: src.POPI1,
// //     POPFREQ1: src.POPFREQ1,
// //     POPKW1: src.POPKW1,
// //     FAULTCODE: src.FAULTCODE ?? p.CFLTBIT,
// //     rpm: p.rpm,
// //     timestamp: src.TIMESTAMP ?? p.timestamp,
// //   };
// // };

// // /* ================= SCREEN ================= */

// // export default function StatisticsScreen() {
// //   const insets = useSafeAreaInsets();
// //   const [stats, setStats] = useState<StatsPayload | null>(null);
// //   const { imei, setImei } = useImei();
// //   const router = useRouter();

// //   // console.log('[STATISTICS] IMEI from context =', imei);

// //   /* ================= WEBSOCKET ================= */

// //   useEffect(() => {
// //     if (!imei) return;

// //     const handleAppStateChange = async (nextState: string) => {
// //       console.log('[APP STATE]', nextState);

// //       if (nextState === 'background' || nextState === 'inactive') {
// //         console.log('[APP STATE] App closed → stopping realtime');

// //         try {
// //           await api.post('/remove-realtime-frequency', { imei });
// //           console.log('[APP STATE] Realtime stopped');
// //         } catch (e) {
// //           console.log('[APP STATE] Failed to stop realtime', e);
// //         }
// //       }
// //     };

// //     const subscription = AppState.addEventListener(
// //       'change',
// //       handleAppStateChange
// //     );

// //     return () => {
// //       subscription.remove();
// //     };
// //   }, [imei]);

// //   /* ================= WEBSOCKET ================= */

// //   useEffect(() => {
// //     if (!imei) return;
// //     /* 1️ LOAD SNAPSHOT */
// //     (async () => {
// //       try {
// //         const res = await getLastPumpHistory(imei);
// //         const list = res.data?.data;
// //         if (!Array.isArray(list) || !list[0]?.payload) return;

// //         setStats(normalizeStats({
// //           ...list[0].payload,
// //           TIMESTAMP: list[0].timestamp,
// //         }));
// //       } catch (e) {
// //         console.log('[STATISTICS] Snapshot error', e);
// //       }
// //     })();

// //     /*  START REALTIME (ONLY IF WEB IS OFF) */
// //     (async () => {
// //       try {
// //         await api.post('/set-realtime-frequency', {
// //           imei,
// //           frequency: 35,
// //           deviceData: {
// //             IMEI: imei,
// //             CMD: 'READ',
// //             TYPE: 'ONDEMAND',
// //             MSGID: imei,
// //             TIMESTAMP: new Date().toISOString(),
// //           },
// //         });
// //       } catch (e) {
// //         console.log('[STATISTICS] Realtime start failed', e);
// //       }
// //     })();

// //     /* 3️ WEBSOCKET */
// //     const wsHandler = (msg: any) => {
// //       if (msg.type !== 'pump-data') return;

// //       const wsImei = msg?.data?.imei || msg?.imei;
// //       if (String(wsImei) !== String(imei)) return;

// //       const payload = msg?.data?.data || msg?.data;
// //       setStats(prev => ({
// //         ...(prev ?? {}),
// //         ...normalizeStats(payload),
// //       }));
// //     };

// //     connectWS(wsHandler);

// //     return () => {
// //       console.log('[STATISTICS] Screen closed');
// //       api.post('/remove-realtime-frequency', { imei }).catch(() => { });
// //       disconnectWS(wsHandler);
// //     };
// //   }, [imei]);

// //   const handleLogout = async () => {
// //     await setImei(null);
// //     //  Local UI cleanup
// //     setStats(null);
// //     // WS disconnect
// //     disconnectWS();

// //     router.replace('/(Auth)/login');
// //   };

// //   /*================================================ */

// //   const getFaultDescription = (code?: string | number): string => {
// //     if (code === undefined || code === null) return 'No Fault';
// //     const faultMap: Record<number, string> = {
// //       1: "DC Bus Over Voltage",
// //       2: "DC Bus Under Voltage",
// //       4: "VFD Over Temperature",
// //       8: "Output Over Voltage",
// //       16: "Output Overload",
// //       32: "Output Short Circuit",
// //       64: "Load Dry Run",
// //       128: "Input Unbalance",
// //       256: "VFD Output Open Fault",
// //       512: "Output High InRush",
// //       1024: "Low Power",
// //     };
// //     const numericCode = Number(code);
// //     if (!Number.isInteger(numericCode) || numericCode <= 0) {
// //       return 'No Fault';
// //     }
// //     return faultMap[numericCode] ?? 'No Fault';
// //   };

// //   /*================================================ */

// //   /* ================= TIME FORMAT ================= */
// //   const formatTime = (ts?: string) => {
// //     if (!ts) return '--';
// //     const d = new Date(ts);
// //     return d.toLocaleString('en-IN', {
// //       day: '2-digit',
// //       month: 'short',
// //       year: 'numeric',
// //       hour: '2-digit',
// //       minute: '2-digit',
// //       hour12: true,
// //     });
// //   };

// //   return (
// //     <View style={styles.root}>
// //       {/* ================= HEADER ================= */}
// //       <View style={[
// //         styles.header,
// //         { paddingTop: 15 + insets.top }
// //       ]}>
// //         <View style={styles.headerLeft}>
// //           <MaterialIcons name="equalizer" size={26} color="#7c3aed" />
// //           <Text style={styles.headerTitle}>Statistics</Text>
// //         </View>

// //         <TouchableOpacity
// //           style={styles.logoutBtn}
// //           onPress={handleLogout}
// //         >
// //           <MaterialIcons name="logout" size={20} color="#fff" />
// //         </TouchableOpacity>
// //       </View>

// //       {/* ================= CONTENT ================= */}
// //       <ScrollView
// //         contentContainerStyle={[
// //           styles.scrollContent,
// //           { paddingBottom: insets.bottom + 24 }
// //         ]}
// //       >

// //         {/* ================= INFO ================= */}
// //         <InfoRow
// //           icon="fingerprint"
// //           label="IMEI"
// //           value={imei ?? '--'}
// //           color="#334155"
// //         />

// //         <InfoRow
// //           icon="access-time"
// //           label="Last Update"
// //           value={formatTime(stats?.timestamp)}
// //           color="#64748b"
// //         />
// //         <View style={styles.grid}>
// //           <Metric icon="bolt" title="Today Energy" value={stats?.PDKWH1 ?? 0} unit="kWh" color="#f59e0b" />
// //           <Metric icon="battery-charging-full" title="Total Energy" value={stats?.PTOTKWH1 ?? 0} unit="kWh" color="#eab308" />
// //           <Metric icon="schedule" title="Today Run Hours" value={stats?.PDHR1 ?? '--'} unit="Hr" color="#2563eb" />
// //           <Metric icon="history" title="Total Run Hours" value={stats?.PTOTHR1 ?? '--'} unit="Hr" color="#1e40af" />
// //           <Metric icon="water-drop" title="Today Water Discharge" value={stats?.POPDWD1 ?? '--'} unit="Liter" color="#0ea5e9" />
// //           <Metric icon="waves" title="Total Water Discharge" value={stats?.POPTOTWD1 != null ? Number(stats.POPTOTWD1).toFixed(2) : '--'} unit="Liter" color="#0284c7" />
// //         </View>
// //       </ScrollView>
// //     </View>
// //   );
// // }

// // /* ================= COMPONENT ================= */

// // const Metric = ({ icon, title, value, unit, color }: any) => (
// //   <View style={styles.metricCard}>
// //     <MaterialIcons name={icon} size={22} color={color} />
// //     <Text style={styles.metricTitle}>{title}</Text>
// //     <Text style={styles.metricValue}>
// //       {value} <Text style={styles.metricUnit}>{unit}</Text>
// //     </Text>
// //   </View>
// // );

// // const InfoRow = ({ icon, label, value, color }: any) => (
// //   <View style={styles.infoRow}>
// //     <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
// //       <MaterialIcons name={icon} size={18} color={color} />
// //       <Text style={[styles.infoLabel, { marginLeft: 6 }]}>{label}</Text>
// //     </View>
// //     <Text style={styles.infoValue}>{value}</Text>
// //   </View>
// // );

// // /* ================= STYLES ================= */

// // const styles = StyleSheet.create({
// //   root: { flex: 1, backgroundColor: '#f8fafc', },
// //   scrollContent: { padding: 16 },

// //   header: {
// //     backgroundColor: '#ffffff',
// //     paddingBottom: 16,
// //     paddingHorizontal: 16,
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //     justifyContent: 'space-between',
// //     borderBottomLeftRadius: 22,
// //     borderBottomRightRadius: 22,
// //     elevation: 6,
// //   },

// //   headerLeft: {
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //   },

// //   headerTitle: {
// //     fontSize: 20,
// //     fontWeight: '900',
// //     color: '#0f172a',
// //     marginLeft: 8,
// //   },

// //   logoutBtn: {
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //     backgroundColor: '#dc2626',
// //     paddingHorizontal: 10,
// //     paddingVertical: 6,
// //     borderRadius: 12,
// //   },
// //   infoRow: {
// //     backgroundColor: '#ffffff',
// //     padding: 16,
// //     borderRadius: 14,
// //     marginBottom: 12,
// //     borderWidth: 1,
// //     borderColor: '#e5e7eb',
// //   },
// //   infoLabel: { fontSize: 11, color: '#64748b' },
// //   infoValue: { fontSize: 15, fontWeight: '800', color: '#0f172a' },
// //   grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
// //   metricCard: {
// //     width: '48%',
// //     backgroundColor: '#ffffff',
// //     padding: 18,
// //     borderRadius: 16,
// //     marginBottom: 14,
// //     borderWidth: 1,
// //     borderColor: '#e5e7eb',
// //   },
// //   metricTitle: { fontSize: 12, color: '#64748b', marginTop: 1 },
// //   metricValue: { fontSize: 18, fontWeight: '900', color: '#0f172a' },
// //   metricUnit: { fontSize: 12, color: '#64748b' },
// // });

// import { MaterialIcons } from '@expo/vector-icons';
// import { useRouter } from 'expo-router';
// import React, { useEffect, useState } from 'react';
// import {
//   AppState,
//   ScrollView,
//   StatusBar,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { useImei } from '../context/ImeiContext';
// import api from '../services/api';
// import { getLastPumpHistory } from '../services/deviceApi';
// import { connectWS, disconnectWS } from '../services/socket';
// import StatisticsChart from './StatisticsChart';

// /* ================= THEME (same as solar/hybrid dashboard) ================= */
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

// /* ================= TYPES ================= */

// type StatsPayload = {
//   PDHR1?: string;
//   PTOTHR1?: string;
//   POPDWD1?: string;

//   POPTOTWD1?: string;
//   POPFLW1?: string;
//   CINVTEMP?: string;
//   PDKWH1?: number;
//   PTOTKWH1?: number;
//   PDC1V1?: string;
//   PDC1I1?: string;
//   POPI1?: string;
//   POPV1?: string;
//   POPFREQ1?: string;
//   POPKW1?: string;
//   FAULTCODE?: string;
//   rpm?: number;
//   timestamp?: string;
// };

// /* ================= NORMALIZER ================= */

// const normalizeStats = (p: any): StatsPayload => {
//   const src = p?.payload ?? p;

//   return {
//     PDHR1: src.PDHR1 ?? p.PDHR1,
//     PTOTHR1: src.PTOTHR1 ?? p.PTOTHR1,
//     POPDWD1: src.POPDWD1 ?? p.POPDWD1,
//     POPTOTWD1: src.POPTOTWD1,
//     POPFLW1: src.POPFLW1 ?? p.popflw1,
//     CINVTEMP: src.CINVTEMP,
//     PDC1V1: src.PDC1V1,
//     PDC1I1: src.PDC1I1,
//     PDKWH1: src.PDKWH1 ?? p.pdkwh1,
//     PTOTKWH1: src.PTOTKWH1 ?? p.ptotkwh1,
//     POPV1: src.POPV1,
//     POPI1: src.POPI1,
//     POPFREQ1: src.POPFREQ1,
//     POPKW1: src.POPKW1,
//     FAULTCODE: src.FAULTCODE ?? p.CFLTBIT,
//     rpm: p.rpm,
//     timestamp: src.TIMESTAMP ?? p.timestamp,
//   };
// };

// /* ================= HELPERS ================= */

// const fmtNum = (v: any, digits = 1) => {
//   if (v === undefined || v === null || v === '') return '--';
//   const n = Number(v);
//   return Number.isFinite(n) ? n.toLocaleString('en-IN', { maximumFractionDigits: digits }) : '--';
// };

// /* ================= SCREEN ================= */

// export default function StatisticsScreen() {
//   const insets = useSafeAreaInsets();
//   const [stats, setStats] = useState<StatsPayload | null>(null);
//   const { imei, setImei } = useImei();
//   const router = useRouter();

//   /* ================= APP STATE ================= */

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

//     const subscription = AppState.addEventListener('change', handleAppStateChange);

//     return () => {
//       subscription.remove();
//     };
//   }, [imei]);

//   /* ================= WEBSOCKET ================= */

//   useEffect(() => {
//     if (!imei) return;
//     /* 1️ LOAD SNAPSHOT */
//     (async () => {
//       try {
//         const res = await getLastPumpHistory(imei);
//         const list = res.data?.data;
//         if (!Array.isArray(list) || !list[0]?.payload) return;

//         setStats(
//           normalizeStats({
//             ...list[0].payload,
//             TIMESTAMP: list[0].timestamp,
//           })
//         );
//       } catch (e) {
//         console.log('[STATISTICS] Snapshot error', e);
//       }
//     })();

//     /*  START REALTIME (ONLY IF WEB IS OFF) */
//     (async () => {
//       try {
//         await api.post('/set-realtime-frequency', {
//           imei,
//           frequency: 35,
//           deviceData: {
//             IMEI: imei,
//             CMD: 'READ',
//             TYPE: 'ONDEMAND',
//             MSGID: imei,
//             TIMESTAMP: new Date().toISOString(),
//           },
//         });
//       } catch (e) {
//         console.log('[STATISTICS] Realtime start failed', e);
//       }
//     })();

//     /* 3️ WEBSOCKET */
//     const wsHandler = (msg: any) => {
//       if (msg.type !== 'pump-data') return;

//       const wsImei = msg?.data?.imei || msg?.imei;
//       if (String(wsImei) !== String(imei)) return;

//       const payload = msg?.data?.data || msg?.data;
//       setStats((prev) => ({
//         ...(prev ?? {}),
//         ...normalizeStats(payload),
//       }));
//     };

//     connectWS(wsHandler);

//     return () => {
//       console.log('[STATISTICS] Screen closed');
//       api.post('/remove-realtime-frequency', { imei }).catch(() => {});
//       disconnectWS(wsHandler);
//     };
//   }, [imei]);

//   const handleLogout = async () => {
//     await setImei(null);
//     //  Local UI cleanup
//     setStats(null);
//     // WS disconnect
//     disconnectWS();

//     router.replace('/(Auth)/login');
//   };

//   /* ================= TIME FORMAT ================= */
//   const formatTime = (ts?: string) => {
//     if (!ts) return '--';
//     const d = new Date(ts);
//     return d.toLocaleString('en-IN', {
//       day: '2-digit',
//       month: 'short',
//       hour: '2-digit',
//       minute: '2-digit',
//       hour12: true,
//     });
//   };

//   return (
//     <View style={styles.root}>
//       <StatusBar backgroundColor="#ffffff" barStyle="dark-content" />

//       {/* ================= HEADER ================= */}
//       <View style={[styles.header, { paddingTop: 15 + insets.top }]}>
//         <View style={styles.headerLeft}>
//           <MaterialIcons name="equalizer" size={26} color={C.orange} />
//           <View style={{ marginLeft: 8 }}>
//             <Text style={styles.headerTitle}>Statistics</Text>
//             <Text style={styles.headerSub}>{imei ? `IMEI ${imei}` : 'Solar pump'}</Text>
//           </View>
//         </View>

//         <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
//           <MaterialIcons name="logout" size={20} color="#ffffff" />
//         </TouchableOpacity>
//       </View>

//       {/* ================= CONTENT ================= */}
//       <ScrollView
//         contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
//         showsVerticalScrollIndicator={false}
//       >
//         <Text style={styles.updated}>Last update {formatTime(stats?.timestamp)}</Text>

//         {/* ENERGY */}
//         <Text style={styles.section}>ENERGY</Text>
//         <View style={styles.row}>
//           <StatCard icon="wb-sunny" tint={C.orange} title="Today energy" value={fmtNum(stats?.PDKWH1, 1)} unit="kWh" />
//           <StatCard icon="bolt" tint={C.blue} title="Total energy" value={fmtNum(stats?.PTOTKWH1, 1)} unit="kWh" />
//         </View>

//         {/* RUN HOURS */}
//         <Text style={styles.section}>RUN HOURS</Text>
//         <View style={styles.row}>
//           <StatCard icon="schedule" tint={C.blue} title="Today run" value={stats?.PDHR1 ?? '--'} unit="Hr" />
//           <StatCard icon="history" tint="#1e40af" title="Total run" value={stats?.PTOTHR1 ?? '--'} unit="Hr" />
//         </View>

//         {/* WATER */}
//         <Text style={styles.section}>WATER DISCHARGE</Text>
//         <View style={styles.row}>
//           <StatCard icon="water-drop" tint={C.cyan} title="Today water" value={stats?.POPDWD1 ?? '--'} unit="Liter" />
//           <StatCard
//             icon="waves"
//             tint="#0284c7"
//             title="Total water"
//             value={stats?.POPTOTWD1 != null ? Number(stats.POPTOTWD1).toFixed(2) : '--'}
//             unit="Liter"
//           />
//         </View>
//       <StatisticsChart />
//       </ScrollView>
//     </View>
//   );
// }

// /* ================= COMPONENT ================= */

// const StatCard = ({
//   icon,
//   tint,
//   title,
//   value,
//   unit,
// }: {
//   icon: React.ComponentProps<typeof MaterialIcons>['name'];
//   tint: string;
//   title: string;
//   value: string | number;
//   unit: string;
// }) => (
//   <View style={styles.statCard}>
//     <View style={[styles.statIcon, { backgroundColor: tint + '1f' }]}>
//       <MaterialIcons name={icon} size={20} color={tint} />
//     </View>
//     <View style={{ flex: 1 }}>
//       <Text style={styles.statTitle} numberOfLines={1}>
//         {title}
//       </Text>
//       <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
//         {value} <Text style={styles.statUnit}>{unit}</Text>
//       </Text>
//     </View>
//   </View>
// );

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
//   scrollContent: { padding: 16 },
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
//   updated: { fontSize: 11, color: C.mute, textAlign: 'center', marginBottom: 14 },
//   section: { fontSize: 13, fontWeight: '900', color: C.blue, marginBottom: 10 },
//   row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 18 },
//   statCard: {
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
//   statIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
//   statTitle: { fontSize: 11, color: C.sub, fontWeight: '600' },
//   statValue: { fontSize: 19, fontWeight: '900', color: C.text, marginTop: 1 },
//   statUnit: { fontSize: 11, fontWeight: '700', color: C.sub },
// });

import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  AppState,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useImei } from "../context/ImeiContext";
import api from "../services/api";
import { getLastPumpHistory } from "../services/deviceApi";
import { connectWS, disconnectWS } from "../services/socket";
import StatisticsChart from "./StatisticsChart";
import { C, shadow } from "./theme";

/* ================= TYPES ================= */

// type StatsPayload = {
//   PDHR1?: string;
//   PTOTHR1?: string;
//   POPDWD1?: string;
//   POPTOTWD1?: string;
//   POPFLW1?: string;
//   CINVTEMP?: string;
//   PDKWH1?: number;
//   PTOTKWH1?: number;
//   PDC1V1?: string;
//   PDC1I1?: string;
//   POPI1?: string;
//   POPV1?: string;
//   POPFREQ1?: string;
//   POPKW1?: string;
//   FAULTCODE?: string;
//   rpm?: number;
//   timestamp?: string;
// };

/* CHANGE */
type StatsPayload = {
  // TI Inverter Data Frame fields
  IST?: string; // Inverter Status
  DCV1?: string; // DC-1 Voltage
  DCI1?: string; // DC-1 Current
  DCKW1?: string; // DC-1 Power
  VN?: string; // Phase to Neutral voltage
  I?: string; // Phase current
  POW?: string; // Active Power
  TKWH?: string; // Today Generated Energy
  TON?: string; // Today on Time of Inverter
  LKWH?: string; // Lifetime Generated Energy
  LON?: string; // Lifetime running hours
  TEMP?: string; // Inverter Temperature
  FREQ?: string; // Frequency
  PF?: string; // Power Factor
  APOW?: string; // Apparent power
  RPOW?: string; // Reactive power
  FT1?: string; // Fault-1
  FT2?: string; // Fault-2
  FT3?: string; // Fault-3
  FT4?: string; // Fault-4
  FT5?: string; // Fault-5
  CMGENEN?: string; // Monthly Generated Energy
  CGRIDVOL?: string; // Grid Voltage
  CGRIDCUR?: string; // Grid Current
  CGRIDPOW?: string; // Grid Power
  CGRIDFREQ?: string; // Grid Frequency
  timestamp?: string;
};

/* ================= NORMALIZER ================= */

// const normalizeStats = (p: any): StatsPayload => {
//   const src = p?.payload ?? p;
//   return {
//     PDHR1: src.PDHR1 ?? p.PDHR1,
//     PTOTHR1: src.PTOTHR1 ?? p.PTOTHR1,
//     POPDWD1: src.POPDWD1 ?? p.POPDWD1,
//     POPTOTWD1: src.POPTOTWD1,
//     POPFLW1: src.POPFLW1 ?? p.popflw1,
//     CINVTEMP: src.CINVTEMP,
//     PDC1V1: src.PDC1V1,
//     PDC1I1: src.PDC1I1,
//     PDKWH1: src.PDKWH1 ?? p.pdkwh1,
//     PTOTKWH1: src.PTOTKWH1 ?? p.ptotkwh1,
//     POPV1: src.POPV1,
//     POPI1: src.POPI1,
//     POPFREQ1: src.POPFREQ1,
//     POPKW1: src.POPKW1,
//     FAULTCODE: src.FAULTCODE ?? p.CFLTBIT,
//     rpm: p.rpm,
//     timestamp: src.TIMESTAMP ?? p.timestamp,
//   };
// };

/* CHANGE */
const normalizeStats = (p: any): StatsPayload => {
  const src = p?.payload ?? p;
  return {
    // Direct TI Inverter parameters:
    IST: src.IST ?? src.ist ?? p.ist,
    DCV1: src.DCV1 ?? src.dcv1 ?? src.PDC1V1 ?? p.dcv1,
    DCI1: src.DCI1 ?? src.dci1 ?? src.PDC1I1 ?? p.dci1,
    DCKW1: src.DCKW1 ?? src.dckw1 ?? p.dckw1,
    VN: src.VN ?? src.vn ?? src.POPV1 ?? p.vn,
    I: src.I ?? src.i ?? src.POPI1 ?? p.i,
    POW: src.POW ?? src.pow ?? src.POPKW1 ?? p.pow,
    TKWH: src.TKWH ?? src.tkwh ?? src.PDKWH1 ?? p.tkwh ?? p.pdkwh1,
    TON: src.TON ?? src.ton ?? src.PDHR1 ?? p.ton,
    LKWH: src.LKWH ?? src.lkwh ?? src.PTOTKWH1 ?? p.lkwh ?? p.ptotkwh1,
    LON: src.LON ?? src.lon ?? src.PTOTHR1 ?? p.lon,
    TEMP: src.TEMP ?? src.temp ?? src.CINVTEMP ?? p.temp,
    FREQ: src.FREQ ?? src.freq ?? src.POPFREQ1 ?? p.freq,
    PF: src.PF ?? src.pf ?? p.pf,
    APOW: src.APOW ?? src.apow ?? p.apow,
    RPOW: src.RPOW ?? src.rpow ?? p.rpow,
    FT1: src.FT1 ?? src.ft1 ?? p.ft1,
    FT2: src.FT2 ?? src.ft2 ?? p.ft2,
    FT3: src.FT3 ?? src.ft3 ?? p.ft3,
    FT4: src.FT4 ?? src.ft4 ?? p.ft4,
    FT5: src.FT5 ?? src.ft5 ?? p.ft5,
    CMGENEN: src.CMGENEN ?? src.cmgenen ?? p.cmgenen,
    CGRIDVOL: src.CGRIDVOL ?? src.cgridvol ?? p.cgridvol,
    CGRIDCUR: src.CGRIDCUR ?? src.cgridcur ?? p.cgridcur,
    CGRIDPOW: src.CGRIDPOW ?? src.cgridpow ?? p.cgridpow,
    CGRIDFREQ: src.CGRIDFREQ ?? src.cgridfreq ?? p.cgridfreq,

    timestamp: src.TIMESTAMP ?? src.timestamp ?? p.TIMESTAMP ?? p.timestamp,
  };
};

/* ================= HELPERS ================= */

const fmtNum = (v: any, digits = 1) => {
  if (v === undefined || v === null || v === "") return "--";
  const n = Number(v);
  return Number.isFinite(n)
    ? n.toLocaleString("en-IN", { maximumFractionDigits: digits })
    : "--";
};

type ParamItem = {
  key: keyof StatsPayload;
  title: string;
  unit: string;
  icon: React.ComponentProps<typeof MaterialIcons>["name"];
  tint: string;
};

type ParamGroup = {
  id: string;
  title: string;
  color: string;
  items: ParamItem[];
};

const PARAM_GROUPS: ParamGroup[] = [
  {
    id: "energy",
    title: "Energy",
    color: C.solar,
    items: [
      { key: "TKWH", title: "Today Energy", unit: "kWh", icon: "wb-sunny", tint: C.solar },
      { key: "CMGENEN", title: "Monthly Energy", unit: "kWh", icon: "energy-savings-leaf", tint: C.battery },
      { key: "LKWH", title: "Lifetime Energy", unit: "kWh", icon: "bolt", tint: C.deep },
    ],
  },
  {
    id: "pv",
    title: "PV",
    color: C.solar,
    items: [
      { key: "DCKW1", title: "PV Power", unit: "kW", icon: "bolt", tint: C.solar },
      { key: "DCV1", title: "PV Voltage", unit: "V", icon: "flash-on", tint: C.deep },
      { key: "DCI1", title: "PV Current", unit: "A", icon: "electrical-services", tint: C.battery },
    ],
  },
  {
    id: "grid",
    title: "Grid",
    color: C.grid,
    items: [
      { key: "CGRIDPOW", title: "Grid Power", unit: "kW", icon: "power", tint: C.grid },
      { key: "CGRIDVOL", title: "Grid Voltage", unit: "V", icon: "electrical-services", tint: C.deep },
      { key: "CGRIDCUR", title: "Grid Current", unit: "A", icon: "flash-on", tint: C.load },
      { key: "CGRIDFREQ", title: "Grid Frequency", unit: "Hz", icon: "speed", tint: C.battery },
    ],
  },
  {
    id: "others",
    title: "Others",
    color: C.solar,
    items: [
      { key: "TEMP", title: "Inverter Temp", unit: "°C", icon: "device-thermostat", tint: C.solar },
      { key: "TON", title: "Today Running Hour", unit: "Hr", icon: "schedule", tint: C.load },
      { key: "LON", title: "Lifetime Running Hours", unit: "Hr", icon: "history", tint: C.deep },
    ],
  },
];

/* ================= SCREEN ================= */

export default function StatisticsScreen() {
  const insets = useSafeAreaInsets();
  const [stats, setStats] = useState<StatsPayload | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const { imei, setImei } = useImei();
  const router = useRouter();

  const toggleGroup = (id: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  /* ================= APP STATE ================= */
  useEffect(() => {
    if (!imei) return;

    const handleAppStateChange = async (nextState: string) => {
      if (nextState === "background" || nextState === "inactive") {
        try {
          await api.post("/remove-realtime-frequency", { imei });
        } catch (e) {
          console.log("[APP STATE] Failed to stop realtime", e);
        }
      }
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange,
    );
    return () => subscription.remove();
  }, [imei]);

  /* ================= WEBSOCKET ================= */
  useEffect(() => {
    if (!imei) return;

    (async () => {
      try {
        const res = await getLastPumpHistory(imei);
        console.log("[STATISTICS:PUMP_HISTORY_DATA]", imei, res.data);
        const list = res.data?.data;
        if (!Array.isArray(list)) return;
        setHistory(list);
        if (!list[0]?.payload) return;
        setStats(
          normalizeStats({ ...list[0].payload, TIMESTAMP: list[0].timestamp }),
        );
      } catch (e) {
        console.log("[STATISTICS] Snapshot error", e);
      }
    })();

    (async () => {
      try {
        await api.post("/set-realtime-frequency", {
          imei,
          frequency: 35,
          deviceData: {
            IMEI: imei,
            CMD: "READ",
            TYPE: "ONDEMAND",
            MSGID: imei,
            TIMESTAMP: new Date().toISOString(),
          },
        });
      } catch (e) {
        console.log("[STATISTICS] Realtime start failed", e);
      }
    })();

    const wsHandler = (msg: any) => {
      if (msg.type !== "pump-data") return;
      const wsImei = msg?.data?.imei || msg?.imei;
      if (String(wsImei) !== String(imei)) return;
      const payload = msg?.data?.data || msg?.data;
      setStats((prev) => ({ ...(prev ?? {}), ...normalizeStats(payload) }));
    };

    connectWS(wsHandler);

    return () => {
      api.post("/remove-realtime-frequency", { imei }).catch(() => {});
      disconnectWS(wsHandler);
    };
  }, [imei]);

  const handleLogout = async () => {
    await setImei(null);
    setStats(null);
    disconnectWS();
    router.replace("/(Auth)/login");
  };

  const formatTime = (ts?: string) => {
    if (!ts) return "--";
    const normalized =
      ts.includes(" ") && !ts.includes("T") ? ts.replace(" ", "T") : ts;
    const d = new Date(normalized);
    if (isNaN(d.getTime())) return "--";
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const live = !!stats?.timestamp;

  const serialNo =
    history[0]?.serialNo ??
    history[0]?.payload?.serialNo ??
    history[0]?.payload?.ASN_31 ??
    history[0]?.payload?.SERIALNO ??
    history[0]?.payload?.SRNO ??
    null;

  return (
    <View style={styles.root}>
      <StatusBar backgroundColor={C.header} barStyle="dark-content" />

      {/* ================= HEADER ================= */}
      <View style={[styles.header, { paddingTop: 15 + insets.top }]}>
        <View style={styles.headerLeft}>
          <View style={styles.headerIcon}>
            <MaterialIcons name="equalizer" size={24} color={C.solar} />
          </View>
          <View style={{ marginLeft: 10 }}>
            <Text style={styles.headerTitle}>Statistics</Text>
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

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <MaterialIcons name="logout" size={20} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {/* ================= CONTENT ================= */}
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.updatedPill}>
          <View
            style={[
              styles.liveDot,
              { backgroundColor: live ? C.battery : C.mute },
            ]}
          />
          <Text style={styles.updated}>
            Last update {formatTime(stats?.timestamp)}
          </Text>
        </View>
        {PARAM_GROUPS.map((group) => {
          const isCollapsed = !!collapsedGroups[group.id];
          return (
            <View key={group.id} style={styles.groupBlock}>
              <SectionTitle
                color={group.color}
                title={group.title}
                count={group.items.length}
                collapsed={isCollapsed}
                onPress={() => toggleGroup(group.id)}
              />
              {!isCollapsed && (
                <View style={styles.grid}>
                  {group.items.map((item) => (
                    <StatCard
                      key={item.key}
                      icon={item.icon}
                      tint={item.tint}
                      title={item.title}
                      value={fmtNum(stats?.[item.key], 2)}
                      unit={item.unit}
                    />
                  ))}
                </View>
              )}
            </View>
          );
        })}
        <StatisticsChart history={history} />
      </ScrollView>
    </View>
  );
}

/* ================= COMPONENTS ================= */

const SectionTitle = ({
  title,
  color,
  count,
  collapsed,
  onPress,
}: {
  title: string;
  color: string;
  count: number;
  collapsed: boolean;
  onPress: () => void;
}) => (
  <TouchableOpacity
    style={styles.sectionRow}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View style={styles.sectionLeft}>
      <View style={[styles.sectionBar, { backgroundColor: color }]} />
      <Text style={styles.section}>{title}</Text>
      <View style={styles.sectionBadge}>
        <Text style={styles.sectionBadgeText}>{count}</Text>
      </View>
    </View>
    <MaterialIcons
      name={collapsed ? "expand-more" : "expand-less"}
      size={20}
      color={C.sub}
    />
  </TouchableOpacity>
);

const StatCard = ({
  icon,
  tint,
  title,
  value,
  unit,
}: {
  icon: React.ComponentProps<typeof MaterialIcons>["name"];
  tint: string;
  title: string;
  value: string | number;
  unit: string;
}) => (
  <View style={[styles.statCard, { borderTopColor: tint }]}>
    <View style={[styles.statIcon, { backgroundColor: tint + "26" }]}>
      <MaterialIcons name={icon} size={20} color={tint} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.statTitle} numberOfLines={1}>
        {title}
      </Text>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value} <Text style={styles.statUnit}>{unit}</Text>
      </Text>
    </View>
  </View>
);

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  scrollContent: { padding: 16 },
  header: {
    backgroundColor: C.header,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    borderBottomWidth: 1,
    borderColor: C.border,
    ...shadow,
  },
  headerLeft: { flexDirection: "row", alignItems: "center" },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: C.solar + "22",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 20, fontWeight: "900", color: C.text },
  headerSub: { fontSize: 11, color: C.sub, marginTop: 1 },
  logoutBtn: {
    backgroundColor: C.red,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 12,
  },
  updatedPill: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 16,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4 },
  updated: { fontSize: 11, color: C.sub },
  groupBlock: {
    marginBottom: 14,
  },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sectionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionBar: { width: 4, height: 16, borderRadius: 2 },
  section: { fontSize: 14, fontWeight: "800", color: C.text },
  sectionBadge: {
    backgroundColor: C.cardAlt,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderWidth: 1,
    borderColor: C.border,
  },
  sectionBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: C.sub,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  statCard: {
    width: "48.5%",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: C.border,
    borderTopWidth: 2,
    ...shadow,
  },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  statTitle: { fontSize: 11, color: C.sub, fontWeight: "600" },
  statValue: { fontSize: 19, fontWeight: "900", color: C.text, marginTop: 1 },
  statUnit: { fontSize: 11, fontWeight: "700", color: C.sub },
});
