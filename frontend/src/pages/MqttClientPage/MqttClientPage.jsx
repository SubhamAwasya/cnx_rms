import React, { useState, useRef } from "react";
import {
  Box,
  Typography,
  InputAdornment,
  Divider,
  Grid,
  Paper,
  TextField,
  Button,
  IconButton,
  Chip,
  CircularProgress,
} from "@mui/material";

import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import RemoveCircleOutlineIcon from "@mui/icons-material/RemoveCircleOutline";
import SearchIcon from "@mui/icons-material/Search";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import DownloadIcon from "@mui/icons-material/Download";
import RouterIcon from "@mui/icons-material/Router";

import { useNavigate } from "react-router-dom";
import axios from "axios";
import * as XLSX from "xlsx";

export default function MQTTClientRegistration() {
  const token = localStorage.getItem("authToken");

  const baseURL =
    import.meta.env.VITE_APP_DEVSERVER === "true"
      ? "http://128.185.150.51:8003/api"
      : "http://localhost:8003/api";

  const navigate = useNavigate();
  const excelInputRef = useRef(null);

  const [formData, setFormData] = useState({
    clientName: "",
    clientCode: "",
    ip: "",
    port: "",
    devices: [{ id: "" }],
  });

  const [loading, setLoading] = useState(false);
  const [findLoading, setFindLoading] = useState(false);
  const [error, setError] = useState("");

  /* ================= SAME LOGIC ================= */

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDeviceChange = (index, e) => {
    const updated = [...formData.devices];
    updated[index].id = e.target.value;
    setFormData((prev) => ({ ...prev, devices: updated }));
  };

  const addDevice = () => {
    setFormData((prev) => ({
      ...prev,
      devices: [...prev.devices, { id: "" }],
    }));
  };

  const removeDevice = (index) => {
    if (formData.devices.length > 1) {
      const updated = [...formData.devices];
      updated.splice(index, 1);
      setFormData((prev) => ({ ...prev, devices: updated }));
    }
  };

  const downloadTemplate = () => {
    const worksheet = XLSX.utils.json_to_sheet([
      { deviceId: "DEV001" },
      { deviceId: "DEV002" },
      { deviceId: "DEV003" },
    ]);

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Devices");
    XLSX.writeFile(workbook, "mqtt_device_template.xlsx");
  };

  const handleExcelUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = (evt) => {
      const data = new Uint8Array(evt.target.result);
      const workbook = XLSX.read(data, { type: "array" });

      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet);

      const devicesFromExcel = rows
        .map((r) => r.deviceId || r.DeviceId || r.DEVICEID)
        .filter(Boolean)
        .map((id) => ({ id: String(id).trim() }));

      if (devicesFromExcel.length === 0) {
        setError("'deviceId' Not Found in Excel");
        return;
      }

      const unique = [
        ...new Map(devicesFromExcel.map((d) => [d.id, d])).values(),
      ];

      setFormData((prev) => ({
        ...prev,
        devices: unique,
      }));
    };

    reader.readAsArrayBuffer(file);
  };

  const handleFindClient = async () => {
    if (!formData.clientCode) {
      setError("Please enter a client code");
      return;
    }

    setFindLoading(true);
    setError("");

    try {
      const response = await axios.get(
        `${baseURL}/find-clients/${formData.clientCode}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        const clientData = response.data.data;

        setFormData((prev) => ({
          ...prev,
          clientName: clientData.clientName || "",
          clientCode: clientData.clientCode || prev.clientCode,
          ip: clientData.ip || "",
          port: clientData.port || "",
          devices:
            prev.devices && prev.devices.some((d) => d.id)
              ? prev.devices
              : clientData.devices?.length > 0
                ? clientData.devices.map((d) => ({
                  id: d.deviceId || "",
                }))
                : [{ id: "" }],
        }));
      } else {
        setError(response.data.message || "Client not found");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Error fetching client");
    } finally {
      setFindLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (
        !formData.clientName ||
        !formData.clientCode ||
        !formData.ip ||
        !formData.port
      ) {
        throw new Error("Please fill all required fields");
      }

      for (const device of formData.devices) {
        if (!device.id) {
          throw new Error("Please fill all device IDs");
        }
      }

      const response = await axios.post(
        `${baseURL}/register-mqtt-clients`,
        { formData },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        navigate("/mqtt-clients");
      } else {
        throw new Error(response.data.message || "Registration failed");
      }
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <Box
      sx={{
        minHeight: "84.7vh",
        background:
          "linear-gradient(135deg,#eef2f3 0%,#dfe9f3 100%)",
        p: { xs: 2, md: 5 },
      }}
    >
      {/* HEADER */}

      <Box
        sx={{
          backdropFilter: "blur(10px)",
          background: "rgba(255,255,255,0.85)",
          borderRadius: 3,
          p: 3,
          mb: 2,
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box
            sx={{
              p: 1.5,
              borderRadius: 3,
              background:
                "linear-gradient(135deg,#667eea,#764ba2)",
              color: "#fff",
            }}
          >
            <RouterIcon />
          </Box>

          <Box >
            <Typography variant="h5" fontWeight={700}>
              MQTT Device Registration
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Register New Devices
            </Typography>
          </Box>
        </Box>
      </Box>
      {/* MAIN CARD */}
      <Paper
        sx={{
          borderRadius: 4,
          p: 4,
          boxShadow: "0 15px 40px rgba(0,0,0,0.08)",
        }}
      >
        <form onSubmit={handleSubmit}>
          <Grid container spacing={4}>
            {/* CLIENT INFO */}
            <Grid item xs={12} md={6}>
              <Typography variant="h6" mb={2}>
                Client Information
              </Typography>

              <TextField
                fullWidth
                label="Client Code"
                name="clientCode"
                value={formData.clientCode}
                onChange={handleChange}
                sx={{ mb: 2 }}
                required
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <Button
                        size="small"
                        variant="contained"
                        onClick={handleFindClient}
                        disabled={findLoading}
                        startIcon={<SearchIcon />}
                      >
                        {findLoading ? "Searching..." : "Find"}
                      </Button>
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                label="Client Name"
                name="clientName"
                value={formData.clientName}
                onChange={handleChange}
                required
              />
            </Grid>

            {/* CONNECTION */}
            <Grid item xs={12} md={6}>
              <Typography variant="h6" mb={2}>
                Connection Details
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={8}>
                  <TextField
                    fullWidth
                    label="IP Address"
                    name="ip"
                    value={formData.ip}
                    onChange={handleChange}
                    required
                  />
                </Grid>

                <Grid item xs={4}>
                  <TextField
                    fullWidth
                    label="Port"
                    name="port"
                    type="number"
                    value={formData.port}
                    onChange={handleChange}
                    required
                  />
                </Grid>
              </Grid>
            </Grid>

            {/* DEVICES */}
            <Grid item xs={12}>
              <Typography variant="h6" mb={2}>
                Devices
              </Typography>

              <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
                <Button startIcon={<AddCircleOutlineIcon />} onClick={addDevice}>
                  Add Device
                </Button>

                <Button startIcon={<UploadFileIcon />} component="label">
                  Upload Excel
                  <input
                    hidden
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleExcelUpload}
                  />
                </Button>

                <Button startIcon={<DownloadIcon />} onClick={downloadTemplate}>
                  Download Template
                </Button>
              </Box>

              {formData.devices.map((device, index) => (
                <Grid container spacing={2} key={index} sx={{ mb: 2 }}>
                  <Grid item xs={10}>
                    <TextField
                      fullWidth
                      label="Device ID"
                      value={device.id}
                      onChange={(e) => handleDeviceChange(index, e)}
                      required
                    />
                  </Grid>

                  <Grid item xs={2}>
                    {formData.devices.length > 1 && (
                      <IconButton onClick={() => removeDevice(index)}>
                        <RemoveCircleOutlineIcon color="error" />
                      </IconButton>
                    )}
                  </Grid>
                </Grid>
              ))}
            </Grid>

            {/* ERROR + SUBMIT */}
            <Grid item xs={12}>
              {error && (
                <Chip label={error} color="error" sx={{ mb: 2 }} />
              )}

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 2,
                }}
              >
                <Button variant="outlined" onClick={() => navigate(-1)}>
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  sx={{
                    background:
                      "linear-gradient(135deg,#667eea,#764ba2)",
                    "&:hover": {
                      background:
                        "linear-gradient(135deg,#5a67d8,#6b46c1)",
                    },
                  }}
                >
                  {loading ? (
                    <CircularProgress size={22} sx={{ color: "#fff" }} />
                  ) : (
                    "Register Client"
                  )}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
}