
// import React, { useMemo, useState } from 'react';
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   ScrollView,
// } from 'react-native';
// import { WebView } from 'react-native-webview';

// const C = {
//   bg: '#ffffff',
//   text: '#0f172a',
//   sub: '#64748b',
//   blue: '#2563eb',
//   orange: '#f59e0b',
//   border: '#e5e7eb',
// };

// // DUMMY DATA: Replace with your API response later.
// const DUMMY_HISTORY = {
//   Today: {
//     categories: ['6 AM', '8 AM', '10 AM', '12 PM', '2 PM', '4 PM', '6 PM'],
//     energy: [0.4, 1.2, 2.5, 4.1, 5.8, 6.5, 6.8],
//     water: [120, 350, 680, 1050, 1450, 1680, 1750],
//     runHours: [0.5, 1.1, 2.2, 3.4, 4.6, 5.4, 5.8],
//   },
//   Yesterday: {
//     categories: ['6 AM', '8 AM', '10 AM', '12 PM', '2 PM', '4 PM', '6 PM'],
//     energy: [0.3, 1.0, 2.2, 3.8, 5.2, 6.1, 6.4],
//     water: [100, 300, 600, 950, 1300, 1570, 1650],
//     runHours: [0.4, 1.0, 2.0, 3.2, 4.4, 5.2, 5.6],
//   },
//   Weekly: {
//     categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
//     energy: [5.2, 6.1, 5.8, 6.7, 6.4, 7.0, 6.8],
//     water: [1400, 1580, 1500, 1750, 1680, 1850, 1750],
//     runHours: [4.5, 5.1, 4.9, 5.6, 5.3, 5.9, 5.7],
//   },
//   Monthly: {
//     categories: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
//     energy: [35.2, 39.5, 41.2, 38.7],
//     water: [8500, 9200, 9800, 9000],
//     runHours: [29.5, 32.1, 34.4, 31.8],
//   },
// };

// type Period = keyof typeof DUMMY_HISTORY;
// type Metric = 'Energy' | 'Water' | 'Run Hours';

// const PERIODS: Period[] = [
//   'Today',
//   'Yesterday',
//   'Weekly',
//   'Monthly',
// ];

// const METRICS: Metric[] = ['Energy', 'Water', 'Run Hours'];

// const METRIC_CONFIG = {
//   Energy: {
//     key: 'energy' as const,
//     color: '#2563eb',
//     unit: 'kWh',
//     label: 'Energy',
//   },
//   Water: {
//     key: 'water' as const,
//     color: '#0ea5e9',
//     unit: 'Liter',
//     label: 'Water Discharge',
//   },
//   'Run Hours': {
//     key: 'runHours' as const,
//     color: '#f59e0b',
//     unit: 'Hours',
//     label: 'Run Hours',
//   },
// };

// export default function StatisticsChart() {
//   const [period, setPeriod] = useState<Period>('Today');
//   const [metric, setMetric] = useState<Metric>('Energy');

//   const chartHtml = useMemo(() => {
//     const history = DUMMY_HISTORY[period];
//     const config = METRIC_CONFIG[metric];

//     const categories = JSON.stringify(history.categories);
//     const values = JSON.stringify(history[config.key]);

//     return `
//       <!DOCTYPE html>
//       <html>
//       <head>
//         <meta name="viewport"
//           content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
//         <style>
//           * { box-sizing: border-box; }
//           html, body {
//             margin: 0;
//             padding: 0;
//             background: #ffffff;
//             font-family: Arial, sans-serif;
//             overflow: hidden;
//           }
//           #chart { width: 100%; height: 285px; }
//         </style>
//       </head>
//       <body>
//         <div id="chart"></div>
//         <script src="https://code.highcharts.com/highcharts.js"></script>
//         <script>
//           Highcharts.chart('chart', {
//             chart: {
//               type: 'areaspline',
//               height: 285,
//               backgroundColor: '#ffffff',
//               spacing: [12, 8, 8, 4],
//               animation: true
//             },
//             title: { text: null },
//             credits: { enabled: false },
//             exporting: { enabled: false },
//             legend: { enabled: false },
//             xAxis: {
//               categories: ${categories},
//               lineColor: '#e5e7eb',
//               tickColor: '#e5e7eb',
//               labels: {
//                 style: {
//                   color: '#64748b',
//                   fontSize: '10px'
//                 }
//               }
//             },
//             yAxis: {
//               title: { text: null },
//               gridLineColor: '#f1f5f9',
//               min: 0,
//               labels: {
//                 style: {
//                   color: '#64748b',
//                   fontSize: '10px'
//                 }
//               }
//             },
//             tooltip: {
//               shared: false,
//               valueSuffix: ' ${config.unit}',
//               borderRadius: 8
//             },
//             plotOptions: {
//               areaspline: {
//                 lineWidth: 3,
//                 marker: {
//                   enabled: true,
//                   radius: 3,
//                   lineWidth: 2,
//                   lineColor: '${config.color}',
//                   fillColor: '#ffffff'
//                 },
//                 fillOpacity: 0.12
//               },
//               series: {
//                 animation: true
//               }
//             },
//             series: [{
//               name: '${config.label}',
//               data: ${values},
//               color: '${config.color}'
//             }]
//           });
//         </script>
//       </body>
//       </html>
//     `;
//   }, [period, metric]);

//   const history = DUMMY_HISTORY[period];
//   const config = METRIC_CONFIG[metric];
//   const values = history[config.key];
//   const total = values.reduce((sum, value) => sum + value, 0);
//   const peak = Math.max(...values);

//   return (
//     <View style={styles.container}>
//       <Text style={styles.heading}>Historical Statistics</Text>
//       <Text style={styles.subtitle}>
//         Track your Inverter performance
//       </Text>

//       {/* Period filter */}
//       <View style={styles.filterRow}>
//         {PERIODS.map((item) => {
//           const selected = period === item;

//           return (
//             <TouchableOpacity
//               key={item}
//               activeOpacity={0.8}
//               onPress={() => setPeriod(item)}
//               style={[
//                 styles.filterButton,
//                 selected && styles.activeFilter,
//               ]}
//             >
//               <Text
//                 style={[
//                   styles.filterText,
//                   selected && styles.activeFilterText,
//                 ]}
//               >
//                 {item}
//               </Text>
//             </TouchableOpacity>
//           );
//         })}
//       </View>

//       {/* Metric selector */}
//       <ScrollView
//         horizontal
//         showsHorizontalScrollIndicator={false}
//         contentContainerStyle={styles.metricRow}
//       >
//         {METRICS.map((item) => {
//           const selected = metric === item;

//           return (
//             <TouchableOpacity
//               key={item}
//               onPress={() => setMetric(item)}
//               style={[
//                 styles.metricButton,
//                 selected && {
//                   borderColor: METRIC_CONFIG[item].color,
//                   backgroundColor: METRIC_CONFIG[item].color + '12',
//                 },
//               ]}
//             >
//               <View
//                 style={[
//                   styles.dot,
//                   { backgroundColor: METRIC_CONFIG[item].color },
//                 ]}
//               />
//               <Text
//                 style={[
//                   styles.metricText,
//                   selected && { color: METRIC_CONFIG[item].color },
//                 ]}
//               >
//                 {item}
//               </Text>
//             </TouchableOpacity>
//           );
//         })}
//       </ScrollView>

//       {/* Summary */}
//       <View style={styles.summaryRow}>
//         <View style={styles.summaryCard}>
//           <Text style={styles.summaryLabel}>
//             Total {metric}
//           </Text>
//           <Text
//             style={[styles.summaryValue, { color: config.color }]}
//             numberOfLines={1}
//             adjustsFontSizeToFit
//           >
//             {total.toLocaleString('en-IN', {
//               maximumFractionDigits: 1,
//             })}{' '}
//             <Text style={styles.unit}>{config.unit}</Text>
//           </Text>
//         </View>

//         <View style={styles.summaryCard}>
//           <Text style={styles.summaryLabel}>Peak value</Text>
//           <Text
//             style={[styles.summaryValue, { color: config.color }]}
//             numberOfLines={1}
//             adjustsFontSizeToFit
//           >
//             {peak.toLocaleString('en-IN', {
//               maximumFractionDigits: 1,
//             })}{' '}
//             <Text style={styles.unit}>{config.unit}</Text>
//           </Text>
//         </View>
//       </View>

//       {/* Highcharts */}
//       <View style={styles.chartContainer}>
//         <Text style={styles.chartTitle}>
//           {config.label} Trend
//         </Text>
//         <Text style={styles.chartSubtitle}>
//           {period === 'Today'
//             ? "Today's hourly readings"
//             : period === 'Yesterday'
//             ? "Yesterday's readings"
//             : period === 'Weekly'
//             ? 'Last 7 days'
//             : 'Last 30 days'}
//         </Text>

//         <WebView
//           key={`${period}-${metric}`}
//           originWhitelist={['*']}
//           source={{ html: chartHtml }}
//           javaScriptEnabled
//           domStorageEnabled
//           scrollEnabled={false}
//           style={styles.webView}
//           mixedContentMode="always"
//         />
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     marginTop: 6,
//     marginBottom: 20,
//     padding: 15,
//     backgroundColor: '#ffffff',
//     borderRadius: 20,
//     borderWidth: 1,
//     borderColor: '#e5e7eb',
//   },
//   heading: {
//     fontSize: 18,
//     fontWeight: '900',
//     color: C.text,
//   },
//   subtitle: {
//     fontSize: 12,
//     color: C.sub,
//     marginTop: 4,
//   },
//   filterRow: {
//     flexDirection: 'row',
//     marginTop: 18,
//     padding: 4,
//     backgroundColor: '#f1f5f9',
//     borderRadius: 12,
//     gap: 4,
//   },
//   filterButton: {
//     flex: 1,
//     paddingVertical: 10,
//     alignItems: 'center',
//     justifyContent: 'center',
//     borderRadius: 9,
//   },
//   activeFilter: {
//     backgroundColor: '#2563eb',
//   },
//   filterText: {
//     fontSize: 11,
//     fontWeight: '700',
//     color: '#64748b',
//   },
//   activeFilterText: {
//     color: '#ffffff',
//   },
//   metricRow: {
//     flexDirection: 'row',
//     gap: 8,
//     paddingTop: 14,
//     paddingBottom: 8,
//   },
//   metricButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 10,
//     paddingVertical: 9,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: '#e5e7eb',
//     gap: 6,
//   },
//   dot: {
//     width: 7,
//     height: 7,
//     borderRadius: 4,
//   },
//   metricText: {
//     fontSize: 11,
//     color: '#64748b',
//     fontWeight: '700',
//   },
//   summaryRow: {
//     flexDirection: 'row',
//     gap: 10,
//     marginTop: 12,
//     marginBottom: 18,
//   },
//   summaryCard: {
//     flex: 1,
//     padding: 12,
//     borderRadius: 12,
//     backgroundColor: '#f8fafc',
//   },
//   summaryLabel: {
//     color: '#64748b',
//     fontSize: 11,
//     fontWeight: '600',
//   },
//   summaryValue: {
//     fontSize: 17,
//     fontWeight: '900',
//     marginTop: 6,
//   },
//   unit: {
//     fontSize: 10,
//     fontWeight: '600',
//     color: '#64748b',
//   },
//   chartContainer: {
//     borderWidth: 1,
//     borderColor: '#f1f5f9',
//     borderRadius: 14,
//     paddingTop: 14,
//     overflow: 'hidden',
//   },
//   chartTitle: {
//     fontSize: 14,
//     fontWeight: '800',
//     color: C.text,
//     paddingHorizontal: 12,
//   },
//   chartSubtitle: {
//     fontSize: 11,
//     color: C.sub,
//     marginTop: 4,
//     paddingHorizontal: 12,
//   },
//   webView: {
//     height: 290,
//     backgroundColor: '#ffffff',
//   },
//   disclaimer: {
//     fontSize: 10,
//     color: '#94a3b8',
//     textAlign: 'center',
//     marginTop: 12,
//   },
// });



import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { WebView } from 'react-native-webview';
import { C, shadow } from './theme';

// Fallback data when API history is not yet available.
const DUMMY_HISTORY = {
  Today: {
    categories: ['6 AM', '8 AM', '10 AM', '12 PM', '2 PM', '4 PM', '6 PM'],
    energy: [0.4, 1.2, 2.5, 4.1, 5.8, 6.5, 6.8],
    runHours: [0.5, 1.1, 2.2, 3.4, 4.6, 5.4, 5.8],
  },
  Yesterday: {
    categories: ['6 AM', '8 AM', '10 AM', '12 PM', '2 PM', '4 PM', '6 PM'],
    energy: [0.3, 1.0, 2.2, 3.8, 5.2, 6.1, 6.4],
    runHours: [0.4, 1.0, 2.0, 3.2, 4.4, 5.2, 5.6],
  },
  Weekly: {
    categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    energy: [5.2, 6.1, 5.8, 6.7, 6.4, 7.0, 6.8],
    runHours: [4.5, 5.1, 4.9, 5.6, 5.3, 5.9, 5.7],
  },
  Monthly: {
    categories: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    energy: [35.2, 39.5, 41.2, 38.7],
    runHours: [29.5, 32.1, 34.4, 31.8],
  },
};

type Period = keyof typeof DUMMY_HISTORY;
type Metric = 'Energy' | 'Run Hours';
type ChartSeries = { categories: string[]; energy: number[]; runHours: number[] };

const PERIODS: Period[] = ['Today', 'Yesterday', 'Weekly', 'Monthly'];
const METRICS: Metric[] = ['Energy', 'Run Hours'];

const METRIC_CONFIG = {
  Energy: { key: 'energy' as const, color: C.solar, unit: 'kWh', label: 'Energy' },
  'Run Hours': { key: 'runHours' as const, color: C.load, unit: 'Hours', label: 'Run Hours' },
};

const SUBTITLE: Record<Period, string> = {
  Today: "Today's hourly readings",
  Yesterday: "Yesterday's readings",
  Weekly: 'Last 7 days',
  Monthly: 'Last 30 days',
};

const toNum = (v: any) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const parseDate = (ts?: string) => {
  if (!ts) return null;
  const normalized = ts.includes(' ') && !ts.includes('T') ? ts.replace(' ', 'T') : ts;
  const d = new Date(normalized);
  return isNaN(d.getTime()) ? null : d;
};

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const buildHistorySeries = (items: any[]): Record<Period, ChartSeries> => {
  const parsed = items
    .map((item) => {
      const p = item?.payload ?? item ?? {};
      const d = parseDate(item?.timestamp ?? p.TIMESTAMP ?? p.timestamp);
      if (!d) return null;
      return {
        date: d,
        energy: toNum(p.TKWH ?? p.tkwh ?? p.PDKWH1 ?? p.pdkwh1),
        runHours: toNum(p.TON ?? p.ton ?? p.PDHR1 ?? p.pdhr1),
      };
    })
    .filter((x): x is { date: Date; energy: number; runHours: number } => x !== null)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  const formatTime = (d: Date) =>
    d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });

  const toSeries = (rows: typeof parsed, labelFn: (d: Date) => string): ChartSeries => ({
    categories: rows.map((r) => labelFn(r.date)),
    energy: rows.map((r) => r.energy),
    runHours: rows.map((r) => r.runHours),
  });

  // Group by day (taking latest/max daily counter per day) for Weekly & Monthly
  const byDay = new Map<string, { date: Date; energy: number; runHours: number }>();
  for (const r of parsed) {
    const key = `${r.date.getFullYear()}-${r.date.getMonth()}-${r.date.getDate()}`;
    const prev = byDay.get(key);
    if (!prev) {
      byDay.set(key, { ...r });
    } else {
      prev.energy = Math.max(prev.energy, r.energy);
      prev.runHours = Math.max(prev.runHours, r.runHours);
    }
  }
  const dailyRows = Array.from(byDay.values()).sort((a, b) => a.date.getTime() - b.date.getTime());

  const weekAgo = new Date(now);
  weekAgo.setDate(now.getDate() - 7);
  const monthAgo = new Date(now);
  monthAgo.setDate(now.getDate() - 30);

  return {
    Today: toSeries(parsed.filter((r) => sameDay(r.date, now)), formatTime),
    Yesterday: toSeries(parsed.filter((r) => sameDay(r.date, yesterday)), formatTime),
    Weekly: toSeries(
      dailyRows.filter((r) => r.date >= weekAgo),
      (d) => d.toLocaleDateString('en-IN', { weekday: 'short' }),
    ),
    Monthly: toSeries(
      dailyRows.filter((r) => r.date >= monthAgo),
      (d) => d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    ),
  };
};

export default function StatisticsChart({
  history = [],
  chartOnly = false,
}: {
  history?: any[];
  chartOnly?: boolean;
}) {
  const [period, setPeriod] = useState<Period>('Today');
  const [metric, setMetric] = useState<Metric>('Energy');

  const chartData = useMemo(() => {
    if (!history || history.length === 0) return DUMMY_HISTORY;
    return buildHistorySeries(history);
  }, [history]);

  const currentSeries = chartData[period];

  const chartHtml = useMemo(() => {
    const config = METRIC_CONFIG[metric];
    const categories = JSON.stringify(currentSeries.categories);
    const values = JSON.stringify(currentSeries[config.key]);

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
        <style>
          * { box-sizing: border-box; }
          html, body { margin:0; padding:0; background:${C.card}; font-family: Arial, sans-serif; overflow:hidden; }
          #chart { width:100%; height:285px; }
        </style>
      </head>
      <body>
        <div id="chart"></div>
        <script src="https://code.highcharts.com/highcharts.js"></script>
        <script>
          Highcharts.chart('chart', {
            chart: { type:'areaspline', height:285, backgroundColor:'${C.card}', spacing:[12,8,8,4], animation:true },
            title: { text:null },
            credits: { enabled:false },
            exporting: { enabled:false },
            legend: { enabled:false },
            xAxis: {
              categories: ${categories},
              lineColor:'${C.border}',
              tickColor:'${C.border}',
              labels: { style:{ color:'${C.sub}', fontSize:'10px' } }
            },
            yAxis: {
              title:{ text:null },
              gridLineColor:'${C.border}',
              gridLineDashStyle:'Dash',
              min:0,
              labels: { style:{ color:'${C.sub}', fontSize:'10px' } }
            },
            tooltip: {
              shared:false,
              valueSuffix:' ${config.unit}',
              borderRadius:10,
              backgroundColor:'${C.cardAlt}',
              borderColor:'${config.color}',
              style:{ color:'${C.text}' }
            },
            plotOptions: {
              areaspline: {
                lineWidth:3,
                marker:{ enabled:true, radius:3.5, lineWidth:2, lineColor:'${config.color}', fillColor:'${C.card}' },
                fillColor:{
                  linearGradient:{ x1:0, y1:0, x2:0, y2:1 },
                  stops:[[0,'${config.color}66'],[1,'${config.color}00']]
                }
              },
              series:{ animation:true }
            },
            series: [{ name:'${config.label}', data:${values}, color:'${config.color}' }]
          });
        </script>
      </body>
      </html>
    `;
  }, [currentSeries, metric]);

  const config = METRIC_CONFIG[metric];
  const values = currentSeries[config.key];
  const peak = values.length > 0 ? Math.max(...values) : 0;
  const total =
    period === 'Today' || period === 'Yesterday'
      ? peak
      : values.reduce((sum, v) => sum + v, 0);
  const fmt = (n: number) => n.toLocaleString('en-IN', { maximumFractionDigits: 1 });

  return (
    <View style={styles.container}>
      {!chartOnly && (
        <>
          <View style={styles.headRow}>
            <View style={[styles.headBar, { backgroundColor: config.color }]} />
            <View>
              <Text style={styles.heading}>Historical Statistics</Text>
              <Text style={styles.subtitle}>Track your inverter performance</Text>
            </View>
          </View>

          {/* Period filter */}
          <View style={styles.filterRow}>
            {PERIODS.map((item) => {
              const selected = period === item;
              return (
                <TouchableOpacity
                  key={item}
                  activeOpacity={0.8}
                  onPress={() => setPeriod(item)}
                  style={[styles.filterButton, selected && styles.activeFilter]}
                >
                  <Text style={[styles.filterText, selected && styles.activeFilterText]}>{item}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Metric selector */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.metricRow}>
            {METRICS.map((item) => {
              const selected = metric === item;
              const col = METRIC_CONFIG[item].color;
              return (
                <TouchableOpacity
                  key={item}
                  onPress={() => setMetric(item)}
                  style={[styles.metricButton, selected && { borderColor: col, backgroundColor: col + '22' }]}
                >
                  <View style={[styles.dot, { backgroundColor: col }]} />
                  <Text style={[styles.metricText, selected && { color: col }]}>{item}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Summary */}
          <View style={styles.summaryRow}>
            <View style={[styles.summaryCard, { borderLeftColor: config.color }]}>
              <Text style={styles.summaryLabel}>Total {metric}</Text>
              <Text style={[styles.summaryValue, { color: config.color }]} numberOfLines={1} adjustsFontSizeToFit>
                {fmt(total)} <Text style={styles.unit}>{config.unit}</Text>
              </Text>
            </View>
            <View style={[styles.summaryCard, { borderLeftColor: config.color }]}>
              <Text style={styles.summaryLabel}>Peak value</Text>
              <Text style={[styles.summaryValue, { color: config.color }]} numberOfLines={1} adjustsFontSizeToFit>
                {fmt(peak)} <Text style={styles.unit}>{config.unit}</Text>
              </Text>
            </View>
          </View>
        </>
      )}

      {/* Chart */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>{config.label} Trend</Text>
        <Text style={styles.chartSubtitle}>{SUBTITLE[period]}</Text>
        <WebView
          key={`${period}-${metric}-${history.length}`}
          originWhitelist={['*']}
          source={{ html: chartHtml }}
          javaScriptEnabled
          domStorageEnabled
          scrollEnabled={false}
          style={styles.webView}
          mixedContentMode="always"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 6,
    marginBottom: 20,
    padding: 16,
    backgroundColor: C.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: C.border,
    ...shadow,
  },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headBar: { width: 4, height: 34, borderRadius: 2 },
  heading: { fontSize: 18, fontWeight: '900', color: C.text },
  subtitle: { fontSize: 12, color: C.sub, marginTop: 2 },
  filterRow: {
    flexDirection: 'row',
    marginTop: 18,
    padding: 4,
    backgroundColor: C.bg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    gap: 4,
  },
  filterButton: { flex: 1, paddingVertical: 10, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  activeFilter: { backgroundColor: C.solar },
  filterText: { fontSize: 11, fontWeight: '700', color: C.sub },
  activeFilterText: { color: '#1a1200' },
  metricRow: { flexDirection: 'row', gap: 8, paddingTop: 14, paddingBottom: 8 },
  metricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.cardAlt,
    gap: 6,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  metricText: { fontSize: 11, color: C.sub, fontWeight: '700' },
  summaryRow: { flexDirection: 'row', gap: 10, marginTop: 12, marginBottom: 18 },
  summaryCard: {
    flex: 1,
    padding: 12,
    borderRadius: 14,
    backgroundColor: C.cardAlt,
    borderLeftWidth: 3,
  },
  summaryLabel: { color: C.sub, fontSize: 11, fontWeight: '600' },
  summaryValue: { fontSize: 18, fontWeight: '900', marginTop: 6 },
  unit: { fontSize: 10, fontWeight: '600', color: C.sub },
  chartContainer: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
    paddingTop: 14,
    overflow: 'hidden',
    backgroundColor: C.card,
  },
  chartTitle: { fontSize: 14, fontWeight: '800', color: C.text, paddingHorizontal: 12 },
  chartSubtitle: { fontSize: 11, color: C.sub, marginTop: 4, paddingHorizontal: 12 },
  webView: { height: 290, backgroundColor: C.card },
});
