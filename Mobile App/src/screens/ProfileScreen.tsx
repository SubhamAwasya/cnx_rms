import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useImei } from '../context/ImeiContext';
import { connectWS, disconnectWS } from '../services/socket';
import MapWebView from './MapWebView';
import AboutModal from './AboutModal';
import { getLastPumpHistory } from '../services/deviceApi';
import { useRouter } from 'expo-router';


export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { imei, setImei, location, setLocation } = useImei();

  const [address, setAddress] = React.useState<string | null>(null);
  const [showAbout, setShowAbout] = React.useState(false);
  const router = useRouter();


  /* ================= LOCATION HELPERS ================= */


 const dmmToDecimal = (val: string | number | null | undefined): number | undefined => {
  if (val == null) return undefined;
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val !== "string") return undefined;

  let s = val.trim().toUpperCase();
  if (!s) return undefined;

  let hemi: "N" | "S" | "E" | "W" | null = null;
  const last = s.slice(-1);
  if (/[NSEW]/.test(last)) {
    hemi = last as "N" | "S" | "E" | "W";
    s = s.slice(0, -1);
  }

  s = s.replace(/[^\d.]/g, "");
  if (!s) return undefined;

  const num = parseFloat(s);
  if (!Number.isFinite(num)) return undefined;

  const parts = s.split(".");
  if (parts[0].length <= 2) {
    const result = hemi === "S" || hemi === "W" ? -Math.abs(num) : num;
    return result;
  } 
  
  else if (parts[0].length === 3) {
    const degrees = Math.floor(num / 10);
    const minutes = num - degrees * 10;
    let decimal = degrees + minutes / 60;
    if (hemi === "S" || hemi === "W") decimal = -decimal;
    return Number(decimal.toFixed(6));
  } 
  
  else if (parts[0].length === 4) {
    const degrees = Math.floor(num / 100);
    const minutes = num - degrees * 100;
    let decimal = degrees + minutes / 60;
    if (hemi === "S" || hemi === "W") decimal = -decimal;
    return Number(decimal.toFixed(6));
  }

  return undefined;
};


 const extractLatLng = (payload: any): { lat: number; lng: number } | null => {
  const rawLat = payload?.lat ?? payload?.CLAT ?? payload?.LAT;
  const rawLng = payload?.lng ?? payload?.lon ?? payload?.CLONG ?? payload?.LONG;

  const lat = dmmToDecimal(rawLat);
  const lng = dmmToDecimal(rawLng);

  // Only return if both lat and lng are numbers
  if (typeof lat !== "number" || typeof lng !== "number") return null;

  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
};



  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,
        { headers: { 'User-Agent': 'RMS-Mobile-App' } }
      );
      const json = await res.json();
      if (json?.display_name) setAddress(json.display_name);
    } catch { }
  };

  const loadLastHistory = async (imei: string) => {
    try {
      const res = await getLastPumpHistory(imei);

      const list = res.data?.data;

      //  no history
      if (!Array.isArray(list) || list.length === 0) return;

      //  latest record
      const lastItem = list[0];
      const payload = lastItem.payload;

      if (!payload) return;

      const loc = extractLatLng(payload);
      if (loc) {
        setLocation(loc);
        reverseGeocode(loc.lat, loc.lng);
      }
    } catch (err) {
      console.log('[PROFILE] failed to load location', err);
    }
  };


  useEffect(() => {
    if (!imei) return;

    loadLastHistory(imei);

    const wsHandler = (msg: any) => {
      if (
        msg.type === 'device-status' &&
        String(msg.data?.imei) === String(imei)
      ) {
        const loc = extractLatLng(msg.data.location);
        if (loc) {
          setLocation(loc);
          reverseGeocode(loc.lat, loc.lng);
        }
      }
    };

    connectWS(wsHandler);
    return () => disconnectWS(wsHandler);
  }, [imei]);

  /* ================= LOGOUT ================= */
  const handleLogout = async () => {
    disconnectWS();
    await setImei(null);
    router.replace('/(Auth)/login');
  };



  /* ================= UI ================= */

  return (
    <View style={styles.root}>
      {/* HEADER */}

      <View
        style={[
          styles.header,
          { paddingTop: insets.top + 15 }
        ]}
      >
        <View style={styles.headerLeft}>
          <MaterialIcons name="account-circle" size={26} color="#16a34a" />
          <Text style={styles.headerTitle}>Profile</Text>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <MaterialIcons name="logout" size={20} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 }
        ]}
      >

        {/* USER */}
        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <MaterialIcons name="person" size={32} color="#16a34a" />
          </View>
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.userName}>XYZ</Text>
            <Text style={styles.userRole}>Pump Owner</Text>
          </View>
        </View>

        <InfoItem icon="fingerprint" label="IMEI" value={imei ?? '--'} />
        <InfoItem icon="phone" label="Mobile" value="+91 XXXXX XXXXX" />

        <TouchableOpacity
          disabled={!location}
          onPress={() =>
            location &&
            Linking.openURL(
              `https://maps.google.com/?q=${location.lat},${location.lng}`
            )
          }
        >
          <InfoItem
            icon="location-on"
            label="Location"
            value={
              address
                ? address
                : location
                  ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`
                  : '--'
            }
          />
        </TouchableOpacity>

        {location && (
          <View style={{ marginTop: 16 }}>
            <MapWebView lat={location.lat} lng={location.lng} />
          </View>
        )}

        <Text style={styles.section}>INFO</Text>

        {/* <ActionItem icon="security" label="Security" /> */}
        <ActionItem
          icon="info"
          label="About"
          onPress={() => setShowAbout(true)}
        />
      </ScrollView>

      {/* ABOUT MODAL (CLEAN & REUSABLE) */}
      <AboutModal
        visible={showAbout}
        onClose={() => setShowAbout(false)}
      />
    </View >
  );
}

/* ================= COMPONENTS ================= */

const InfoItem = ({ icon, label, value }: any) => (
  <View style={styles.infoRow}>
    <MaterialIcons name={icon} size={18} color="#64748b" />
    <View style={{ marginLeft: 10 }}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  </View>
);

const ActionItem = ({ icon, label, onPress }: any) => (
  <TouchableOpacity style={styles.actionRow} onPress={onPress}>
    <MaterialIcons name={icon} size={20} color="#2563eb" />
    <Text style={styles.actionText}>{label}</Text>
    <MaterialIcons name="chevron-right" size={20} color="#9ca3af" />
  </TouchableOpacity>
);

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { padding: 16 },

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

  userCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: { fontSize: 16, fontWeight: '900' },
  userRole: { fontSize: 12, color: '#64748b' },

  infoRow: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoLabel: { fontSize: 11, color: '#64748b' },
  infoValue: { fontSize: 14, fontWeight: '800' },

  section: {
    fontSize: 12,
    fontWeight: '900',
    color: '#2563eb',
    marginVertical: 16,
  },

  actionRow: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionText: {
    flex: 1,
    fontSize: 14,
    marginLeft: 10,
    fontWeight: '700',
  },
});
