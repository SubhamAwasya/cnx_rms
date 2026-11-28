import Device from "../models/Device.js";
import AdminUser from "../models/adminUser.js"; // adminUser model
import mongoose from "mongoose";




export const getAdminList = async (req, res) => {
  try {
    const admins = await AdminUser
      .find({})
      .select("adminId firstName lastName email mobileNumber -_id")
      .lean();

    const data = admins.map(a => ({
      adminId: a.adminId,
      name: `${a.firstName} ${a.lastName}`,
      email: a.email,
      mobileNumber: a.mobileNumber,
    }));

    res.json({
      success: true,
      count: data.length,
      data,
    });
  } catch (err) {
    console.error("ADMIN LIST ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const assignDeviceOwner = async (req, res) => {
  try {
    const { serialNo, adminId } = req.body;

    if (!serialNo || !adminId) {
      return res.status(400).json({
        success: false,
        message: "serialNo and adminId are required",
      });
    }

    const admin = await AdminUser.findOne({ adminId }).lean();
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin user not found",
      });
    }

    const device = await Device.findOne({ serialNo });
    if (!device) {
      return res.status(404).json({
        success: false,
        message: "Device not found",
      });
    }

    // 🔹 ONLY owner assign
    device.currentDeviceOwner = {
      ownerId: admin.adminId,
      ownerName: `${admin.firstName} ${admin.lastName}`,
    };

    // 🔥 THIS IS THE FIX
    await device.save({ validateBeforeSave: false });

    return res.status(200).json({
      success: true,
      message: "Device owner assigned successfully",
      data: {
        serialNo: device.serialNo,
        currentDeviceOwner: device.currentDeviceOwner,
      },
    });
  } catch (error) {
    console.error("Assign Device Owner Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};




 
export const bulkAssignDeviceOwnerByIMEI = async (req, res) => {
  try {
    const rows = req.body; // 👈 JSON ARRAY
 
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid or empty data",
      });
    }
 
    const result = {
      success: [],
      failed: [],
    };
 
    for (const row of rows) {
      const { imei, adminId } = row;
 
      if (!imei || !adminId) {
        result.failed.push({ imei, adminId, reason: "Missing fields" });
        continue;
      }
 
      const admin = await AdminUser.findOne({ adminId }).lean();
      if (!admin) {
        result.failed.push({ imei, adminId, reason: "Admin not found" });
        continue;
      }
 
      const device = await Device.findOne({ imei });
      if (!device) {
        result.failed.push({ imei, adminId, reason: "Device not found" });
        continue;
      }
 
      device.currentDeviceOwner = {
        ownerId: admin.adminId,
        ownerName: `${admin.firstName} ${admin.lastName}`,
      };
 
      await device.save({ validateBeforeSave: false });
 
      result.success.push({ imei, adminId });
    }
 
    return res.status(200).json({
      success: true,
      message: "Bulk owner update completed",
      summary: {
        total: rows.length,
        success: result.success.length,
        failed: result.failed.length,
      },
      result,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
 
 
 
 