import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  TableBody,
  IconButton,
  CircularProgress,
  Grid,
  TextField,
} from "@mui/material";

import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SaveAltIcon from "@mui/icons-material/SaveAlt";
import AddIcon from "@mui/icons-material/Add";
import { CloudUpload } from "@mui/icons-material";
import DeviceHubIcon from "@mui/icons-material/DeviceHub";
import { Link, useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";

export default function TpsList({ onCreateLink = "/tps-new" }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [uploading, setUploading] = useState(false);
  const [previewData, setPreviewData] = useState([]);
  const [previewErrors, setPreviewErrors] = useState([]);
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  const token = localStorage.getItem("authToken");
  const baseURL =
    import.meta.env.VITE_APP_DEVSERVER === "true"
      ? "http://128.185.150.51:8003/api"
      : "http://localhost:8003/api";

  /* ================= FETCH ================= */

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${baseURL}/tps`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = res.data?.data ?? res.data ?? [];
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch TPS list error", err);
      alert("Failed to fetch TPS list");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, []);

  /* ================= DELETE ================= */

  const handleDeleteByImei = async (imei) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete IMEI: ${imei}?`
    );
    if (!confirmDelete) return;

    try {
      await axios.delete(`${baseURL}/tps/imei/${imei}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setItems((prev) => prev.filter((item) => item.imei1 !== imei));
      alert("Deleted successfully");
    } catch (err) {
      console.error("Delete error:", err);
      alert("Delete failed");
    }
  };



  // ===== Search Filter =====
  const filtered = items.filter(item =>
    item.imei1?.toLowerCase().includes(search.toLowerCase()) ||
    item.serialno1?.toLowerCase().includes(search.toLowerCase())
  );


  /* ================= EXPORT ================= */

  const paginated = filtered.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const exportToExcel = () => {
    if (!paginated.length) {
      alert("No data to export");
      return;
    }

    const exportData = paginated.map((it, idx) => ({
      "S.No": page * rowsPerPage + idx + 1,
      IMEI: it.imei1,
      SerialNo: it.serialno1,
      Host: it.host1,
      Port: it.port1,
      ClientID: it.clientID1,
      Username: it.username1,
      Password: it.password1,
      CreatedAt: it.createdAt
        ? new Date(it.createdAt).toLocaleString()
        : "-",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "TPS");
    XLSX.writeFile(workbook, `TPS_Page_${page + 1}.xlsx`);
  };

  /* ================= BULK UPLOAD ================= */

  const handleBulkUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = (evt) => {
      const data = new Uint8Array(evt.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet);

      const valid = [];
      const errors = [];

      jsonData.forEach((row, index) => {
        if (
          !row.IMEI ||
          !row.SerialNo ||
          !row.Host ||
          !row.Port ||
          !row.ClientID
        ) {
          errors.push(`Row ${index + 2}: Missing required fields`);
        } else {
          valid.push({
            imei1: row.IMEI,
            serialno1: row.SerialNo,
            host1: row.Host,
            port1: row.Port,
            clientID1: row.ClientID,
            username1: row.Username || "",
            password1: row.Password || "",
          });
        }
      });

      setPreviewData(valid);
      setPreviewErrors(errors);
    };

    reader.readAsArrayBuffer(file);
  };

  const handleConfirmImport = async () => {
    if (!previewData.length) {
      alert("No valid data to import");
      return;
    }

    try {
      setUploading(true);

      const res = await axios.post(
        `${baseURL}/tps/bulk-import`,
        previewData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      alert(`Imported: ${res.data.successCount}`);
      setPreviewData([]);
      fetch();
    } catch (err) {
      console.error(err);
      alert("Import failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadTemplate = () => {
    window.open(`${baseURL}/tps/template`, "_blank");
  };

  /* ================= UI ================= */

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
              background: "linear-gradient(135deg,#667eea,#764ba2)",
              color: "#fff",
            }}
          >
            <DeviceHubIcon />
          </Box>

          <Box>
            <Typography variant="h5" fontWeight={700}>
              TPS Data
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {items.length} records available
            </Typography>
          </Box>
        </Box>

        <Button
          variant="contained"
          startIcon={<SaveAltIcon />}
          onClick={exportToExcel}
          sx={{
            background: "linear-gradient(135deg,#667eea,#764ba2)",
          }}
        >
          Export
        </Button>
      </Box>
  


      {/* ACTION BAR */}
      <Paper
        sx={{
          p: 3,
          mb: 2,
          borderRadius: 3,
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
        }}
      >
        <TextField
          size="small"
          placeholder="Search IMEI or State..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          sx={{ mr: 2, input: { color: '#000000' }, label: { color: '#888888' }, '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#888' } } }}
        />
        <Button
          variant="contained"
          component="label"
          startIcon={<CloudUpload />}
          sx={{ background: "linear-gradient(135deg,#667eea,#764ba2)", mr: 2 }}
          disabled={uploading}
        >
          {uploading ? "Uploading..." : "Upload Excel"}
          <input
            type="file"
            hidden
            accept=".xlsx,.xls"
            onChange={handleBulkUpload}
          />
        </Button>

        <Button
          variant="outlined"
          sx={{ mr: 2 }}
          onClick={handleDownloadTemplate}
        >
          Download Template
        </Button>
      </Paper>

      {/* TABLE */}
      <Paper
        sx={{
          borderRadius: 4,
          boxShadow: "0 15px 40px rgba(0,0,0,0.08)",
        }}
      >
        {loading ? (
          <Box sx={{ textAlign: "center", py: 6 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {/* SCROLL CONTAINER */}
            <Box
              sx={{
                maxHeight: "58vh",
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
              {/* <Table stickyHeader> */}
              <Table
                stickyHeader
                sx={{
                  borderCollapse: "collapse",

                  "& th, & td": {
                    borderRight: "1px solid #cbd5e1",
                    borderBottom: "1px solid #e5e7eb",
                  },

                  "& th:last-child, & td:last-child": {
                    borderRight: "none",
                  },

                  "& tbody tr:last-child td": {
                    borderBottom: "none",
                  },
                }}
              >
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#f4f6fb" }}>
                    {[
                      "S.No",
                      "IMEI",
                      "Serial No",
                      "Host",
                      "Port",
                      "Client ID",
                      "Username",
                      "Password",
                      "Created At",
                      "Server Index",
                      "Actions",
                    ].map((h) => (
                      <TableCell key={h} sx={{ fontWeight: 900 }}>
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {paginated.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} align="center">
                        No data found
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginated.map((it, idx) => (
                      <TableRow key={it._id}>
                        <TableCell>
                          {page * rowsPerPage + idx + 1}.
                        </TableCell>
                        <TableCell>{it.imei1}</TableCell>
                        <TableCell>{it.serialno1}</TableCell>
                        <TableCell>{it.host1}</TableCell>
                        <TableCell>{it.port1}</TableCell>
                        <TableCell>{it.clientID1}</TableCell>
                        <TableCell>{it.username1}</TableCell>
                        <TableCell>{it.password1}</TableCell>
                        <TableCell                        >
                          {it.createdAt
                            ? new Date(it.createdAt).toLocaleString()
                            : "-"}
                        </TableCell>
                        <TableCell
                          sx={{
                            minWidth: 81,
                          }}
                        >
                          {it.ServerIndex === 1
                            ? "CNX Server"
                            : it.ServerIndex === 2
                              ? "SNA Server"
                              : it.ServerIndex === 3
                                ? "Both Server"
                                : "-"}
                        </TableCell>

                        <TableCell sx={{ display: "flex", gap: -1, marginRight: 0.5 }}>
                          <IconButton
                            onClick={() =>
                              navigate(`/tps-edit/${it._id}`)
                            }
                          >
                            <EditIcon />
                          </IconButton>

                          <IconButton
                            onClick={() =>
                              handleDeleteByImei(it.imei1)
                            }
                            sx={{ color: "#d32f2f" }}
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
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel>Rows per page</InputLabel>
                <Select
                  value={rowsPerPage}
                  label="Rows per page"
                  onChange={(e) => {
                    setRowsPerPage(Number(e.target.value));
                    setPage(0);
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
                page={page + 1}
                onChange={(e, v) => setPage(v - 1)}
                shape="rounded"
                color="primary"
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


      {/* FLOATING ADD BUTTON */}
      <Link to={onCreateLink}>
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


