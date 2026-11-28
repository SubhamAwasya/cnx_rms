import mongoose from "mongoose";

const CustomerUserSchema = new mongoose.Schema(
  {
    /* -------- Customer Unique ID -------- */
    customerId: {
      type: String,
      required: true,
      unique: true,
    },

    /* -------- Basic Details -------- */
    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    firstName: {
      type: String,
      required: true,
      trim: true,
    },

    lastName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    mobileNumber: {
      type: String,
      required: true,
      trim: true,
    },

    /* -------- Configuration -------- */
    configuration: {
      type: Boolean,
      default: false,
    },

    logo: {
  type: String, // file path
  default: null,
},

    /* -------- Vendor / Admin Details -------- */
    createdBy: {
      type: String, // silverAdmin / castnxAdmin
      required: true,
    },

    vendorId: {
      type: String, // admin ka ID
      required: true,
    },

    vendorName: {
      type: String, // admin ka name
      required: true,
    },

    /* -------- Security -------- */
    password: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const CustomerUser = mongoose.model("CustomerUser", CustomerUserSchema);
export default CustomerUser;
