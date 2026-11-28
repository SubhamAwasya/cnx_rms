
import mongoose from "mongoose";

const endUserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, },
    imei: { type: String, required: true, unique: true, trim: true, },
    endUserId: { type: String, required: true, unique: true, trim: true, },
    password: { type: String, required: true, },
    mobileNumber: { type: String, required: true, match: [/^[6-9]\d{9}$/, "Invalid mobile number"], },
    isFirstLogin: { type: Boolean, default: true, },
    customerId: { type: String, default: null },
    customerName: { type: String, default: null },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("EndUser", endUserSchema);