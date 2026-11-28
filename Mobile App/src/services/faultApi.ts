import api from "./api";

/* ================= GET FAULT LIST ================= */
export const getFaultsForMobile = (imei: string) => {
  return api.get(`/mobile/faults/${imei}`);
};

/* ================= FAULT RESET ================= */
export const resetFaultForMobile = async (imei: string) => {
  const payload = {
    topic: `rtsg-1/ongridrooftop/${imei}/config/sub`,
    type: "config",
    cmd: "write",
    msgid: "131",
    CFLTRST: 1,
  };
  console.log("FAULT RESET PAYLOAD =>", payload);
  return api.post("/set-realtime-frequency", payload);
};
