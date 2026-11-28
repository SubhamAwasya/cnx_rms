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
  DialogContent,
  TextField,
  Divider,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  Avatar,
  Grid,
} from "@mui/material";

import Groups2Icon from "@mui/icons-material/Groups2";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import { Link } from "react-router-dom";

export default function CustomerList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openEdit, setOpenEdit] = useState(false);
  const [editData, setEditData] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [search, setSearch] = useState("");

  const token = localStorage.getItem("authToken");

  const baseURL =
    import.meta.env.VITE_APP_DEVSERVER === "true"
      ? "http://128.185.150.51:8003/api"
      : "http://localhost:8003/api";

  const fileBaseURL = "http://128.185.150.51:8003";

  /* ================= FETCH ================= */
  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${baseURL}/customers/hello`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setItems(res.data?.data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  /* ================= DELETE ================= */
  const deleteCustomer = async (customerId) => {
    if (!window.confirm(`Delete customer ${customerId}?`)) return;

    await axios.delete(
      `${baseURL}/customers/delete/${customerId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    fetchCustomers();
  };

  /* ================= UPDATE ================= */
  const updateCustomer = async () => {
    const form = new FormData();
    form.append("customerName", editData.customerName);
    form.append("firstName", editData.firstName);
    form.append("lastName", editData.lastName);
    form.append("email", editData.email);
    form.append("mobileNumber", editData.mobileNumber);

    if (logoFile) {
      form.append("logo", logoFile);
    }

    await axios.put(
      `${baseURL}/customers/edit/${editData.customerId}`,
      form,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    setOpenEdit(false);
    setLogoFile(null);
    fetchCustomers();
  };

  const filteredItems = items.filter((c) => {
    const keyword = search.toLowerCase();

    return (
      c.customerName?.toLowerCase().includes(keyword) ||
      c.email?.toLowerCase().includes(keyword) ||
      c.mobileNumber?.toLowerCase().includes(keyword) ||
      c.customerId?.toLowerCase().includes(keyword)
    );
  });

  const paginated = filteredItems.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  return (
    <Box
      sx={{
        minHeight: "85vh",
        background:
          "linear-gradient(135deg,#eef2f3 0%,#dfe9f3 100%)",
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
              "linear-gradient(135deg,#667eea,#764ba2)",
            color: "#fff",
            mb: 4,
          }}
        >
          <Groups2Icon />
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" fontWeight={700}>
            Customer Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage registered customers
          </Typography>
        </Box>
      </Box>

      {/* SUMMARY CARDS */}
      <Grid container spacing={3} mb={4}>
        {[
          { label: "Total Customers", value: items.length },
          { label: "Current Page", value: page },
          { label: "Rows Per Page", value: rowsPerPage },
        ].map((item, i) => (
          <Grid item xs={12} md={4} key={i}>
            <Paper
              sx={{
                p: 3,
                borderRadius: 3,
                background:
                  "linear-gradient(135deg,#667eea,#764ba2)",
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
          onClick={fetchCustomers}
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
              }}
            >
              <Table stickyHeader>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#f4f6fb" }}>
                    {[
                      "S.No",
                      "Logo",
                      "Customer ID",
                      "Customer Name",
                      "Email",
                      "Mobile",
                      "Vendor",
                      "Created At",
                      "Action",
                    ].map((h) => (
                      <TableCell key={h} sx={{ fontWeight: 700 }}>
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {paginated.map((c, i) => (
                    <TableRow
                      key={c._id}
                      sx={{
                        transition: "0.2s",
                        "&:hover": {
                          backgroundColor: "#f3f5ff",
                        },
                      }}
                    >
                      <TableCell>
                        {(page - 1) * rowsPerPage + i + 1}
                      </TableCell>

                      <TableCell>
                        <Avatar
                          src={`${fileBaseURL}/${c.logo}`}
                          variant="rounded"
                          sx={{ width: 34, height: 34 }}
                        />
                      </TableCell>

                      <TableCell>{c.customerId}</TableCell>
                      <TableCell>{c.customerName}</TableCell>
                      <TableCell>{c.email}</TableCell>
                      <TableCell>{c.mobileNumber}</TableCell>
                      <TableCell>{c.vendorName}</TableCell>
                      <TableCell>
                        {c.createdAt
                          ? new Date(c.createdAt).toLocaleString()
                          : "-"}
                      </TableCell>

                      <TableCell>
                        <IconButton
                          sx={{ color: "#1976d2" }}
                          onClick={() => {
                            setEditData(c);
                            setOpenEdit(true);
                          }}
                        >
                          <EditIcon />
                        </IconButton>

                        <IconButton
                          sx={{ color: "#d32f2f" }}
                          onClick={() =>
                            deleteCustomer(c.customerId)
                          }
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
                count={Math.ceil(filteredItems.length / rowsPerPage)}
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

      {/* EDIT DIALOG */}
      <Dialog
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 4, overflow: "hidden" },
        }}
      >
        <Box
          sx={{
            background:
              "linear-gradient(135deg,#667eea,#764ba2)",
            color: "#fff",
            p: 3,
          }}
        >
          <Typography variant="h6">
            Edit Customer
          </Typography>
        </Box>

        <DialogContent sx={{ p: 4 }}>
          <TextField
            fullWidth
            label="Customer Name"
            sx={{ mb: 2 }}
            value={editData?.customerName || ""}
            onChange={(e) =>
              setEditData({
                ...editData,
                customerName: e.target.value,
              })
            }
          />

          <TextField
            fullWidth
            label="First Name"
            sx={{ mb: 2 }}
            value={editData?.firstName || ""}
            onChange={(e) =>
              setEditData({
                ...editData,
                firstName: e.target.value,
              })
            }
          />

          <TextField
            fullWidth
            label="Last Name"
            sx={{ mb: 2 }}
            value={editData?.lastName || ""}
            onChange={(e) =>
              setEditData({
                ...editData,
                lastName: e.target.value,
              })
            }
          />

          <TextField
            fullWidth
            label="Email"
            sx={{ mb: 2 }}
            value={editData?.email || ""}
            onChange={(e) =>
              setEditData({
                ...editData,
                email: e.target.value,
              })
            }
          />

          <TextField
            fullWidth
            label="Mobile"
            sx={{ mb: 3 }}
            value={editData?.mobileNumber || ""}
            onChange={(e) =>
              setEditData({
                ...editData,
                mobileNumber: e.target.value,
              })
            }
          />

          <Divider sx={{ mb: 3 }} />

          <Box sx={{ display: "flex", gap: 2 }}>
            <Button
              variant="outlined"
              onClick={() => setOpenEdit(false)}
            >
              Cancel
            </Button>

            <Button
              onClick={updateCustomer}
              sx={{
                background:
                  "linear-gradient(135deg,#667eea,#764ba2)",
                color: "#fff",
                "&:hover": {
                  background:
                    "linear-gradient(135deg,#5a67d8,#6b46c1)",
                },
              }}
            >
              Save Changes
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      {/* FLOATING ADD BUTTON */}
      <Link to="/customer/register">
        <Box
          sx={{
            position: "fixed",
            bottom: 30,
            right: 40,
            width: 60,
            height: 60,
            borderRadius: "50%",
            background:
              "linear-gradient(135deg,#ff9966,#ff5e62)",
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
    </Box>
  );
}