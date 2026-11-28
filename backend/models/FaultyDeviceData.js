
import mongoose from 'mongoose';

const FaultyDeviceDataSchema = new mongoose.Schema({
  imei: {
    type: String,
    required: true,
    index: true
  },

  timestamp: {
    type: Date,
    required: true,
    index: true
  },

  payload: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },

  parentId: {
    type: String,
    default: null
  },

  // Common fields
  vd: Number,
  load: Number,
  serialNo: String,

  // Inverter status and frequency
  ist1: Number,
  ifreq1: Number,
  ipf1: Number,

  // DC-1
  idc1v1: Number,
  idc1i1: Number,
  idc1kw1: Number,

  // DC-2
  idc2v1: Number,
  idc2i1: Number,
  idc2kw1: Number,

  // DC-3
  idc3v1: Number,
  idc3i1: Number,
  idc3kw1: Number,

  // DC-4
  idc4v1: Number,
  idc4i1: Number,
  idc4kw1: Number,

  // R-phase
  irphv1: Number,
  irphi1: Number,
  irphkw1: Number,

  // Y-phase
  iyphv1: Number,
  iyphi1: Number,
  iyphkw1: Number,

  // B-phase
  ibphv1: Number,
  ibphi1: Number,
  ibphkw1: Number,

  // Power and energy
  ikw1: Number,
  itkwh1: Number,
  iton1: Number,
  ilkwh1: Number,
  ilon1: Number,

  // Temperature
  itemp1: Number,

  // Fault-related values
  ift11: Number,
  ift21: Number,
  ift31: Number,
  ift41: Number,
  ift51: Number,

  // Apparent and reactive power
  ikva1: Number,
  ikvar1: Number,

  // Retained for compatibility with existing records/code
  FAULTCODE: Number,

  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: true
    }
  }
}, { timestamps: true });

FaultyDeviceDataSchema.index({ imei: 1, timestamp: -1 });
FaultyDeviceDataSchema.index({ location: '2dsphere' });

export default mongoose.model(
  'FaultyDeviceData',
  FaultyDeviceDataSchema
);
