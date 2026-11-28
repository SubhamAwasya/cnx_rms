import React, { useState, useEffect } from "react";
import {
  Box,
  TextField,
  Button,
  Paper,
  Typography,
  Grid,
  CircularProgress,
  Divider,
} from "@mui/material";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";


const initial = {
  imei1: "",
  serialno1: "",
  host1: "",
  port1: "",
  clientID1: "",
  username1: "",
  password1: "",
};

export default function TpsForm() {
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();

  const token = localStorage.getItem("authToken");
  const baseURL =
    import.meta.env.VITE_APP_DEVSERVER === "true"
      ? "http://128.185.150.51:8003/api"
      : "http://localhost:8003/api";

  /* ================= FETCH IF EDIT ================= */

  useEffect(() => {
    if (!id) return;

    let mounted = true;
    setLoading(true);

    axios
      .get(`${baseURL}/tps/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (!mounted) return;
        const d = res.data?.data || res.data;

        setForm({
          imei1: d?.imei1 ?? "",
          serialno1: d?.serialno1 ?? "",
          host1: d?.host1 ?? "",
          port1: d?.port1 ?? "",
          clientID1: d?.clientID1 ?? "",
          username1: d?.username1 ?? "",
          password1: d?.password1 ?? "",
        });
      })
      .catch((err) => {
        console.error("Fetch TPS error", err);
        alert("Failed to load TPS record");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [id]);

  const handleChange =
    (key) => (e) =>
      setForm({
        ...form,
        [key]: e.target.value,
      });

  /* ================= SAVE ================= */

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (id) {
        await axios.put(`${baseURL}/tps/${id}`, form, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
      } else {
        await axios.post(`${baseURL}/tps`, form, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
      }

      navigate("/tps-list");
    } catch (err) {
      console.error("Save error", err);
      alert(err?.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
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
          maxWidth: 900,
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
            display: "flex",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="h6" fontWeight={600}>
              {id ? "Edit TPS" : "Create TPS"}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              {id
                ? "Update TPS device configuration"
                : "Register new TPS device"}
            </Typography>
          </Box>
        </Box>

        {/* BODY */}
        <Box sx={{ p: 4 }}>
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <Divider sx={{ mb: 4 }} />

              <Box component="form" onSubmit={handleSubmit}>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="IMEI"
                      value={form.imei1}
                      onChange={handleChange("imei1")}
                      required
                    />
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Serial No."
                      value={form.serialno1}
                      onChange={handleChange("serialno1")}
                      required
                    />
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Host"
                      value={form.host1}
                      onChange={handleChange("host1")}
                      required
                    />
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Port"
                      type="number"
                      value={form.port1}
                      onChange={handleChange("port1")}
                      required
                    />
                  </Grid>

                  <Grid item xs={12} md={8}>
                    <TextField
                      fullWidth
                      label="Client ID"
                      value={form.clientID1}
                      onChange={handleChange("clientID1")}
                      required
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Username"
                      value={form.username1}
                      onChange={handleChange("username1")}
                      required
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Password"
                      value={form.password1}
                      onChange={handleChange("password1")}
                    />
                  </Grid>

                  {/* BUTTONS */}
                  <Grid item xs={12}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "flex-end",
                        gap: 2,
                      }}
                    >
                      <Button
                        variant="outlined"
                        onClick={() => navigate("/tps-list")}
                        disabled={saving}
                      >
                        Cancel
                      </Button>

                      <Button
                        type="submit"
                        disabled={saving}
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
                        {saving
                          ? "Saving..."
                          : id
                          ? "Update"
                          : "Save TPS"}
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            </>
          )}
        </Box>
      </Paper>
    </Box>
  );
}