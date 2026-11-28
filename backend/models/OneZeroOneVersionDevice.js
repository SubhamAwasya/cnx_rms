import mongoose from "mongoose";

const oneZeroOneVersionDeviceSchema = new mongoose.Schema(
  {
    imei: { type: String, required: true, unique: true },
    version: { type: String, default: "1.01" },
    lastSeen: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model(
  "OneZeroOneVersionDevice",
  oneZeroOneVersionDeviceSchema
);
