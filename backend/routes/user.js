// import express from "express";
// import {
//   registerUser,
//   loginUser,
//   logout,
//   forgotPassword,
//   resetPassword,
//   getUserDetails,
//   updatePassword,
//   updateProfile,
//   getAllUser,
//   getSingleUser,
//   updateUserRole,
//   deleteUser,
//   getCustomerUserList,
// } from "../controllers/userController.js";
// import { isAuthenticatedUser, authorizeRoles } from "../middlewares/authMiddleware.js";

// const router = express.Router();

// // router.route("/auth/register").post(registerUser);
// router.post("/auth/register", registerUser)

// router.route("/auth/login").post(loginUser);

// router.route("/password/forgot").post(forgotPassword);

// router.route("/password/reset/:token").put(resetPassword);

// router.route("/logout").get(logout);

// router.route("/me").get(isAuthenticatedUser, getUserDetails);

// router.route("/get-customer-list").get( getCustomerUserList);

// router.route("/password/update").put(isAuthenticatedUser, updatePassword);

// router.route("/me/update").put(isAuthenticatedUser, updateProfile);

// router
//   .route("/admin/users")
//   .get(isAuthenticatedUser, authorizeRoles("admin"), getAllUser);

// router
//   .route("/admin/user/:id")
//   .get(isAuthenticatedUser, authorizeRoles("admin"), getSingleUser)
//   .put(isAuthenticatedUser, authorizeRoles("admin"), updateUserRole)
//   .delete(isAuthenticatedUser, authorizeRoles("admin"), deleteUser);

// export default router;










import express from "express";
import {
  registerUser,
  loginUser,
  logout,
  forgotPassword,
  resetPassword,
  getUserDetails,
  updatePassword,
  updateProfile,
  getAllUser,
  getSingleUser,
  updateUserRole,
  deleteUser,
  getCustomerUserList,
  getCustomerList,
} from "../controllers/userController.js";
import { isAuthenticatedUser, authorizeRoles } from "../middlewares/authMiddleware.js";
import { loginHandler } from "../controllers/authController.js";


const router = express.Router();

// router.route("/auth/register").post(registerUser);
router.post("/auth/register", registerUser)

// router.route("/auth/login").post(loginUser);

router.post("/auth/login", loginHandler);

router.route("/password/forgot").post(forgotPassword);

router.route("/password/reset/:token").put(resetPassword);

router.route("/logout").get(logout);

router.route("/me").get(isAuthenticatedUser, getUserDetails);

router.route("/get-customer-list").get( getCustomerUserList);

router.route("/list").get( getCustomerList);


router.route("/password/update").put(isAuthenticatedUser, updatePassword);

router.route("/me/update").put(isAuthenticatedUser, updateProfile);

router
  .route("/admin/users")
  .get(isAuthenticatedUser, authorizeRoles("admin"), getAllUser);

router
  .route("/admin/user/:id")
  .get(isAuthenticatedUser, authorizeRoles("admin"), getSingleUser)
  .put(isAuthenticatedUser, authorizeRoles("admin"), updateUserRole)
  .delete(isAuthenticatedUser, authorizeRoles("admin"), deleteUser);

export default router;
