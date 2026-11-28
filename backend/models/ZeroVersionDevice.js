import mongoose from 'mongoose';

const ZeroVersionDeviceSchema = new mongoose.Schema(
  {
    imei: { type: String, required: true, unique: true },
    version: { type: String, default: '0.01' },
    lastSeen: { type: Date },
    source: { type: String, default: 'OTA' },
  },
  { timestamps: true }
);

export default mongoose.model(
  'ZeroVersionDevice',
  ZeroVersionDeviceSchema
);
