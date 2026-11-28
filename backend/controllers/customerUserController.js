import bcrypt from "bcryptjs";
import CustomerUser from "../models/CustomerUser.js";
import Device from "../models/Device.js";
import mongoose from "mongoose";



// export const updateCustomerPassword = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { password } = req.body;
//     const { adminId, isITAdmin } = req.admin;
 
//     if (!password || password.length < 6) {
//       return res.status(400).json({
//         success: false,
//         message: "Password must be at least 6 characters",
//       });
//     }
 
//     const filter = isITAdmin
//       ? { _id: id }
//       : { _id: id, vendorId: adminId };
 
//     const customer = await CustomerUser.findOne(filter);
 
//     if (!customer) {
//       return res.status(404).json({
//         success: false,
//         message: "Customer not found or access denied",
//       });
//     }
 
//     // 🔐 HASH PASSWORD
//     const hashedPassword = await bcrypt.hash(password, 10);
 
//     customer.password = hashedPassword;
//     await customer.save();
 
//     return res.status(200).json({
//       success: true,
//       message: "Password updated successfully",
//     });
//   } catch (error) {
//     console.error("Update Password Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// };

// export const registerCustomerUser = async (req, res) => {
//   try {
//     const {
//       customerName,
//       firstName,
//       lastName,
//       email,
//       mobileNumber,
//       configuration,
//       password,

//       adminType,    // silverPumps / castnx
//       vendorId,     // SILVERADM001 / CASTNX001
//       vendorName,   // Silver Pumps / Castnx Pvt Ltd
//       createdBy,    // admin ka NAME (frontend se)
//     } = req.body;

//     /* ---------- Validation ---------- */
//     if (
//       !customerName ||
//       !firstName ||
//       !lastName ||
//       !email ||
//       !mobileNumber ||
//       !password ||
//       !adminType ||
//       !vendorId ||
//       !vendorName ||
//       !createdBy
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Missing required fields",
//       });
//     }

//     /* ---------- Duplicate Email ---------- */
//     const exist = await CustomerUser.findOne({ email });
//     if (exist) {
//       return res.status(409).json({
//         success: false,
//         message: "Customer already exists with this email",
//       });
//     }

//     /* ---------- CUSTOMER ID PREFIX ---------- */
//     const type = adminType.toLowerCase();

//     let prefix = "GENCTID";
//     if (type.includes("castnx")) prefix = "CASTNXCTID";
//     else if (type.includes("silver")) prefix = "SILVERCTID";

//     /* ---------- Get Last Customer ---------- */
//     const lastCustomer = await CustomerUser.findOne({
//       customerId: { $regex: `^${prefix}` },
//     })
//       .sort({ createdAt: -1 })
//       .lean();

//     let nextNumber = 1;
//     if (lastCustomer) {
//       nextNumber =
//         parseInt(lastCustomer.customerId.replace(prefix, "")) + 1;
//     }

//     const customerId = `${prefix}${String(nextNumber).padStart(4, "0")}`;

//     /* ---------- Password Hash ---------- */
//     const hashedPassword = await bcrypt.hash(password, 10);

//     /* ---------- LOGO FILE (MULTER) ---------- */
//     let logoPath = null;
//     if (req.file) {
//       logoPath = req.file.path; // uploads/customer-logos/filename.ext
//     }

//     /* ---------- Create Customer ---------- */
//     const customer = await CustomerUser.create({
//       customerId,
//       customerName,
//       firstName,
//       lastName,
//       email,
//       mobileNumber,
//       configuration: Boolean(configuration),

//       createdBy,     // admin name
//       adminType,
//       vendorId,
//       vendorName,

//       password: hashedPassword,
//       logo: logoPath,          // ✅ SAVE LOGO PATH
//     });

//     return res.status(201).json({
//       success: true,
//       message: "Customer created successfully",
//       data: {
//         customerId: customer.customerId,
//         logo: customer.logo,   // optional response
//       },
//     });

//   } catch (error) {
//     console.error("Customer Register Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: error.message || "Internal server error",
//     });
//   }
// };

// export const getMyCustomers = async (req, res) => {
//   try {
//     const { adminId, isITAdmin } = req.admin;

//     const filter = isITAdmin ? {} : { vendorId: adminId };

//     const customers = await CustomerUser.find(filter)
//       .select("-password")
//       .sort({ createdAt: -1 });

//     return res.status(200).json({
//       success: true,
//       count: customers.length,
//       data: customers,
//     });
//   } catch (error) {
//     console.error("Get Customers Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// };

// export const getCustomerById = async (req, res) => {
//   try {
//     const { adminId, isITAdmin } = req.admin;
//     const { id } = req.params;

//     const filter = isITAdmin
//       ? { _id: id }
//       : { _id: id, vendorId: adminId };

//     const customer = await CustomerUser.findOne(filter).select("-password");

//     if (!customer) {
//       return res.status(404).json({
//         success: false,
//         message: "Customer not found or access denied",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       data: customer,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// };

// export const updateCustomer = async (req, res) => {
//   try {
//     const { adminId, isITAdmin } = req.admin;
//     const { id } = req.params;

//     const allowedFields = [
//       "customerName",
//       "firstName",
//       "lastName",
//       "email",
//       "mobileNumber",
//       "configuration",
//     ];

//     const updates = {};
//     allowedFields.forEach((field) => {
//       if (req.body[field] !== undefined) {
//         updates[field] = req.body[field];
//       }
//     });

//     const filter = isITAdmin
//       ? { _id: id }
//       : { _id: id, vendorId: adminId };

//     const customer = await CustomerUser.findOneAndUpdate(
//       filter,
//       updates,
//       { new: true }
//     ).select("-password");

//     if (!customer) {
//       return res.status(404).json({
//         success: false,
//         message: "Customer not found or access denied",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Customer updated successfully",
//       data: customer,
//     });
//   } catch (error) {
//     console.error("Update Customer Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// };

// export const deleteCustomer = async (req, res) => {
//   try {
//     const { adminId, isITAdmin } = req.admin;
//     const { id } = req.params;

//     const filter = isITAdmin
//       ? { _id: id }
//       : { _id: id, vendorId: adminId };

//     const customer = await CustomerUser.findOneAndDelete(filter);

//     if (!customer) {
//       return res.status(404).json({
//         success: false,
//         message: "Customer not found or access denied",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Customer deleted successfully",
//     });
//   } catch (error) {
//     console.error("Delete Customer Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// };

// export const getMyCustomerUsers = async (req, res) => {
//   try {
//     console.log("REQ.ADMIN =>", req.admin);

//     if (!req.admin || !req.admin.adminId) {
//       return res.status(401).json({
//         success: false,
//         message: "Admin data missing in request",
//       });
//     }

//     const { adminId, isITAdmin } = req.admin;

//     // 🔎 QUERY BUILD
//     let query = {};

//     /*
//       ✅ itAdmin  → ALL customers (NO filter)
//       ❌ admin    → ONLY his customers
//     */
//     if (!isITAdmin) {
//       query.vendorId = adminId;
//     }

//     console.log("CUSTOMER QUERY =>", query);

//     const customers = await CustomerUser.find(query)
//       .select("customerId customerName email mobileNumber -_id logo")
//       .lean();

//     return res.status(200).json({
//       success: true,
//       count: customers.length,
//       data: customers,
//     });

//   } catch (error) {
//     console.error("GET CUSTOMER ERROR:", error);
//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

// export const assignCustomerToDevice = async (req, res) => {
//   try {
//     const { serialNo, customerId } = req.body;

//     if (!serialNo || !customerId) {
//       return res.status(400).json({
//         success: false,
//         message: "serialNo and customerId required",
//       });
//     }

//     // 1️⃣ customer fetch
//     const customer = await CustomerUser.findOne({ customerId }).lean();
//     if (!customer) {
//       return res.status(404).json({
//         success: false,
//         message: "Customer not found",
//       });
//     }

//     // 2️⃣ device exist check
//     const device = await Device.findOne({ serialNo }).lean();
//     if (!device) {
//       return res.status(404).json({
//         success: false,
//         message: "Device not found",
//       });
//     }

//     // 3️⃣ ONLY update required field (NO validation, NO null)
//     await Device.updateOne(
//       { serialNo },
//       {
//         $set: {
//           currentDeviceCustomer: {
//             CustomerId: customer.customerId,
//             CustomerName: customer.customerName,
//           },
//         },
//       }
//     );

//     return res.status(200).json({
//       success: true,
//       message: "Customer assigned to device successfully",
//       data: {
//         serialNo,
//         currentDeviceCustomer: {
//           CustomerId: customer.customerId,
//           CustomerName: customer.customerName,
//         },
//       },
//     });

//   } catch (error) {
//     console.error("ASSIGN CUSTOMER ERROR:", error);
//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

// export const getCustomerBasicList = async (req, res) => {
//   try {
//     const customers = await CustomerUser.find(
//       {},
//       {
//         _id: 0,            // ❌ hide _id
//         customerId: 1,
//         customerName: 1,
//         logo: 1,
//       }
//     ).sort({ customerName: 1 });

//     return res.status(200).json({
//       success: true,
//       count: customers.length,
//       data: customers,
//     });
//   } catch (error) {
//     console.error("Get Customer Basic List Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch customer list",
//     });
//   }
// };

// export const bulkAssignCustomerByIMEI = async (req, res) => {
//   try {
//     const rows = req.body;
 
//     if (!Array.isArray(rows) || rows.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid or empty data",
//       });
//     }
 
//     const result = { success: [], failed: [] };
 
//     for (const r of rows) {
//       const { imei, customerId, customerName } = r;
 
//       if (!imei || !customerId) {
//         result.failed.push({ imei, reason: "Missing IMEI or customerId" });
//         continue;
//       }
 
//       const device = await Device.findOne({ imei });
//       if (!device) {
//         result.failed.push({ imei, reason: "Device not found" });
//         continue;
//       }
 
//       device.currentDeviceCustomer = {
//         CustomerId: customerId,
//         CustomerName: customerName || "",
//       };
 
//       device.parentId = customerId;
 
//       await device.save({ validateBeforeSave: false });
 
//       result.success.push({ imei });
//     }
 
//     return res.status(200).json({
//       success: true,
//       message: "Bulk customer update completed",
//       summary: {
//         total: rows.length,
//         success: result.success.length,
//         failed: result.failed.length,
//       },
//       result,
//     });
//   } catch (err) {
//     console.error("Bulk Customer Update Error:", err);
//     return res.status(500).json({
//       success: false,
//       message: err.message,
//     });
//   }
// };
 

export const registerCustomerUser = async (req, res) => {
  try {
    const {
      customerName,
      firstName,
      lastName,
      email,
      mobileNumber,
      configuration,
      password,

      adminType,    // silverPumps / castnx
      vendorId,     // SILVERADM001 / CASTNX001
      vendorName,   // Silver Pumps / Castnx Pvt Ltd
      createdBy,    // admin ka NAME (frontend se)
    } = req.body;

    /* ---------- Validation ---------- */
    if (
      !customerName ||
      !firstName ||
      !lastName ||
      !email ||
      !mobileNumber ||
      !password ||
      !adminType ||
      !vendorId ||
      !vendorName ||
      !createdBy
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    /* ---------- Duplicate Email ---------- */
    const exist = await CustomerUser.findOne({ email });
    if (exist) {
      return res.status(409).json({
        success: false,
        message: "Customer already exists with this email",
      });
    }

    /* ---------- CUSTOMER ID PREFIX ---------- */
    const type = adminType.toLowerCase();

    let prefix = "GENCTID";
    if (type.includes("castnx")) prefix = "CASTNXCTID";
    else if (type.includes("silver")) prefix = "SILVERCTID";

    /* ---------- Get Last Customer ---------- */
    const lastCustomer = await CustomerUser.findOne({
      customerId: { $regex: `^${prefix}` },
    })
      .sort({ createdAt: -1 })
      .lean();

    let nextNumber = 1;
    if (lastCustomer) {
      nextNumber =
        parseInt(lastCustomer.customerId.replace(prefix, "")) + 1;
    }

    const customerId = `${prefix}${String(nextNumber).padStart(4, "0")}`;

    /* ---------- Password Hash ---------- */
    const hashedPassword = await bcrypt.hash(password, 10);

    /* ---------- LOGO FILE (MULTER) ---------- */
    let logoPath = null;
    if (req.file) {
      logoPath = req.file.path; // uploads/customer-logos/filename.ext
    }

    /* ---------- Create Customer ---------- */
    const customer = await CustomerUser.create({
      customerId,
      customerName,
      firstName,
      lastName,
      email,
      mobileNumber,
      configuration: Boolean(configuration),

      createdBy,     // admin name
      adminType,
      vendorId,
      vendorName,

      password: hashedPassword,
      logo: logoPath,          // ✅ SAVE LOGO PATH
    });

    return res.status(201).json({
      success: true,
      message: "Customer created successfully",
      data: {
        customerId: customer.customerId,
        logo: customer.logo,   // optional response
      },
    });

  } catch (error) {
    console.error("Customer Register Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

export const getMyCustomers = async (req, res) => {
  try {
    const { adminId, isITAdmin } = req.admin;

    const filter = isITAdmin ? {} : { vendorId: adminId };

    const customers = await CustomerUser.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: customers.length,
      data: customers,
    });
  } catch (error) {
    console.error("Get Customers Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getCustomerById = async (req, res) => {
  try {
    const { adminId, isITAdmin } = req.admin;
    const { id } = req.params;

    const filter = isITAdmin
      ? { _id: id }
      : { _id: id, vendorId: adminId };

    const customer = await CustomerUser.findOne(filter).select("-password");

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found or access denied",
      });
    }

    return res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const editCustomer = async (req, res) => {
  try {
    const { customerId } = req.params;

    const customer = await CustomerUser.findOne({ customerId });
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    const {
      customerName,
      firstName,
      lastName,
      email,
      mobileNumber,
    } = req.body;

    // EMAIL DUPLICATE CHECK
    if (email && email !== customer.email) {
      const exists = await CustomerUser.findOne({ email });
      if (exists) {
        return res.status(400).json({
          message: "Email already exists",
        });
      }
      customer.email = email;
    }

    if (customerName) customer.customerName = customerName;
    if (firstName) customer.firstName = firstName;
    if (lastName) customer.lastName = lastName;
    if (mobileNumber) customer.mobileNumber = mobileNumber;

    // LOGO UPDATE
    if (req.file) {
      try {
        if (customer.logo && fs.existsSync(customer.logo)) {
          fs.unlinkSync(customer.logo);
        }
      } catch (err) {
        console.log("Old logo delete failed:", err.message);
      }

      customer.logo = req.file.path;
    }

    await customer.save();

    res.json({
      success: true,
      message: "Customer updated successfully",
      data: customer,
    });
  } catch (err) {
    console.error("Edit error:", err);
    res.status(500).json({ message: "Update failed" });
  }
};

export const deleteCustomer = async (req, res) => {
  try {
    const { customerId } = req.params;

    const customer = await CustomerUser.findOneAndDelete({ customerId });
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    // delete logo file
    if (customer.logo && fs.existsSync(customer.logo)) {
      fs.unlinkSync(customer.logo);
    }

    res.status(200).json({
      success: true,
      message: "Customer deleted successfully",
    });
  } catch (error) {
    console.error("Delete Customer Error:", error);
    res.status(500).json({
      success: false,
      message: "Delete failed",
    });
  }
};

export const updateCustomerPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body;
    const { adminId, isITAdmin } = req.admin;

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const filter = isITAdmin
      ? { _id: id }
      : { _id: id, vendorId: adminId };

    const customer = await CustomerUser.findOne(filter);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found or access denied",
      });
    }

    // 🔐 HASH PASSWORD
    const hashedPassword = await bcrypt.hash(password, 10);

    customer.password = hashedPassword;
    await customer.save();

    return res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    console.error("Update Password Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getMyCustomerUsers = async (req, res) => {
  try {
    console.log("REQ.ADMIN =>", req.admin);

    if (!req.admin || !req.admin.adminId) {
      return res.status(401).json({
        success: false,
        message: "Admin data missing in request",
      });
    }

    const { adminId, isITAdmin } = req.admin;

    // 🔎 QUERY BUILD
    let query = {};

    /*
      ✅ itAdmin  → ALL customers (NO filter)
      ❌ admin    → ONLY his customers
    */
    if (!isITAdmin) {
      query.vendorId = adminId;
    }

    console.log("CUSTOMER QUERY =>", query);

    const customers = await CustomerUser.find(query)
      .select("customerId customerName email mobileNumber -_id logo")
      .lean();

    return res.status(200).json({
      success: true,
      count: customers.length,
      data: customers,
    });

  } catch (error) {
    console.error("GET CUSTOMER ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const assignCustomerToDevice = async (req, res) => {
  try {
    const { serialNo, customerId } = req.body;

    if (!serialNo || !customerId) {
      return res.status(400).json({
        success: false,
        message: "serialNo and customerId required",
      });
    }

    // 1️⃣ customer fetch
    const customer = await CustomerUser.findOne({ customerId }).lean();
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    // 2️⃣ device exist check
    const device = await Device.findOne({ serialNo }).lean();
    if (!device) {
      return res.status(404).json({
        success: false,
        message: "Device not found",
      });
    }

    // 3️⃣ ONLY update required field (NO validation, NO null)
    await Device.updateOne(
      { serialNo },
      {
        $set: {
          currentDeviceCustomer: {
            CustomerId: customer.customerId,
            CustomerName: customer.customerName,
          },
        },
      }
    );

    return res.status(200).json({
      success: true,
      message: "Customer assigned to device successfully",
      data: {
        serialNo,
        currentDeviceCustomer: {
          CustomerId: customer.customerId,
          CustomerName: customer.customerName,
        },
      },
    });

  } catch (error) {
    console.error("ASSIGN CUSTOMER ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 🔹 GET: customerId + customerName + logo
export const getCustomerBasicList = async (req, res) => {
  try {
    const customers = await CustomerUser.find(
      {},
      {
        _id: 0,           
        customerId: 1,
        customerName: 1,
        logo: 1,
      }
    ).sort({ customerName: 1 });

    return res.status(200).json({
      success: true,
      count: customers.length,
      data: customers,
    });
  } catch (error) {
    console.error("Get Customer Basic List Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch customer list",
    });
  }
};
export const bulkAssignCustomerByIMEI = async (req, res) => {
  try {
    const rows = req.body;

    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid or empty data",
      });
    }

    const result = { success: [], failed: [] };

    for (const r of rows) {
      const { imei, customerId, customerName } = r;

      if (!imei || !customerId) {
        result.failed.push({ imei, reason: "Missing IMEI or customerId" });
        continue;
      }

      const device = await Device.findOne({ imei });
      if (!device) {
        result.failed.push({ imei, reason: "Device not found" });
        continue;
      }

      device.currentDeviceCustomer = {
        CustomerId: customerId,
        CustomerName: customerName || "",
      };

      device.parentId = customerId;

      await device.save({ validateBeforeSave: false });

      result.success.push({ imei });
    }

    return res.status(200).json({
      success: true,
      message: "Bulk customer update completed",
      summary: {
        total: rows.length,
        success: result.success.length,
        failed: result.failed.length,
      },
      result,
    });
  } catch (err) {
    console.error("Bulk Customer Update Error:", err);
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};