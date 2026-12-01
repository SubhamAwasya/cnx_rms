import React, { useState } from "react";
import axios from "axios";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Checkbox,
  FormControlLabel,
  Avatar,
  Divider,
  Grid,
  InputAdornment,
  IconButton,
} from "@mui/material";

import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

const CustomerRegister = () => {
  const [formData, setFormData] = useState({
    customerName: "",
    firstName: "",
    lastName: "",
    email: "",
    mobileNumber: "",
    password: "",
    configuration: false,
  });

  const [logoFile, setLogoFile] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  const token = localStorage.getItem("authToken");

  /* ================= HANDLE CHANGE ================= */
  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleLogoChange = (e) => {
    if (e.target.files[0]) {
      setLogoFile(e.target.files[0]);
    }
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setStatus("");

    try {
      const payload = new FormData();

      payload.append("customerName", formData.customerName);
      payload.append("firstName", formData.firstName);
      payload.append("lastName", formData.lastName);
      payload.append("email", formData.email);
      payload.append("mobileNumber", formData.mobileNumber);
      payload.append("password", formData.password);
      payload.append("configuration", formData.configuration);

      payload.append("adminType", localStorage.getItem("adminType"));
      payload.append("vendorId", localStorage.getItem("adminId"));
      payload.append("vendorName", localStorage.getItem("userName"));
      payload.append("createdBy", localStorage.getItem("userName"));

      if (logoFile) {
        payload.append("logo", logoFile);
      }

      const res = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8003/api"}/customers/register`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage(
        `Customer Registered Successfully (ID: ${res.data.data.customerId})`
      );
      setStatus("success");

      setFormData({
        customerName: "",
        firstName: "",
        lastName: "",
        email: "",
        mobileNumber: "",
        password: "",
        configuration: false,
      });
      setLogoFile(null);
    } catch (err) {
      setMessage(err.response?.data?.message || "Something went wrong");
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "88vh",
        background:
          "linear-gradient(135deg,#eef2f3 0%,#dfe9f3 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 3,
      }}
    >
      <Paper
        sx={{
          width: "100%",
          maxWidth: 800,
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
            Create Customer
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            Register a new customer account
          </Typography>
        </Box>

        {/* BODY */}
        <Box sx={{ p: 4 }}>
          {/* LOGO SECTION */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 3, mb: 4 }}>
            <Avatar
              variant="rounded"
              src={logoFile ? URL.createObjectURL(logoFile) : ""}
              sx={{
                width: 80,
                height: 80,
                border: "1px solid #ddd",
                bgcolor: "#f5f5f5",
              }}
            />

            <Button variant="outlined" component="label">
              Upload Logo
              <input
                hidden
                type="file"
                accept=".png,.jpg,.jpeg"
                onChange={handleLogoChange}
              />
            </Button>
          </Box>

          <Divider sx={{ mb: 4 }} />

          {/* FORM */}
          <Box component="form" onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Customer Name"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="First Name"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Last Name"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Mobile Number"
                  name="mobileNumber"
                  value={formData.mobileNumber}
                  onChange={handleChange}
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  required
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() =>
                            setShowPassword(!showPassword)
                          }
                          edge="end"
                        >
                          {showPassword ? (
                            <VisibilityOff />
                          ) : (
                            <Visibility />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox
                      name="configuration"
                      checked={formData.configuration}
                      onChange={handleChange}
                    />
                  }
                  label="Enable Configuration"
                />
              </Grid>

              <Grid item xs={12}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                  }}
                >
                  <Button
                    type="submit"
                    disabled={loading}
                    sx={{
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
                    {loading
                      ? "Creating..."
                      : "Register Customer"}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Box>

          {/* MESSAGE */}
          {message && (
            <Typography
              sx={{
                mt: 3,
                fontWeight: 500,
                color:
                  status === "success"
                    ? "#2e7d32"
                    : "#d32f2f",
              }}
            >
              {message}
            </Typography>
          )}
        </Box>
      </Paper>
    </Box>
  );
};

export default CustomerRegister;
