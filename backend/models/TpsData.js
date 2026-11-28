// backend/models/Tps.js
import mongoose from 'mongoose';

const TpsSchema = new mongoose.Schema({
  imei1: { type: String, required: true, unique: true, trim: true },
  serialno1: { type: String, required: true, unique: true, trim: true },
  host1: { type: String, required: true },
  port1: { type: Number, required: true },
  clientID1: { type: String, required: true },
  username1: { type: String },
  password1: { type: String }, 
}, {
  timestamps: true
});

const Tps = mongoose.model('Tps', TpsSchema);
export default Tps;
