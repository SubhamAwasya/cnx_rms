




// import ErrorHandeler from "../utils/errorHandler.js";
// import jwt from "jsonwebtoken";
// import User from "../models/User.js";

// export const isAuthenticatedUser = async (req, res, next) => {
//   const { token } = req.cookies;

//   if (!token) {
//     return next(new ErrorHandeler("Please Login to access this resource", 401));
//   }

//   const decodedData = jwt.verify(token, process.env.JWT_SECRET);

//   req.user = await User.findById(decodedData.id);

//   next();
// };

// export const authorizeRoles = (...roles) => {
//   return (req, res, next) => {
//     if (!roles.includes(req.user.role)) {
//       return next(
//         new ErrorHander(
//           `Role: ${req.user.role} is not allowed to access this resource`,
//           403
//         )
//       );
//     }

//     next();
//   };
// };


// export default function authMiddleware(req, res, next) {
//   try {
//     const authHeader = req.headers.authorization || '';
//     const token = authHeader.replace('Bearer ', '');
//     if (!token) return res.status(401).json({ message: 'No token' });
//     const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret'); // use env secret
//     req.user = payload;
//     next();
//   } catch (err) {
//     return res.status(401).json({ message: 'Unauthorized' });
//   }
// }






import ErrorHandeler from "../utils/errorHandler.js";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import CustomerUser from "../models/CustomerUser.js";

export const isAuthenticatedUser = async (req, res, next) => {
  const { token } = req.cookies;

  if (!token) {
    return next(new ErrorHandeler("Please Login to access this resource", 401));
  }

  const decodedData = jwt.verify(token, process.env.JWT_SECRET);

  req.user = await User.findById(decodedData.id);

  next();
};

export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorHander(
          `Role: ${req.user.role} is not allowed to access this resource`,
          403
        )
      );
    }

    next();
  };
};


export default function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: 'No token' });
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret'); // use env secret
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
}




export const verifyAdminToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Token missing" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const isITAdmin = decoded.role === "itAdmin";

    req.admin = {
      adminId: decoded.adminId || decoded.id, // ✅ fallback
      adminType: decoded.adminType || "it",
      role: decoded.role,
      userName: decoded.userName || decoded.name || "",
      isITAdmin,
    };

    next();
  } catch (err) {
    console.error("VERIFY TOKEN ERROR:", err);
    return res.status(401).json({ message: "Invalid token" });
  }
};
