import DeviceVersionConfig from "../models/DeviceVersionConfig.js";

/* ================= SAVE / UPDATE ================= */

export const saveDeviceVersion = async (req, res) => {
  try {
    const { deviceType, latestVersion } = req.body;

    if (!deviceType || !latestVersion) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const data = await DeviceVersionConfig.findOneAndUpdate(
      { deviceType },
      { latestVersion },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      message: "Saved successfully",
      data,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Save failed" });
  }
};

/* ================= GET ALL ================= */

export const getDeviceVersions = async (req, res) => {
  const list = await DeviceVersionConfig.find().sort({ createdAt: -1 });

  res.json({
    success: true,
    data: list,
  });
};

/* ================= DELETE ================= */

export const deleteDeviceVersion = async (req, res) => {
  const { id } = req.params;

  await DeviceVersionConfig.findByIdAndDelete(id);

  res.json({
    success: true,
    message: "Deleted",
  });
};