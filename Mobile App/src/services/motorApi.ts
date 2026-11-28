import api from "./api";

export const setMotorStatus = async (imei: string, on: boolean) => {
  const payload = {
    topic: `rtsg-1/ongridrooftop/${imei}/config/sub`,
    type: "config",
    cmd: "write",
    msgid: "130",
    CMSTATUS: on ? 1 : 0,
  };

  console.log("MOTOR API PAYLOAD =>", payload);

  return api.post("/set-realtime-frequency", payload);
};
