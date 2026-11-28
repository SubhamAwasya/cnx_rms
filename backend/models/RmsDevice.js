import mongoose from "mongoose";

const rmsDeviceSchema = new mongoose.Schema(
  {
    imei: {
      type: String,
      required: true,
      unique: true,
    },
    serialNo: {
      type: String,
      required: true,
      unique: true,
    },

    state: {
      type: String,
      required: true,
    },

    nodalAgency: String,
    url: String,
    hostUrl: String,
    partyName: String,
  },
  { timestamps: true }
);

export default mongoose.model("RmsDevice", rmsDeviceSchema);