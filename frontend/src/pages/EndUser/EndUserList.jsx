import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  CircularProgress,
  Dialog,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  Chip,
  Grid,
  TextField,
  Divider,
  Button,
} from "@mui/material";

import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import AddIcon from "@mui/icons-material/Add";
import { Link } from "react-router-dom";

export default function EndUserList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [editData, setEditData] = useState(null);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState("");
  const token = localStorage.getItem("authToken");

  const baseURL =
    import.meta.env.VITE_APP_DEVSERVER === "true"
      ? "http://128.185.150.51:8003/api"
      : "http://localhost:8003/api";

  /* ================= FETCH ================= */
  const fetchEndUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${baseURL}/end-user/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setItems(res.data?.endUsers || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEndUsers();
  }, []);

  /* ================= ACTIONS ================= */
  const deleteEndUser = async (id) => {
    if (!window.confirm("Delete this End User?")) return;
    await axios.delete(`${baseURL}/end-user/delete/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchEndUsers();
  };

  const resetPassword = async (id) => {
    if (!window.confirm("Reset password?")) return;
    await axios.post(
      `${baseURL}/end-user/reset-password`,
      { endUserId: id },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    alert("Password reset to 123456");
  };

  const updateEndUser = async () => {
    await axios.put(
      `${baseURL}/end-user/edit/${editData.endUserId}`,
      editData,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setOpenEdit(false);
    fetchEndUsers();
  };

  const filtered = items.filter((it) => {
    const term = search.toLowerCase();

    return (
      it.name?.toLowerCase().includes(term) ||
      it.mobileNumber?.includes(term) ||
      it.imei?.includes(term) ||
      it.endUserId?.toString().includes(term)
    );
  });

  const paginated = filtered.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );
  return (
    <Box
      sx={{
        minHeight: "84vh",
        background:
          "linear-gradient(135deg, #eef2f3 0%, #dfe9f3 100%)",
        p: { xs: 2, md: 5 },
      }}
    >
      {/* HEADER */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Box
          sx={{
            p: 1.5,
            borderRadius: 3,
            background:
              "linear-gradient(135deg, #667eea, #764ba2)",
            color: "#fff",
            mb: 4,
          }}
        >
          <PeopleAltIcon />
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" fontWeight={700}>
            End User Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage registered end users
          </Typography>
        </Box>
      </Box>

      {/* SUMMARY CARDS */}
      <Grid container spacing={3} mb={4}>
        {[
          { label: "Total Users", value: items.length },
          { label: "Current Page", value: page },
          { label: "Rows Per Page", value: rowsPerPage },
        ].map((item, i) => (
          <Grid item xs={12} md={4} key={i}>
            <Paper
              sx={{
                p: 3,
                borderRadius: 3,
                background:
                  "linear-gradient(135deg, #667eea, #764ba2)",
                color: "#fff",
                boxShadow:
                  "0 8px 25px rgba(102,126,234,0.3)",
              }}
            >
              <Typography variant="body2">
                {item.label}
              </Typography>
              <Typography variant="h5" fontWeight={700}>
                {item.value}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
          gap: 2,
        }}
      >
        <TextField
          label="Search user..."
          variant="outlined"
          size="small"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          sx={{ width: 300 }}
        />

        <Button
          variant="contained"
          onClick={fetchEndUsers}
          sx={{
            textTransform: "none",
            borderRadius: 2,
            background: "linear-gradient(135deg,#667eea,#764ba2)",
          }}
        >
          Refresh
        </Button>
      </Box>
      {/* TABLE */}
      <Paper
        sx={{
          borderRadius: 2,
          overflow: "hidden",
          boxShadow: "0 15px 40px rgba(0,0,0,0.08)",
        }}
      >
        {loading ? (
          <Box sx={{ textAlign: "center", py: 6 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>

            <Box
              sx={{
                maxHeight: "439.5px",
                overflow: "auto",

                /* Scrollbar width */
                "&::-webkit-scrollbar": {
                  width: "8px",
                  height: "8px",
                },

                /* Scrollbar Track */
                "&::-webkit-scrollbar-track": {
                  background: "#f1f1f1",
                  borderRadius: "10px",
                },

                /* Scrollbar Thumb */
                "&::-webkit-scrollbar-thumb": {
                  background: "linear-gradient(180deg,#667eea,#764ba2)",
                  borderRadius: "10px",
                },

                /* Hover Effect */
                "&::-webkit-scrollbar-thumb:hover": {
                  background: "#5a67d8",
                },
              }}>

              <Table stickyHeader>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#f4f6fb" }}>
                    {[
                      "S.No",
                      "EndUser ID",
                      "IMEI",
                      "Name",
                      "Mobile",
                      "First Login",
                      "Created At",
                      "Action",
                    ].map((h) => (
                      <TableCell
                        key={h}
                        sx={{ fontWeight: 700 }}
                      >
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {paginated.map((it, i) => (
                    <TableRow
                      key={it._id}
                      sx={{
                        transition: "0.2s",
                        "&:hover": {
                          backgroundColor: "#f3f5ff",
                          // transform: "scale(1.0001)",
                        },
                      }}
                    >
                      <TableCell>
                        {(page - 1) * rowsPerPage + i + 1}.
                      </TableCell>
                      <TableCell>{it.endUserId}</TableCell>
                      <TableCell>{it.imei}</TableCell>
                      <TableCell>{it.name}</TableCell>
                      <TableCell>{it.mobileNumber}</TableCell>
                      <TableCell>
                        <Chip
                          label={it.isFirstLogin ? "YES" : "NO"}
                          size="small"
                          sx={{
                            background:
                              it.isFirstLogin
                                ? "#ff9800"
                                : "#4caf50",
                            color: "#fff",
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        {it.createdAt
                          ? new Date(it.createdAt).toLocaleString()
                          : "-"}
                      </TableCell>
                      <TableCell>
                        <IconButton
                          onClick={() => {
                            setEditData(it);
                            setOpenEdit(true);
                          }}
                          sx={{ color: "#1976d2" }}
                        >
                          <EditIcon />
                        </IconButton>

                        <IconButton
                          onClick={() =>
                            resetPassword(it.endUserId)
                          }
                          sx={{ color: "#ff9800" }}
                        >
                          <RestartAltIcon />
                        </IconButton>

                        <IconButton
                          onClick={() =>
                            deleteEndUser(it.endUserId)
                          }
                          sx={{ color: "#d32f2f" }}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>


            </Box>


            {/* PAGINATION */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                p: 3,
              }}
            >
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel>Rows per page</InputLabel>
                <Select
                  value={rowsPerPage}
                  label="Rows per page"
                  onChange={(e) => {
                    setRowsPerPage(Number(e.target.value));
                    setPage(1);
                  }}
                >
                  {[10, 25, 50, 100].map((v) => (
                    <MenuItem key={v} value={v}>
                      {v}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Pagination
                count={Math.ceil(filtered.length / rowsPerPage)}
                page={page}
                onChange={(e, v) => setPage(v)}
                color="primary"
                shape="rounded"
                showFirstButton
                showLastButton
                sx={{
                  "& .MuiPaginationItem-root": {
                    borderRadius: 0,
                    fontWeight: 600,
                    color: "#006aff",
                    minWidth: 36,
                    backgroundColor: "transparent !important",
                    border: "none",
                  },

                  "& .MuiPaginationItem-root:hover": {
                    backgroundColor: "transparent",
                    color: "#111827",
                  },

                  "& .Mui-selected": {
                    backgroundColor: "transparent !important",
                    color: "#111827",
                    borderBottom: "3px solid #6366f1",
                  },

                  "& .Mui-selected:hover": {
                    backgroundColor: "transparent",
                  },
                }}
              />
            </Box>
          </>
        )}
      </Paper>

      {/* FLOATING BUTTON */}
      <Link to="/EndUserRegister">
        <Box
          sx={{
            position: "fixed",
            bottom: 30,
            right: 40,
            width: 60,
            height: 60,
            borderRadius: "50%",
            background:
              "linear-gradient(135deg, #ff9966, #ff5e62)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            boxShadow:
              "0 8px 25px rgba(255,94,98,0.4)",
            transition: "0.3s",
            "&:hover": { transform: "scale(1.1)" },
          }}
        >
          <AddIcon />
        </Box>
      </Link>

      {/* EDIT MODAL */}

      <Dialog
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 4,
            overflow: "hidden",
            boxShadow: "0 25px 60px rgba(0,0,0,0.15)",
          },
        }}
      >
        {/* HEADER */}
        <Box
          sx={{
            p: 3,
            background: "linear-gradient(135deg,#667eea,#764ba2)",
            color: "#fff",
          }}
        >
          <Typography variant="h6" fontWeight={600}>
            Edit End User
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            EndUser ID: {editData?.endUserId}
          </Typography>
        </Box>

        {/* BODY */}
        <Box sx={{ p: 4, backgroundColor: "#f9fbff" }}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                label="Full Name"
                fullWidth
                variant="outlined"
                value={editData?.name || ""}
                onChange={(e) =>
                  setEditData({ ...editData, name: e.target.value })
                }
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="IMEI Number"
                fullWidth
                variant="outlined"
                value={editData?.imei || ""}
                onChange={(e) =>
                  setEditData({ ...editData, imei: e.target.value })
                }
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Mobile Number"
                fullWidth
                variant="outlined"
                value={editData?.mobileNumber || ""}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    mobileNumber: e.target.value,
                  })
                }
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 4 }} />

          {/* ACTION BUTTONS */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 2,
            }}
          >
            <Button
              variant="outlined"
              onClick={() => setOpenEdit(false)}
              sx={{
                borderRadius: 2,
                textTransform: "none",
              }}
            >
              Cancel
            </Button>

            <Button
              onClick={updateEndUser}
              sx={{
                borderRadius: 2,
                textTransform: "none",
                px: 4,
                background:
                  "linear-gradient(135deg,#667eea,#764ba2)",
                color: "#fff",
                "&:hover": {
                  background:
                    "linear-gradient(135deg,#5a6fd1,#6a3ea1)",
                },
              }}
            >
              Save Changes
            </Button>
          </Box>
        </Box>
      </Dialog>
    </Box>
  );
}