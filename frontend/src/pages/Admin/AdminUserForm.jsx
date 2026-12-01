import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Stack,
  Typography,
  Box,
  Divider
} from "@mui/material";

export default function AdminUserForm({ onClose, editData }) {
  const isEdit = Boolean(editData);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    mobileNumber: "",
    password: "",
    adminType: "",
  });

  /* ================= PREFILL ================= */
  useEffect(() => {
    if (editData) {
      setFormData({
        firstName: editData.firstName || "",
        lastName: editData.lastName || "",
        email: editData.email || "",
        mobileNumber: editData.mobileNumber || "",
        password: "",
        adminType: editData.adminType || "",
      });
    }
  }, [editData]);

  /* ================= HANDLE CHANGE ================= */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("authToken");
      if (!token) return alert("Login expired");

      if (!isEdit) {
        if (!formData.adminType) return alert("Select Admin Type");

        await axios.post(
          `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8003/api"}/admin/create`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        alert("Admin created successfully");
      } else {
        await axios.put(
          `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8003/api"}/admin/${editData._id}`,
          {
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            mobileNumber: formData.mobileNumber,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        alert("Admin updated successfully");
      }

      onClose();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 4,
          overflow: "hidden",
        },
      }}
    >
      {/* HEADER */}
      <Box
        sx={{
          background: "linear-gradient(135deg, #667eea, #764ba2)",
          color: "#fff",
          p: 3,
        }}
      >
        <Typography variant="h6" fontWeight={600}>
          {isEdit ? "Edit Admin User" : "Create Admin User"}
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.9 }}>
          {isEdit
            ? "Update administrator information"
            : "Fill details to create new administrator"}
        </Typography>
      </Box>

      <DialogContent sx={{ p: 3 }}>
        <Stack spacing={2} mt={1}>
          <TextField
            label="First Name"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            fullWidth
            required
          />

          <TextField
            label="Last Name"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            fullWidth
            required
          />

          <TextField
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            fullWidth
            required
            InputProps={{ readOnly: isEdit }}
          />

          <TextField
            label="Mobile Number"
            name="mobileNumber"
            value={formData.mobileNumber}
            onChange={handleChange}
            fullWidth
            required
          />

          {!isEdit && (
            <TextField
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              fullWidth
              required
            />
          )}

          {!isEdit && (
            <FormControl fullWidth required>
              <InputLabel>Admin Type</InputLabel>
              <Select
                name="adminType"
                value={formData.adminType}
                label="Admin Type"
                onChange={handleChange}
              >
                <MenuItem value="silverPumps">Silver Pumps</MenuItem>
                <MenuItem value="castnx">CastNX</MenuItem>
              </Select>
            </FormControl>
          )}
        </Stack>
      </DialogContent>

      <Divider />

      {/* ACTIONS */}
      <DialogActions sx={{ p: 2 }}>
        <Button
          onClick={onClose}
          sx={{
            textTransform: "none",
            fontWeight: 500,
          }}
        >
          Cancel
        </Button>

        <Button
          onClick={handleSubmit}
          variant="contained"
          sx={{
            textTransform: "none",
            px: 3,
            borderRadius: 2,
            background: "linear-gradient(135deg, #667eea, #764ba2)",
            boxShadow: "0 5px 15px rgba(102,126,234,0.4)",
            "&:hover": {
              background: "linear-gradient(135deg, #5a67d8, #6b46c1)",
            },
          }}
        >
          {isEdit ? "Update Admin" : "Create Admin"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}