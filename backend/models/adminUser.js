// models/User.js
import mongoose from "mongoose";

const adminUserSchema = new mongoose.Schema(
  {
    adminId: { type: String,required: true,unique: true},
    firstName: {type: String,required: true,trim: true},
    lastName: {type: String,required: true,trim: true},
    email: {type: String,required: true,unique: true,lowercase: true,trim: true},
    mobileNumber: {type: String,required: true,trim: true},
    password: {type: String,required: true},
    adminType: {type: String,required: true,
      enum: ["silverPumps", "castnx"],
    },
        admin: {
      type: String,
      required: true,
      enum: ["silveradmin", "castnxadmin"],
    },
    createdBy: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const adminUser = mongoose.model("adminUser", adminUserSchema);
export default adminUser;
