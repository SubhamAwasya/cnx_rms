import React, { useState } from "react";
import {
  Box,
  Typography,
  Divider,
  Grid,
  Paper,
  TextField,
  Button,
  Chip,
  CircularProgress,
} from "@mui/material";

import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function ClientRegistration() {
  const token = localStorage.getItem("authToken");

  const baseURL =
    import.meta.env.VITE_APP_DEVSERVER === "true"
      ? "http://128.185.150.51:8003/api"
      : "http://localhost:8003/api";

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    clientName: "",
    clientCode: "",
    clientId: "",
    ip: "",
    port: "",
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /* ================= SAME LOGIC ================= */

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (!formData.clientCode) {
        formData.clientCode = "CNX001";
      }

      if (
        !formData.clientName ||
        !formData.clientId ||
        !formData.ip ||
        !formData.port ||
        !formData.username ||
        !formData.password
      ) {
        throw new Error("Please fill all required fields");
      }

      const response = await axios.post(
        `${baseURL}/register-clients`,
        { formData },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.success) {
        setFormData({
          clientName: "",
          clientCode: "",
          clientId: "",
          ip: "",
          port: "",
          username: "",
          password: "",
        });
      } else {
        throw new Error(response.data.message || "Registration failed");
      }
    } catch (err) {
      setError(err.message || "Registration failed");
      console.error("Registration error:", err.response?.data || err);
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
            <PersonAddAlt1Icon />
          </Box>

          <Box>
            <Typography variant="h5" fontWeight={700}>
              Client Registration
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Register new client with credentials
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
                label="Client Name"
                name="clientName"
                value={formData.clientName}
                onChange={handleChange}
                sx={{ mb: 2 }}
                required
              />

              <TextField
                fullWidth
                label="Client Code"
                name="clientCode"
                value={formData.clientCode}
                onChange={handleChange}
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                label="Client ID"
                name="clientId"
                value={formData.clientId}
                onChange={handleChange}
                required
              />
            </Grid>

            {/* CONNECTION DETAILS */}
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

              <TextField
                fullWidth
                label="Username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                sx={{ mt: 2 }}
                required
              />

              <TextField
                fullWidth
                label="Password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                sx={{ mt: 2 }}
                required
              />
            </Grid>

            {/* ERROR + BUTTON */}
            <Grid item xs={12}>
              {error && (
                <Chip
                  label={error}
                  color="error"
                  sx={{ mb: 2 }}
                />
              )}

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 2,
                }}
              >
                <Button
                  variant="outlined"
                  onClick={() => navigate(-1)}
                >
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
                    <CircularProgress
                      size={22}
                      sx={{ color: "#fff" }}
                    />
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