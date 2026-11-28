import api from "./api";

export const getLastPumpHistory = (imei: string) => {
  return api.get("/pump-history-data", {
    params: { search: imei },
  });
};
