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
  Button,
  TextField,
} from "@mui/material";
import AdminIcon from "@mui/icons-material/AdminPanelSettings";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import AdminUserForm from "./AdminUserForm";

export default function AdminDetailsTable() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState("");

  const token = localStorage.getItem("authToken");
  const baseURL =
    import.meta.env.VITE_APP_DEVSERVER === "true"
      ? "http://128.185.150.51:8003/api"
      : "http://localhost:8003/api";

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${baseURL}/admin/list`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAdmins(res.data?.data || []);
    } catch (err) {
      setAdmins([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this admin?")) return;
    await axios.delete(`${baseURL}/admin/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchAdmins();
  };

  const handleEdit = (admin) => {
    setEditData(admin);
    setOpenModal(true);
  };


  const filteredAdmins = admins.filter((a) => {
    const keyword = search.toLowerCase();

    return (
      a.adminId?.toLowerCase().includes(keyword) ||
      a.firstName?.toLowerCase().includes(keyword) ||
      a.lastName?.toLowerCase().includes(keyword) ||
      a.email?.toLowerCase().includes(keyword) ||
      a.mobileNumber?.toLowerCase().includes(keyword) ||
      a.adminType?.toLowerCase().includes(keyword)
    );
  });

  const paginated = filteredAdmins.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  return (






    <Box
      sx={{
        minHeight: "85vh",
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
            mb: 4
          }}
        >
          <AdminIcon />
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" fontWeight={700}>
            Admin Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage your system administrators
          </Typography>
        </Box>
      </Box>

      {/* SUMMARY CARDS */}
      <Grid container spacing={3} mb={4}>
        {[
          { label: "Total Admins", value: admins.length },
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
                boxShadow: "0 8px 25px rgba(102,126,234,0.3)",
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
          variant="outlined"
          size="small"
          label="Search by Name, email, mobile..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          sx={{ width: 300 }}
        />
        <Button
          variant="contained"
          onClick={fetchAdmins}
          sx={{
            textTransform: "none",
            borderRadius: 2,
            background: "linear-gradient(135deg,#667eea,#764ba2)",
          }}
        >
          Refresh
        </Button>
      </Box>

      {/* TABLE SECTION */}
      <Paper
        sx={{
          borderRadius: 4,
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
              }}
            >
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#f4f6fb" }}>
                    {[
                      "S.No",
                      "Admin ID",
                      "Name",
                      "Email",
                      "Mobile",
                      "Admin Type",
                      "Created By",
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
                  {paginated.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        No Admin Users Found
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginated.map((a, i) => (
                      <TableRow
                        key={a._id}
                        sx={{
                          transition: "0.2s",
                          "&:hover": {
                            backgroundColor: "#f3f5ff",
                            // transform: "scale(1.01)",
                          },
                        }}
                      >
                        <TableCell>
                          {(page - 1) * rowsPerPage + i + 1}
                        </TableCell>
                        <TableCell>{a.adminId}</TableCell>
                        <TableCell>
                          {a.firstName} {a.lastName}
                        </TableCell>
                        <TableCell>{a.email}</TableCell>
                        <TableCell>{a.mobileNumber}</TableCell>
                        <TableCell>
                          <Chip
                            label={a.adminType}
                            size="small"
                            sx={{
                              background:
                                "linear-gradient(135deg, #43cea2, #185a9d)",
                              color: "#fff",
                            }}
                          />
                        </TableCell>
                        <TableCell>{a.createdBy}</TableCell>

                        <TableCell>
                          <IconButton
                            onClick={() => handleEdit(a)}
                            sx={{
                              color: "#1976d2",
                              "&:hover": {
                                backgroundColor: "#e3f2fd",
                              },
                            }}
                          >
                            <EditIcon />
                          </IconButton>

                          <IconButton
                            onClick={() => handleDelete(a._id)}
                            sx={{
                              color: "#d32f2f",
                              "&:hover": {
                                backgroundColor: "#ffebee",
                              },
                            }}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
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


              <FormControl size="small" sx={{ minWidth: 140, ml: 2 }}>
                <InputLabel sx={{ color: '#aaa' }}>Rows per page</InputLabel>
                <Select
                  value={rowsPerPage}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setRowsPerPage(v);
                    setPage(1);
                  }}
                  label="Rows per page"
                  sx={{
                    color: '#554f4f',
                    '.MuiOutlinedInput-notchedOutline': {
                      borderColor: '#805f5f',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#888',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#1976d2',
                    },
                  }}
                  MenuProps={{
                    PaperProps: {
                      sx: {
                        backgroundColor: '#2c2c2c',
                        color: '#fff',
                      },
                    },
                  }}
                >
                  {[10, 25, 50, 100].map((val) => (
                    <MenuItem key={val} value={val}>
                      {val}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Pagination
                count={Math.ceil(filteredAdmins.length / rowsPerPage)}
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
      <Box
        onClick={() => {
          setEditData(null);
          setOpenModal(true);
        }}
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
          cursor: "pointer",
          boxShadow: "0 8px 25px rgba(255,94,98,0.4)",
          transition: "0.3s",
          "&:hover": {
            transform: "scale(1.1)",
          },
        }}
      >
        <AddIcon />
      </Box>

      {/* MODAL */}
      <Dialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        maxWidth="md"
        fullWidth
      >
        <AdminUserForm
          editData={editData}
          onClose={() => {
            setOpenModal(false);
            setEditData(null);
            fetchAdmins();
          }}
        />
      </Dialog>
    </Box>
  );
}