


console.log("APP.JS LOADED");
import express from "express";
import { getDashboardData } from "../controllers/customerDataController.js";

const router = express.Router();

// Test Route
router.get("/test", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Customer Routes Working Successfully",
  });
});

// Dashboard Route
router.get("/static", getDashboardData);

export default router;