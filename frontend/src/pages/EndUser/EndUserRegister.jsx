import * as XLSX from "xlsx";
import React, { useState, useRef } from "react";
import axios from "axios";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Divider,
  Stack,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function EndUserRegister() {
  const initialForm = {
    name: "",
    imei: "",
    mobileNumber: "",
  };

  const [formData, setFormData] = useState(initialForm);
  const [uploading, setUploading] = useState(false);

  const fileRef = useRef(null);
  const navigate = useNavigate();
  const token = localStorage.getItem("authToken");

  const baseURL =
    import.meta.env.VITE_APP_DEVSERVER === "true"
      ? "http://128.185.150.51:8003/api"
      : "http://localhost:8003/api";

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.imei || !formData.mobileNumber) {
      alert("All fields are required");
      return;
    }

    try {
      const res = await axios.post(
        `${baseURL}/end-user/register`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert(
        res.data?.message ||
        `User registered successfully!\nDefault Password: ${res.data?.defaultPassword || ""}`
      );
      setFormData(initialForm);
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
    }
  };

  const handleBulkUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const form = new FormData();
    form.append("file", file);

    setUploading(true);
    try {
      const res = await axios.post(
        `${baseURL}/end-user/register-bulk`,
        form,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert(res.data?.message || "Bulk upload successful");
      fileRef.current.value = "";
    } catch (err) {
      alert(err.response?.data?.message || "Bulk upload failed");
    } finally {
      setUploading(false);
    }
  };

  const downloadFormat = () => {
    const sampleData = [
      {
        name: "Test User",
        imei: "867654321098765",
        mobileNumber: "9876543210",
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "EndUsers");
    XLSX.writeFile(workbook, "EndUser_Bulk_Format.xlsx");
  };

  return (
    <Box
      sx={{
        minHeight: "88vh",
        background:
          "linear-gradient(135deg, #eef2f3 0%, #dfe9f3 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 3,
      }}
    >
      <Paper
        sx={{
          width: "100%",
          maxWidth: 700,
          borderRadius: 4,
          overflow: "hidden",
          boxShadow: "0 25px 60px rgba(0,0,0,0.1)",
        }}
      >
        {/* HEADER */}
        <Box
          sx={{
            background:
              "linear-gradient(135deg,#667eea,#764ba2)",
            color: "#fff",
            p: 3,
          }}
        >
          <Typography variant="h6" fontWeight={600}>
            Register End User
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            Create new end user account
          </Typography>
        </Box>

        {/* FORM BODY */}
        <Box sx={{ p: 4 }}>
          <Stack spacing={3}>
            <TextField
              label="Full Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              label="IMEI Number"
              name="imei"
              value={formData.imei}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              label="Mobile Number"
              name="mobileNumber"
              value={formData.mobileNumber}
              onChange={handleChange}
              fullWidth
              required
            />
          </Stack>

          {/* ACTIONS */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 2,
              mt: 4,
            }}
          >
            <Button
              onClick={() => navigate("/end-users")}
              sx={{ textTransform: "none" }}
            >
              Cancel
            </Button>

            <Button
              onClick={handleSubmit}
              sx={{
                textTransform: "none",
                px: 4,
                borderRadius: 2,
                background:
                  "linear-gradient(135deg,#667eea,#764ba2)",
                color: "#fff",
                boxShadow:
                  "0 5px 15px rgba(102,126,234,0.4)",
                "&:hover": {
                  background:
                    "linear-gradient(135deg,#5a67d8,#6b46c1)",
                },
              }}
            >
              Save User
            </Button>
          </Box>

          {/* BULK SECTION */}
          <Divider sx={{ my: 5 }} />

          <Typography variant="h6" mb={2}>
            Bulk Register (Excel)
          </Typography>

          <Box sx={{ display: "flex", gap: 2 }}>
            <Button
              variant="outlined"
              onClick={downloadFormat}
              sx={{ textTransform: "none" }}
            >
              Download Format
            </Button>

            <Button
              variant="outlined"
              component="label"
              disabled={uploading}
              sx={{ textTransform: "none" }}
            >
              {uploading ? "Uploading..." : "Upload Excel"}
              <input
                type="file"
                hidden
                accept=".xlsx,.xls"
                ref={fileRef}
                onChange={handleBulkUpload}
              />
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}

