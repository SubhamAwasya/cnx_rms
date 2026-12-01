import { useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";
import api from "../src/services/api";
import { getLastPumpHistory } from "../src/services/motorApi";
import { connectWS, disconnectWS } from "../src/services/socket";

/* ================= TYPES ================= */
export type CurvePoint = { h: number; kw: number };

export type InverterData = {
  online: boolean;
  solarKw: number;
  loadKw: number;
  batteryKw: number; // + charging, - discharging
  batterySoc: number;
  gridKw: number; // + export, - import
  todayKwh: number;
  totalKwh: number;
  faultCode5: number;
  todayCurve: CurvePoint[];
  timestamp: string;
};

/* =====================================================================
   >>> HYBRID KEYS <<<
   Abhi solar wali keys lagi hain. Hybrid ki asli keys aane par
   sirf is object ki values badal dena, baaki kuch nahi chhedna.
   (Jo keys solar mein exist nahi karti, wo placeholder hain -> 0 dikhega)
   ===================================================================== */
export const KEYS = {
  solarKw: "DCKW1", // DC-1 solar power (kW)
  loadKw: "HLOADKW", // TODO: home load key
  batteryKw: "HBATKW", // TODO: battery power (+charge / -discharge)
  batterySoc: "HBATSOC", // TODO: battery %
  gridKw: "POW", // active grid power (kW)
  todayKwh: "TKWH", // today generated energy (kWh)
  totalKwh: "LKWH", // lifetime generated energy (kWh)
  load: "LOAD", // 1 = Live, 0 = Offline
  fault5: "FT5", // Fault Code 5
  sigstr: "sigstr",
};

// websocket message type (solar mein 'pump-data' tha)
const WS_TYPE = "pump-data";
// is se zyada purana timestamp => device offline

const OFFLINE_MINUTES = 1;
// chart ka visible time range (TodayChart mein 6 se 19)
const CHART_H0 = 6;
const CHART_H1 = 19;

/* ================= HELPERS ================= */
const parseTs = (ts?: string) => {
  if (!ts) return NaN;
  const normalized =
    ts.includes(" ") && !ts.includes("T") ? ts.replace(" ", "T") : ts;
  return new Date(normalized).getTime();
};

const isOffline = (ts?: string) => {
  const timeMs = parseTs(ts);
  if (isNaN(timeMs)) return true;
  const diffMin = (Date.now() - timeMs) / 60000;
  return !(diffMin <= OFFLINE_MINUTES);
};

const toNum = (v: any) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

// payload ke andar ya bahar, dono jagah key dhoondhta hai (solar jaisa)
const readKey = (p: any, key: string) => {
  const src = p?.payload ?? p;
  return src?.[key] ?? p?.[key] ?? p?.[key.toLowerCase()];
};

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

// har ghante ka ek point (us ghante ki latest value)
const upsertPoint = (
  curve: CurvePoint[],
  ts: string | undefined,
  kw: number,
): CurvePoint[] => {
  const timeMs = parseTs(ts);
  if (isNaN(timeMs)) return curve;
  const d = new Date(timeMs);
  if (!sameDay(d, new Date())) return curve;
  const h = d.getHours();
  if (h < CHART_H0 || h > CHART_H1) return curve;
  const next = curve.filter((c) => c.h !== h);
  next.push({ h, kw });
  return next.sort((a, b) => a.h - b.h);
};

/* ================= HOOK ================= */
export const useInverterData = (imei: string | null): InverterData => {
  const [raw, setRaw] = useState<Record<string, any>>({});
  const [ts, setTs] = useState<string | undefined>();
  const [curve, setCurve] = useState<CurvePoint[]>([]);
  const [tick, setTick] = useState(0);
  const imeiRef = useRef(imei);
  imeiRef.current = imei;

  // Periodically re-evaluate isOffline(ts) as wall-clock time advances
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 10000);
    return () => clearInterval(timer);
  }, []);

  /* ---------- DB se last data ---------- */
  const loadLastHistoryFromDB = async (id: string) => {
    try {
      const res = await getLastPumpHistory(id);
      console.log("[HYBRID:DB_HISTORY]", id, res.data);
      const list = res.data?.data;
      if (!Array.isArray(list) || list.length === 0) return;

      const last = list[0]; // solar code ki tarah list[0] = latest
      if (last?.payload) {
        setRaw((prev) => ({ ...prev, ...(last.payload ?? {}) }));
        setTs(last.timestamp);
      }

      // aaj ke saare points se chart bana do (agar API ek se zyada deti hai)
      let c: CurvePoint[] = [];
      [...list]
        .sort(
          (a, b) =>
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
        )
        .forEach((it) => {
          if (!it?.payload) return;
          c = upsertPoint(
            c,
            it.timestamp,
            toNum(readKey(it.payload, KEYS.solarKw)),
          );
        });
      setCurve(c);
    } catch (err) {
      console.log("[HYBRID] Failed to load last history", err);
    }
  };

  /* ---------- realtime start / stop ---------- */
  const startRealtime = async () => {
    const id = imeiRef.current;
    if (!id) return;
    try {
      const res = await api.post("/set-realtime-frequency", {
        imei: id,
        frequency: 35,
        deviceData: {
          IMEI: id,
          CMD: "READ",
          TYPE: "ONDEMAND",
          MSGID: id,
          TIMESTAMP: new Date().toISOString(),
        },
      });
      console.log("[HYBRID:REALTIME_START]", id, res.data);
    } catch (err) {
      console.log("[HYBRID:REALTIME_START_ERR]", id, err);
    }
  };

  const stopRealtime = async () => {
    const id = imeiRef.current;
    if (!id) return;
    try {
      const res = await api.post("/remove-realtime-frequency", { imei: id });
      console.log("[HYBRID:REALTIME_STOP]", id, res.data);
    } catch (err) {
      console.log("[HYBRID:REALTIME_STOP_ERR]", id, err);
    }
  };

  /* ---------- app background/foreground ---------- */
  useEffect(() => {
    if (!imei) return;
    const sub = AppState.addEventListener("change", (next) => {
      if (next === "background" || next === "inactive") stopRealtime();
      if (next === "active") startRealtime();
    });
    return () => sub.remove();
  }, [imei]);

  /* ---------- websocket (MQTT -> backend -> WS) ---------- */
  useEffect(() => {
    if (!imei) return;

    loadLastHistoryFromDB(imei);
    startRealtime();

    const handler = (msg: any) => {
      if (msg.type === "device-status") {
        if (String(msg?.data?.imei) !== String(imei)) return;
        if (msg?.data?.load !== undefined) {
          setRaw((prev) => ({ ...prev, LOAD: msg.data.load, load: msg.data.load }));
        }
        if (msg?.data?.timestamp) setTs(msg.data.timestamp);
        return;
      }

      if (msg.type !== WS_TYPE) return;

      const wsImei =
        msg?.data?.imei || msg?.data?.data?.imei || msg?.data?.data?.IMEI;
      if (String(wsImei) !== String(imei)) return;

      const data = msg?.data?.data?.payload ?? msg?.data?.data ?? msg?.data;
      if (!data) return;
      console.log("[HYBRID:WS_DATA]", imei, data);

      const t = data.TIMESTAMP ?? data.timestamp;

      // purani values ke upar nayi merge (partial messages se data na ude)
      setRaw((prev) => ({ ...prev, ...data }));
      if (t) setTs(t);
      setCurve((prev) =>
        upsertPoint(prev, t, toNum(readKey(data, KEYS.solarKw))),
      );
    };

    connectWS(handler);

    return () => {
      stopRealtime();
      disconnectWS(handler);
    };
  }, [imei]);

  /* ---------- final InverterData ---------- */
  return useMemo<InverterData>(() => {
    const rawLoad = readKey(raw, KEYS.load);
    const hasLoad =
      rawLoad !== undefined &&
      rawLoad !== null &&
      String(rawLoad).trim() !== "" &&
      Number(rawLoad) !== 0;
    const online = hasLoad && !isOffline(ts);
    // offline ho to flows band (0)
    const v = (key: string) => (online ? toNum(readKey(raw, key)) : 0);

    return {
      online,
      solarKw: v(KEYS.solarKw),
      loadKw: v(KEYS.loadKw),
      batteryKw: v(KEYS.batteryKw),
      batterySoc: toNum(readKey(raw, KEYS.batterySoc)),
      gridKw: v(KEYS.gridKw),
      todayKwh: toNum(readKey(raw, KEYS.todayKwh)),
      totalKwh: toNum(readKey(raw, KEYS.totalKwh)),
      faultCode5: toNum(readKey(raw, KEYS.fault5)),
      todayCurve: curve,
      timestamp: ts ?? "",
    };
  }, [raw, ts, curve, tick]);
};
