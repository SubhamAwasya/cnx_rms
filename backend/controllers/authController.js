import 'dotenv/config'; // Modern way to load dotenv
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import AdminUser from "../models/adminUser.js";
import CustomerUser from '../models/CustomerUser.js';
 
// Debug check (remove after verification)
console.log('[DEBUG] JWT_SECRET exists:', !!process.env.JWT_SECRET);
 
export const register = async (email, password) => {
  try {
    // Verify JWT_SECRET is loaded
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT configuration error');
    }
 
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw {
        status: 409,
        message: 'User already exists',
        code: 'USER_EXISTS'
      };
    }
 
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hashedPassword });
 
    // JWT token generation with verification
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET, // Directly using from env
      { expiresIn: '1h' } // You can use process.env.JWT_EXPIRE if defined
    );
 
    return {
      success: true,
      user: {
        email: user.email,
        _id: user._id
      },
      token
    };
  } catch (error) {
    console.error('Registration error:', error);
    throw {
      status: error.status || 500,
      message: error.message || 'Registration failed',
      code: error.code || 'REGISTRATION_ERROR'
    };
  }
};
 
export const login = async (email, password) => {
  try {
    // Validate input
    if (!email || !password) {
      throw {
        status: 400,
        message: 'Email and password are required',
        code: 'MISSING_CREDENTIALS'
      };
    }
 
    // Find user by email
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw {
        status: 401,
        message: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      };
    }
 
    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw {
        status: 401,
        message: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      };
    }
 
    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || JWT_EXPIRE }
    );
 
    // Return user data (excluding password)
    const userObj = user.toObject();
    delete userObj.password;
 
    return {
      success: true,
      user: userObj,
      token
    };
 
  } catch (error) {
    console.error('Login error:', error);
    throw {
      status: error.status || 500,
      message: error.message || 'Login failed',
      code: error.code || 'LOGIN_ERROR'
    };
  }
};
 
 
// export const loginHandler = async (req, res) => {
//   try {
//     const body = req.body?.formData || req.body;
//     const email = (body.email || "").toLowerCase().trim();
//     const password = body.password;
 
//     if (!email || !password) {
//       return res.status(400).json({
//         success: false,
//         message: "Email & Password required",
//       });
//     }
 
//     const admin = await AdminUser.findOne({ email }).select("+password");
//     if (admin) {
//       const match = await bcrypt.compare(password, admin.password);
//       if (!match) {
//         return res.status(401).json({ success: false, message: "Invalid Credentials" });
//       }
 
//       const token = jwt.sign(
//         {
//           id: admin._id,
//           type: "admin",
//           role: admin.admin === "itAdmin" ? "itAdmin" : "admin",
//           adminType: admin.adminType, // silverPumps / castnx
//           adminId: admin.adminId,
//           userName: `${admin.firstName} ${admin.lastName}`,
//         },
//         process.env.JWT_SECRET,
//         { expiresIn: process.env.JWT_EXPIRE }
//       );
 
//       return res.status(200).json({
//         success: true,
//         user: {
//           _id: admin._id,
//           adminId: admin.adminId,
//           name: `${admin.firstName} ${admin.lastName}`,
//           email: admin.email,
//           adminType: admin.adminType,
//           role: "admin",
//         },
//         token,
//       });
//     }
 
//     /* ======================================================
//        2️⃣ NORMAL USER LOGIN
//     ====================================================== */
//     const user = await User.findOne({ email }).select("+password");
//     if (user) {
//       const match = await bcrypt.compare(password, user.password);
//       if (!match) {
//         return res.status(401).json({ success: false, message: "Invalid Credentials" });
//       }
 
//       const token = jwt.sign(
//         {
//           id: user._id,
//           type: "user",
//           role: user.role,
//         },
//         process.env.JWT_SECRET,
//         { expiresIn: process.env.JWT_EXPIRE }
//       );
 
//       return res.status(200).json({
//         success: true,
//         user: {
//           _id: user._id,
//           name: user.name,
//           email: user.email,
//           role: user.role,
//         },
//         token,
//       });
//     }
//     const customerUser = await CustomerUser.findOne({ email }).select("+password");
//     if (customerUser) {
//       const match = await bcrypt.compare(password, customerUser.password);
//       if (!match) {
//         return res.status(401).json({ success: false, message: "Invalid Credentials" });
//       }
 
//       const token = jwt.sign(
//   {
//     id: customerUser._id,
//     type: "customerUser",
//     role: "customerUser",
 
//     customerId: customerUser.customerId,
//     customerName: customerUser.customerName, // ✅ ADD THIS LINE
 
//     vendorId: customerUser.vendorId,
//     vendorName: customerUser.vendorName,
 
//     userName: `${customerUser.firstName} ${customerUser.lastName}`,
//   },
//   process.env.JWT_SECRET,
//   { expiresIn: process.env.JWT_EXPIRE }
// );
 
 
//       return res.status(200).json({
//         success: true,
//         user: {
//           _id: customerUser._id,
//           name: `${customerUser.firstName} ${customerUser.lastName}`,
//           customerName: customerUser.customerName,
//           customerId: customerUser.customerId,
//           email: customerUser.email,
//           role: "customerUser",
//         },
//         token,
//       });
//     }
 
//     return res.status(401).json({
//       success: false,
//       message: "Invalid email or password",
//     });
 
//   } catch (err) {
//     console.error("Login Error:", err);
//     return res.status(500).json({
//       success: false,
//       message: "Server Error",
//     });
//   }
// };
 
 

export const loginHandler = async (req, res) => {
  try {
    const body = req.body?.formData || req.body;

    const email = (body.email || "").toLowerCase().trim();
    const password = body.password;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email & Password required",
      });
    }

    // ================= ADMIN =================
    const admin = await AdminUser.findOne({ email })
      .select("+password")
      .maxTimeMS(10000);

    if (admin) {
      const match = await bcrypt.compare(password, admin.password);

      if (!match) {
        return res.status(401).json({
          success: false,
          message: "Invalid Credentials",
        });
      }

      if (!process.env.JWT_SECRET) {
        return res.status(500).json({
          success: false,
          message: "JWT_SECRET is missing",
        });
      }

      const token = jwt.sign(
        {
          id: admin._id,
          type: "admin",
          role: admin.admin === "itAdmin" ? "itAdmin" : "admin",
          adminType: admin.adminType,
          adminId: admin.adminId,
          userName: `${admin.firstName} ${admin.lastName}`,
        },
        process.env.JWT_SECRET,
        {
          expiresIn: process.env.JWT_EXPIRE || "1h",
        }
      );

      return res.status(200).json({
        success: true,
        user: {
          _id: admin._id,
          adminId: admin.adminId,
          name: `${admin.firstName} ${admin.lastName}`,
          email: admin.email,
          adminType: admin.adminType,
          role: admin.admin === "itAdmin" ? "itAdmin" : "admin",
        },
        token,
      });
    }

    // ================= NORMAL USER =================
    const user = await User.findOne({ email })
      .select("+password")
      .maxTimeMS(10000);

    if (user) {
      const match = await bcrypt.compare(password, user.password);

      if (!match) {
        return res.status(401).json({
          success: false,
          message: "Invalid Credentials",
        });
      }

      if (!process.env.JWT_SECRET) {
        return res.status(500).json({
          success: false,
          message: "JWT_SECRET is missing",
        });
      }

      const token = jwt.sign(
        {
          id: user._id,
          type: "user",
          role: user.role,
        },
        process.env.JWT_SECRET,
        {
          expiresIn: process.env.JWT_EXPIRE || "1h",
        }
      );

      return res.status(200).json({
        success: true,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      });
    }

    // ================= CUSTOMER USER =================
    const customerUser = await CustomerUser.findOne({ email })
      .select("+password")
      .maxTimeMS(10000);

    if (customerUser) {
      const match = await bcrypt.compare(
        password,
        customerUser.password
      );

      if (!match) {
        return res.status(401).json({
          success: false,
          message: "Invalid Credentials",
        });
      }

      if (!process.env.JWT_SECRET) {
        return res.status(500).json({
          success: false,
          message: "JWT_SECRET is missing",
        });
      }

      const token = jwt.sign(
        {
          id: customerUser._id,
          type: "customerUser",
          role: "customerUser",
          customerId: customerUser.customerId,
          customerName: customerUser.customerName,
          vendorId: customerUser.vendorId,
          vendorName: customerUser.vendorName,
          userName: `${customerUser.firstName} ${customerUser.lastName}`,
        },
        process.env.JWT_SECRET,
        {
          expiresIn: process.env.JWT_EXPIRE || "1h",
        }
      );

      return res.status(200).json({
        success: true,
        user: {
          _id: customerUser._id,
          name: `${customerUser.firstName} ${customerUser.lastName}`,
          customerName: customerUser.customerName,
          customerId: customerUser.customerId,
          email: customerUser.email,
          role: "customerUser",
        },
        token,
      });
    }

    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });

  } catch (err) {
    console.error("Login Error:", err);

    return res.status(500).json({
      success: false,
      message: err.message || "Server Error",
    });
  }
};

