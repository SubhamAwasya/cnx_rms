import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useImei } from '../context/ImeiContext';
import { resetFaultForMobile } from '../services/faultApi';
import { connectWS, disconnectWS } from '../services/socket';
import api from '../services/api';
import { useRouter } from 'expo-router';

/* ================= FAULT MAP ================= */
const FAULT_MAP: Record<string | number, string> = {
  // Legacy / bitmask codes
  1: 'DC Bus Over Voltage',
  2: 'DC Bus Under Voltage',
  4: 'VFD Over Temperature',
  8: 'Output Over Voltage',
  16: 'Output Overload',
  32: 'Output Short Circuit',
  64: 'Load Dry Run',
  128: 'Input Unbalance',
  256: 'Output Open',
  512: 'High Inrush Current',
  1024: 'Low Power',

  // TI Inverter Fault labels/codes
  FT1: 'Fault 1',
  FT2: 'Fault 2',
  FT3: 'Fault 3',
  FT4: 'Fault 4',
  FT5: 'Fault 5',
};

const getFaultDescription = (code?: string | number) => {
  if (code === undefined || code === null) return 'Unknown Fault';
  const str = String(code).trim();
  const num = Number(code);
  return (
    FAULT_MAP[str] ||
    (!isNaN(num) ? FAULT_MAP[num] : undefined) ||
    `Fault ${str}`
  );
};

const isSameFault = (a: any, b: any) =>
  String(a.faultCode) === String(b.faultCode) &&
  a.timestamp === b.timestamp &&
  a.imei === b.imei;


const formatTime = (ts: string) => {
  if (!ts) return '--';
  const normalized = ts.includes(' ') && !ts.includes('T') ? ts.replace(' ', 'T') : ts;
  const d = new Date(normalized);
  if (isNaN(d.getTime())) return '--';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function FaultScreen() {
  const insets = useSafeAreaInsets();
  const { imei, setImei } = useImei();
  const [faults, setFaults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);
  const [resetting, setResetting] = useState(false);
  const router = useRouter();


  /* ================= LOAD FAULTS (BACKEND DRIVEN) ================= */
  const loadFaults = async (reset = false) => {
    if (loading || !imei) return;

    try {
      setLoading(true);
      const currentPage = reset ? 1 : page;

      const res = await api.get(`/mobile/faults/${imei}`, {
        params: {
          page: currentPage,
          limit: 10,
          fromDate: fromDate
            ? fromDate.toISOString().split('T')[0]
            : undefined,
          toDate: toDate
            ? toDate.toISOString().split('T')[0]
            : undefined,
        },
      });

      const list = res.data?.data || [];
      setFaults(prev => (reset ? list : [...prev, ...list]));
      setHasMore(list.length === 10);
      setPage(currentPage + 1);
    } catch (err) {
      console.log('Fault API error:', err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= INITIAL + FILTER CHANGE ================= */
  useEffect(() => {
    setPage(1);
    loadFaults(true);
  }, [imei, fromDate, toDate]);

  const clearFilters = () => {
    setFromDate(null);
    setToDate(null);
    setPage(1);
    loadFaults(true);
  };

  useEffect(() => {
    if (!imei) return;
    const extractFaults = (data: any) => {
      const payload = data?.payload ?? data;
      const list: Array<string | number> = [];

      // Check TI Inverter FT1..FT5 keys
      ['FT1', 'FT2', 'FT3', 'FT4', 'FT5'].forEach((key) => {
        const val = payload?.[key] ?? payload?.[key.toLowerCase()];
        if (
          val !== undefined &&
          val !== null &&
          String(val).trim() !== '' &&
          String(val).trim() !== '0' &&
          String(val).trim() !== '0.00'
        ) {
          list.push(`${key}: ${String(val).trim()}`);
        }
      });

      // Fallback to legacy FAULTCODE / CFLTBIT if no FT faults found
      if (list.length === 0) {
        const legacyCode =
          data?.FAULTCODE ??
          payload?.CFLTBIT ??
          payload?.FAULTCODE ??
          payload?.faultCode;
        if (legacyCode && Number(legacyCode) !== 0) {
          list.push(Number(legacyCode));
        }
      }

      return {
        faults: list,
        timestamp:
          payload?.TIMESTAMP ??
          payload?.timestamp ??
          data?.timestamp ??
          new Date().toISOString(),
      };
    };

    const faultWSHandler = (msg: any) => {
      if (msg.type === 'pump-data' || msg.type === 'pump-history-data') {
        const data = msg.data?.data ?? msg.data;
        const msgImei = data?.imei ?? data?.IMEI ?? msg.data?.imei;
        if (!data || (msgImei && String(msgImei) !== String(imei))) return;

        const { faults: extractedFaults, timestamp } = extractFaults(data);
        if (extractedFaults.length === 0) return;

        const newItems = extractedFaults.map((code) => ({
          imei,
          faultCode: code,
          severity: 'CRITICAL',
          timestamp,
        }));

        setFaults((prev) => {
          const unique = newItems.filter(
            (item) => !prev.some((f) => isSameFault(f, item))
          );
          if (unique.length === 0) return prev;
          return [...unique, ...prev];
        });
      }
    };

    connectWS(faultWSHandler);
    return () => disconnectWS(faultWSHandler);
  }, [imei]);



  /* ================= Fault Reset ================= */
  const handleFaultReset = async () => {
    if (!imei || resetting) return;

    try {
      setResetting(true);
      await resetFaultForMobile(imei);
      console.log('Fault reset request sent');
      setPage(1);
      loadFaults(true);
    } catch (err) {
      console.log('Fault reset error:', err);
    } finally {
      setResetting(false);
    }
  };

  /* ================= LOGOUT ================= */

  const handleLogout = async () => {
    disconnectWS();
    await setImei(null);
    router.replace('/(Auth)/login');
  };

  return (
    <View style={styles.root}>

      {/* HEADER */}
      <View style={[styles.header, { paddingTop: 14 + insets.top }]}>
        <View style={styles.headerLeft}>
          <MaterialIcons name="report-problem" size={26} color="#dc2626" />
          <Text style={styles.headerTitle}>Faults</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>


          <MaterialIcons name="logout" size={20} color="#ffffffff" />
        </TouchableOpacity>
      </View>


      {/* FILTER */}
      <View style={styles.filterCard}>
        <View style={styles.dateRow}>
          <TouchableOpacity
            style={styles.dateChip}
            onPress={() => setShowFromPicker(true)}
          >




            <MaterialIcons name="event" size={16} color="#003cff" />
            <Text style={{ fontSize: 13, fontWeight: '800', color: '#1f2937' }}>
              {fromDate ? fromDate.toDateString() : 'From'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.dateChip}
            onPress={() => setShowToPicker(true)}
          >
            <MaterialIcons name="event" size={16} color="#003cff" />
            <Text style={{ fontSize: 13, fontWeight: '800', color: '#1f2937' }}>
              {toDate ? toDate.toDateString() : 'To'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.resetIcon} onPress={clearFilters}>
            <MaterialIcons name="refresh" size={20} color="#dc2626" />
          </TouchableOpacity>
        </View>
      </View>

      {/* FAULT RESET */}
      <View style={styles.resetWrap}>
        <TouchableOpacity
          style={[
            styles.resetBtn,
            resetting && { opacity: 0.6 }
          ]}
          disabled={resetting}
          onPress={handleFaultReset}
        >
          <MaterialIcons name="sync-problem" size={20} color="#fff" />
          <Text style={styles.resetText}>
            {resetting ? 'RESETTING...' : 'RESET FAULT'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* LIST */}
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 24 }
        ]}
      >

        {faults.map((f, idx) => (
          <View
            key={idx}
            style={[
              styles.card,
              {
                borderLeftColor:
                  f.severity === 'CRITICAL' ? '#dc2626' : '#f59e0b',
              },
            ]}
          >
            <Text
              style={[
                styles.msg,
                { color: f.severity === 'CRITICAL' ? '#dc2626' : '#f59e0b' },
              ]}
            >
              {getFaultDescription(f.faultCode)}
            </Text>
            <Text style={styles.imei}>IMEI: {f.imei}</Text>
            <Text style={styles.meta}>{formatTime(f.timestamp)}</Text>
            <Text style={styles.code}>Code: {f.faultCode}</Text>
          </View>
        ))}

        {hasMore && !loading && (
          <TouchableOpacity
            style={styles.loadMore}
            onPress={() => loadFaults(false)}
          >
            <Text style={styles.loadMoreText}>Load More</Text>
          </TouchableOpacity>
        )}

        {loading && <Text style={styles.loading}>Loading…</Text>}
      </ScrollView>

      {/* DATE PICKERS */}
      {showFromPicker && (
        <DateTimePicker
          value={fromDate || new Date()}
          mode="date"
          onChange={(e, d) => {
            setShowFromPicker(false);
            if (d) setFromDate(d);
          }}
        />
      )}

      {showToPicker && (
        <DateTimePicker
          value={toDate || new Date()}
          mode="date"
          onChange={(e, d) => {
            setShowToPicker(false);
            if (d) setToDate(d);
          }}
        />
      )}
    </View>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    backgroundColor: '#ffffff',
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    elevation: 6,
  },


  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0f172a',
    marginLeft: 8,
  },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dc2626',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },

  resetWrap: {
    paddingHorizontal: 16,
    marginBottom: 6,
    marginTop: 10,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dc2626',
    paddingVertical: 12,
    borderRadius: 14,
    gap: 8,
  },

  resetText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 14,
  },

  // filterCard: {
  //   backgroundColor: '#fff',
  //   margin: 16,
  //   padding: 14,
  //   borderRadius: 18,
  //   borderWidth: 1,
  //   borderColor: '#e5e7eb',
  // },
  // dateRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  // dateChip: {
  //   flex: 1,
  //   flexDirection: 'row',
  //   gap: -3,
  //   padding: 8,
  //   borderRadius: 10,
  //   borderWidth: 1,
  // },
  // resetIcon: { padding: 10, borderRadius: 14, backgroundColor: '#fee2e2' },

  filterCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 10,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    elevation: 2, // Android shadow
  },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  dateChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#f9fafb',
  },

  resetIcon: {
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#fee2e2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scroll: { padding: 16 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    borderLeftWidth: 5,
    // borderWidth: 0.1,
  },
  msg: { fontSize: 15, fontWeight: '900' },
  imei: { marginTop: 6, fontSize: 12 },
  meta: { fontSize: 12, color: '#64748b' },
  code: { fontSize: 12, fontWeight: '800' },
  loading: { textAlign: 'center', marginVertical: 20 },
  loadMore: {
    alignSelf: 'center',
    marginVertical: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#2563eb',
    borderRadius: 20,
  },
  loadMoreText: { color: '#fff', fontWeight: '800' },
});