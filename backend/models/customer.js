import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const CustomerSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: [true, "Please enter customerName"], trim: true },
    name: { type: String, required: [true, "Please enter name"], trim: true },
    email: { type: String, required: [true, "Please enter email"], unique: true, lowercase: true, trim: true },
    mobileNo: { type: String, required: [true, "Please enter mobile number"], trim: true },

    configuration: { type: Boolean, default: true },

    // auto-generated IDs
    customerId: { type: String, unique: true, index: true }, // custid0001
    // NOTE: removed unique:true so vendorId can be same as parent's customerId
    vendorId: { type: String, index: true },   // will be either CTIDN0001 or parent's customerId

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", default: null },

    vendorName: { type: String, default: null, trim: true },
    // keep vendorCustomerId if you want snapshot separate — not necessary now
    vendorCustomerId: { type: String, default: null, trim: true },

    password: { type: String, required: [true, "Please provide a password"], minlength: [6, "Password must be at least 6 characters"], select: false },


    resetPasswordToken: String,
    resetPasswordExpire: Date,
  },
  { timestamps: true }
);

// virtuals ...
CustomerSchema.virtual("s_no").get(function () { return this._id; });
CustomerSchema.set("toJSON", { virtuals: true });
CustomerSchema.set("toObject", { virtuals: true });

CustomerSchema.virtual("children", {
  ref: "Customer",
  localField: "_id",
  foreignField: "createdBy",
});

// pre-save: generate customerId and vendorId behavior
CustomerSchema.pre("save", async function (next) {
  try {
    // generate customerId if absent (unchanged)
    if (!this.customerId) {
      const last = await this.constructor
        .findOne({ customerId: { $regex: /^custid\d+$/ } })
        .sort({ customerId: -1 })
        .select("customerId")
        .lean();

      let nextNum = 1;
      if (last && last.customerId) {
        const m = last.customerId.match(/^custid0*(\d+)$/);
        if (m && m[1]) nextNum = Number(m[1]) + 1;
      }
      this.customerId = `custid${String(nextNum).padStart(4, "0")}`;
    }

    // If createdBy is provided and parent exists, set vendorId = parent's customerId
    if (this.createdBy) {
      try {
        const parent = await this.constructor.findById(this.createdBy).select("customerId name vendorId").lean();
        if (parent && parent.customerId) {
          this.vendorId = parent.customerId; // <--- as you requested: vendorId becomes parent's customerId
          this.vendorName = parent.name || this.vendorName;
          this.vendorCustomerId = parent.customerId; // snapshot too (optional)
        } else {
          // fallback: generate a CTIDN id (if parent not found)
          if (!this.vendorId) {
            const lastV = await this.constructor
              .findOne({ vendorId: { $regex: /^CTIDN\d+$/ } })
              .sort({ vendorId: -1 })
              .select("vendorId")
              .lean();
            let nextV = 1;
            if (lastV && lastV.vendorId) {
              const mv = lastV.vendorId.match(/^CTIDN0*(\d+)$/);
              if (mv && mv[1]) nextV = Number(mv[1]) + 1;
            }
            this.vendorId = `CTIDN${String(nextV).padStart(4, "0")}`;
          }
        }
      } catch (innerErr) {
        // if anything goes wrong fetching parent, still attempt to generate vendorId normally
        if (!this.vendorId) {
          const lastV = await this.constructor
            .findOne({ vendorId: { $regex: /^CTIDN\d+$/ } })
            .sort({ vendorId: -1 })
            .select("vendorId")
            .lean();
          let nextV = 1;
          if (lastV && lastV.vendorId) {
            const mv = lastV.vendorId.match(/^CTIDN0*(\d+)$/);
            if (mv && mv[1]) nextV = Number(mv[1]) + 1;
          }
          this.vendorId = `CTIDN${String(nextV).padStart(4, "0")}`;
        }
      }
    } else {
      // no createdBy: generate CTIDNxxxx if vendorId absent
      if (!this.vendorId) {
        const lastV = await this.constructor
          .findOne({ vendorId: { $regex: /^CTIDN\d+$/ } })
          .sort({ vendorId: -1 })
          .select("vendorId")
          .lean();
        let nextV = 1;
        if (lastV && lastV.vendorId) {
          const mv = lastV.vendorId.match(/^CTIDN0*(\d+)$/);
          if (mv && mv[1]) nextV = Number(mv[1]) + 1;
        }
        this.vendorId = `CTIDN${String(nextV).padStart(4, "0")}`;
      }
    }

    next();
  } catch (err) {
    next(err);
  }
});

// Password hashing pre-save unchanged
CustomerSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// methods unchanged...

CustomerSchema.index({ createdBy: 1 });

const Customer = mongoose.model("Customer", CustomerSchema);
export default Customer;
