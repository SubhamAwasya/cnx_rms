import mongoose from "mongoose";

const deviceVersionSchema = new mongoose.Schema(
  {
    deviceType: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    latestVersion: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("DeviceVersionConfig", deviceVersionSchema);