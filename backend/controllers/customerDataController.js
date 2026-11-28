import jwt from "jsonwebtoken";
import Device from "../models/Device.js";

export const getDashboardData = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Token required",
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const { role, adminId, customerId } = decoded;
    const tokenRole = String(role).toLowerCase();

    const matchStage = {};

    if (tokenRole === "admin") {
      matchStage["currentDeviceOwner.ownerId"] = adminId;
    }

    if (tokenRole === "customeruser") {
      matchStage["currentDeviceCustomer.CustomerId"] = customerId;
    }

    // itAdmin -> no filter

    const devices = await Device.find(matchStage).lean();

    let totalOnline = 0;
    let totalOffline = 0;

    const customerMap = {};

    devices.forEach((device) => {
      const customer =
        device.currentDeviceCustomer?.CustomerName || "Admin";

      if (!customerMap[customer]) {
        customerMap[customer] = {
          customerName: customer,
          online: 0,
          offline: 0,
          totalDevices: 0,
          active: 0,
          inactive: 0,

          // Timestamp buckets
          lt30: 0,
          lt24h: 0,
          gt24h: 0,
          gt1w: 0,
        };
      }

      customerMap[customer].totalDevices++;

      // ==========================================
      // LAST HEARTBEAT
      // ==========================================

      const timestamp = device.lastData?.TIMESTAMP;

      let diffMinutes = Infinity;

      if (timestamp) {
        const lastUpdate = new Date(timestamp).getTime();

        if (!Number.isNaN(lastUpdate)) {
          diffMinutes = (Date.now() - lastUpdate) / 60000;
        }
      }

      // ==========================================
      // ONLINE / OFFLINE
      // ==========================================

      if (diffMinutes <= 60) {
        // Last heartbeat <= 30 minutes
        customerMap[customer].online++;
        totalOnline++;
      } else {
        // Last heartbeat > 30 minutes
        customerMap[customer].offline++;
        totalOffline++;
      }

      // ==========================================
      // LAST UPDATE BUCKETS
      // ==========================================

      if (diffMinutes <= 30) {
        // 0 - 30 minutes
        customerMap[customer].lt30++;
      } else if (diffMinutes <= 1440) {
        // > 30 minutes - 24 hours
        customerMap[customer].lt24h++;
      } else if (diffMinutes <= 10080) {
        // > 24 hours - 7 days
        customerMap[customer].gt24h++;
      } else {
        // > 7 days
        customerMap[customer].gt1w++;
      }

      // ==========================================
      // ACTIVE / INACTIVE
      // ==========================================

      if (device.active) {
        customerMap[customer].active++;
      } else {
        customerMap[customer].inactive++;
      }
    });

    res.json({
      summary: {
        totalDevices: devices.length,
        online: totalOnline,
        offline: totalOffline,

        active: devices.filter((d) => d.active).length,
        inactive: devices.filter((d) => !d.active).length,
      },

      customers: Object.values(customerMap),
    });
  } catch (err) {
    console.error("Dashboard error:", err);

    res.status(500).json({
      message: err.message,
    });
  }
};