
// import adminUser from "../models/adminUser.js";
// import bcrypt from "bcryptjs";

// const ADMIN_PREFIX_MAP = {
//   silverPumps: "SILVERADM",
//   castnx: "CASTNXADM",
// };

// const ADMIN_TYPE_TO_ADMIN = {
//   silverPumps: "silveradmin",
//   castnx: "castnxadmin",
// };

// export const createAdminUser = async (req, res) => {
//   try {
//     const {
//       firstName,
//       lastName,
//       email,
//       mobileNumber,
//       password,
//       adminType,
//     } = req.body;

//     /* ---------- validation ---------- */
//     if (
//       !firstName ||
//       !lastName ||
//       !email ||
//       !mobileNumber ||
//       !password ||
//       !adminType
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "All fields are required",
//       });
//     }

//     /* ---------- adminType check ---------- */
//     const prefix = ADMIN_PREFIX_MAP[adminType];
//     const adminValue = ADMIN_TYPE_TO_ADMIN[adminType];

//     if (!prefix || !adminValue) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid admin type",
//       });
//     }

//     /* ---------- duplicate email ---------- */
//     const exist = await adminUser.findOne({ email });
//     if (exist) {
//       return res.status(409).json({
//         success: false,
//         message: "Email already exists",
//       });
//     }

//     /* ---------- generate adminId ---------- */
//     const lastAdmin = await adminUser
//       .findOne({ adminType })
//       .sort({ createdAt: -1 });

//     let nextNumber = 1;
//     if (lastAdmin?.adminId) {
//       const lastNum = parseInt(lastAdmin.adminId.slice(prefix.length));
//       nextNumber = lastNum + 1;
//     }

//     const adminId = prefix + String(nextNumber).padStart(3, "0");

//     /* ---------- password hash ---------- */
//     const hashedPassword = await bcrypt.hash(password, 10);

//     /* ---------- createdBy ---------- */
//     const createdBy = req.user?.role;
//     if (!createdBy) {
//       return res.status(401).json({
//         success: false,
//         message: "Unauthorized",
//       });
//     }

//     /* ---------- create admin ---------- */
//     const user = await adminUser.create({
//       adminId,
//       firstName,
//       lastName,
//       email,
//       mobileNumber,
//       password: hashedPassword,
//       adminType,
//       admin: adminValue, // ✅ AUTO SET HERE
//       createdBy,
//     });

//     res.status(201).json({
//       success: true,
//       message: "Admin created successfully",
//       data: {
//         adminId: user.adminId,
//         admin: user.admin,
//         firstName: user.firstName,
//         lastName: user.lastName,
//         email: user.email,
//         adminType: user.adminType,
//         createdBy: user.createdBy,
//       },
//     });
//   } catch (err) {
//     console.error("Create Admin Error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// };



// /**
//  * GET ALL ADMINS
//  * GET /api/admin/list?search=
//  */
// export const getAllAdmins = async (req, res) => {
//   try {
//     const { search } = req.query;

//     const filter = search
//       ? {
//           $or: [
//             { adminId: { $regex: search, $options: "i" } },
//             { firstName: { $regex: search, $options: "i" } },
//             { lastName: { $regex: search, $options: "i" } },
//             { email: { $regex: search, $options: "i" } },
//           ],
//         }
//       : {};

//     const admins = await adminUser
//       .find(filter)
//       .select("-password")
//       .sort({ createdAt: -1 });

//     res.status(200).json({
//       success: true,
//       count: admins.length,
//       data: admins,
//     });
//   } catch (err) {
//     console.error("Get Admins Error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch admins",
//     });
//   }
// };



// /**
//  * GET ADMIN BY ID
//  * GET /api/admin/:id
//  */
// export const getAdminById = async (req, res) => {
//   try {
//     const admin = await adminUser
//       .findById(req.params.id)
//       .select("-password");

//     if (!admin) {
//       return res.status(404).json({
//         success: false,
//         message: "Admin not found",
//       });
//     }

//     res.status(200).json({
//       success: true,
//       data: admin,
//     });
//   } catch (err) {
//     console.error("Get Admin Error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Error fetching admin",
//     });
//   }
// };



// /**
//  * UPDATE ADMIN
//  * PUT /api/admin/:id
//  */
// export const updateAdmin = async (req, res) => {
//   try {
//     const { firstName, lastName, email, mobileNumber } = req.body;

//     const admin = await adminUser.findById(req.params.id);
//     if (!admin) {
//       return res.status(404).json({
//         success: false,
//         message: "Admin not found",
//       });
//     }

//     // update allowed fields only
//     admin.firstName = firstName || admin.firstName;
//     admin.lastName = lastName || admin.lastName;
//     admin.email = email || admin.email;
//     admin.mobileNumber = mobileNumber || admin.mobileNumber;

//     await admin.save();

//     res.status(200).json({
//       success: true,
//       message: "Admin updated successfully",
//       data: admin,
//     });
//   } catch (err) {
//     console.error("Update Admin Error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to update admin",
//     });
//   }
// };



// /**
//  * DELETE ADMIN
//  * DELETE /api/admin/:id
//  */
// export const deleteAdmin = async (req, res) => {
//   try {
//     const admin = await adminUser.findById(req.params.id);

//     if (!admin) {
//       return res.status(404).json({
//         success: false,
//         message: "Admin not found",
//       });
//     }

//     await admin.deleteOne();

//     res.status(200).json({
//       success: true,
//       message: "Admin deleted successfully",
//     });
//   } catch (err) {
//     console.error("Delete Admin Error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to delete admin",
//     });
//   }
// };


import adminUser from "../models/adminUser.js";
import bcrypt from "bcryptjs";
 
const ADMIN_PREFIX_MAP = {
  silverPumps: "SILVERADM",
  castnx: "CASTNXADM",
};
 
const ADMIN_TYPE_TO_ADMIN = {
  silverPumps: "silveradmin",
  castnx: "castnxadmin",
};
 
export const createAdminUser = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      mobileNumber,
      password,
      adminType,
    } = req.body;
 
    /* ---------- validation ---------- */
    if (
      !firstName ||
      !lastName ||
      !email ||
      !mobileNumber ||
      !password ||
      !adminType
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }
 
    /* ---------- adminType check ---------- */
    const prefix = ADMIN_PREFIX_MAP[adminType];
    const adminValue = ADMIN_TYPE_TO_ADMIN[adminType];
 
    if (!prefix || !adminValue) {
      return res.status(400).json({
        success: false,
        message: "Invalid admin type",
      });
    }
 
    /* ---------- duplicate email ---------- */
    const exist = await adminUser.findOne({ email });
    if (exist) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }
 
    /* ---------- generate adminId ---------- */
    const lastAdmin = await adminUser
      .findOne({ adminType })
      .sort({ createdAt: -1 });
 
    let nextNumber = 1;
    if (lastAdmin?.adminId) {
      const lastNum = parseInt(lastAdmin.adminId.slice(prefix.length));
      nextNumber = lastNum + 1;
    }
 
    const adminId = prefix + String(nextNumber).padStart(3, "0");
 
    /* ---------- password hash ---------- */
    const hashedPassword = await bcrypt.hash(password, 10);
 
    /* ---------- createdBy ---------- */
    const createdBy = req.user?.role;
    if (!createdBy) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }
 
    /* ---------- create admin ---------- */
    const user = await adminUser.create({
      adminId,
      firstName,
      lastName,
      email,
      mobileNumber,
      password: hashedPassword,
      adminType,
      admin: adminValue, // ✅ AUTO SET HERE
      createdBy,
    });
 
    res.status(201).json({
      success: true,
      message: "Admin created successfully",
      data: {
        adminId: user.adminId,
        admin: user.admin,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        adminType: user.adminType,
        createdBy: user.createdBy,
      },
    });
  } catch (err) {
    console.error("Create Admin Error:", err);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
 
 
 
/**
 * GET ALL ADMINS
 * GET /api/admin/list?search=
 */
export const getAllAdmins = async (req, res) => {
  try {
    const { search } = req.query;
 
    const filter = search
      ? {
          $or: [
            { adminId: { $regex: search, $options: "i" } },
            { firstName: { $regex: search, $options: "i" } },
            { lastName: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
          ],
        }
      : {};
 
    const admins = await adminUser
      .find(filter)
      .select("-password")
      .sort({ createdAt: -1 });
 
    res.status(200).json({
      success: true,
      count: admins.length,
      data: admins,
    });
  } catch (err) {
    console.error("Get Admins Error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch admins",
    });
  }
};
 
 
 
/**
 * GET ADMIN BY ID
 * GET /api/admin/:id
 */
export const getAdminById = async (req, res) => {
  try {
    const admin = await adminUser
      .findById(req.params.id)
      .select("-password");
 
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }
 
    res.status(200).json({
      success: true,
      data: admin,
    });
  } catch (err) {
    console.error("Get Admin Error:", err);
    res.status(500).json({
      success: false,
      message: "Error fetching admin",
    });
  }
};
 
 
 
/**
 * UPDATE ADMIN
 * PUT /api/admin/:id
 */
export const updateAdmin = async (req, res) => {
  try {
    const { firstName, lastName, email, mobileNumber } = req.body;
 
    const admin = await adminUser.findById(req.params.id);
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }
 
    // update allowed fields only
    admin.firstName = firstName || admin.firstName;
    admin.lastName = lastName || admin.lastName;
    admin.email = email || admin.email;
    admin.mobileNumber = mobileNumber || admin.mobileNumber;
 
    await admin.save();
 
    res.status(200).json({
      success: true,
      message: "Admin updated successfully",
      data: admin,
    });
  } catch (err) {
    console.error("Update Admin Error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to update admin",
    });
  }
};
 
 
 
/**
 * DELETE ADMIN
 * DELETE /api/admin/:id
 */
export const deleteAdmin = async (req, res) => {
  try {
    const admin = await adminUser.findById(req.params.id);
 
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }
 
    await admin.deleteOne();
 
    res.status(200).json({
      success: true,
      message: "Admin deleted successfully",
    });
  } catch (err) {
    console.error("Delete Admin Error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to delete admin",
    });
  }
};
 
 