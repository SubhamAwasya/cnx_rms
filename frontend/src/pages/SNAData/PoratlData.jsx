import React, { useEffect, useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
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
  Pagination,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  TextField
} from "@mui/material";

import UploadFileIcon from "@mui/icons-material/UploadFile";
import DownloadIcon from "@mui/icons-material/Download";
import DeleteIcon from "@mui/icons-material/Delete";
import RouteIcon from '@mui/icons-material/Route';


export default function PortalData() {

  const baseURL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8003/api");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(1);


  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${baseURL}/rms`);
      setItems(res.data?.data || res.data || []);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch RMS data");
    } finally {
      setLoading(false);
    }


  };

  useEffect(() => {
    fetchData();
  }, []);

  // ===== Upload Excel =====
  const handleExcelUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;


    try {

      setUploading(true);

      const formData = new FormData();
      formData.append("file", file);

      await axios.post(`${baseURL}/rms/upload-rms-excel`, formData);

      fetchData();

    } catch (err) {
      console.error(err);
      alert("Upload failed");
    } finally {
      setUploading(false);
    }


  };

  // ===== Template =====
  const downloadTemplate = () => {


    const templateData = [
      { IMEI: "860123456789001", SerialNo: "E123456789", State: "Haryana" },
      { IMEI: "860123456789002", SerialNo: "E123456789", State: "Rajasthan" }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "RMS_Template");
    XLSX.writeFile(workbook, "RMS_Template.xlsx");
  };

  // ===== Delete =====
  const handleDelete = async (imei) => {

    if (!window.confirm(`Delete IMEI ${imei}?`)) return;
    try {
      await axios.delete(`${baseURL}/rms/${imei}`);
      setItems(prev => prev.filter(i => i.imei !== imei));
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  // ===== Search Filter =====
  const filtered = items.filter(item =>
    item.imei?.toLowerCase().includes(search.toLowerCase()) ||
    item.state?.toLowerCase().includes(search.toLowerCase())
  );

  // ===== Pagination =====
  const paginated = filtered.slice(
    (page - 1) * rowsPerPage,
    (page - 1) * rowsPerPage + rowsPerPage
  );




  return (
    <Box
      sx={{
        minHeight: "85vh",
        background: "linear-gradient(135deg,#eef2f3 0%,#dfe9f3 100%)",
        p: { xs: 2, md: 5 },
      }}
    >

      {/* HEADER */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 4 }}>
        <Box
          sx={{
            p: 1.5,
            borderRadius: 3,
            background: "linear-gradient(135deg,#667eea,#764ba2)",
            color: "#fff",
          }}
        >
          <RouteIcon />
        </Box>

        <Box>
          <Typography variant="h5" fontWeight={700}>
            SNA Data
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {items.length} records available
          </Typography>
        </Box>
      </Box>

      {/* ACTION BAR */}
      <Paper
        sx={{
          p: 3,
          mb: 3,
          borderRadius: 3,
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2
        }}
      >

        {/* SEARCH */}
        <TextField
          size="small"
          placeholder="Search IMEI or State..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          sx={{ width: 250 }}
        />

        <Button
          variant="contained"
          startIcon={<DownloadIcon />}
          onClick={downloadTemplate}
        // sx={{ backgroundColor: "#4caf50" }}
        >
          Template
        </Button>

        <Button
          component="label"
          variant="outlined"
          startIcon={<UploadFileIcon />}
          disabled={uploading}
        >
          Upload
          <input
            hidden
            type="file"
            accept=".xlsx,.xls"
            onChange={handleExcelUpload}
          />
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
                maxHeight: "55vh",
                overflow: "auto",

                "&::-webkit-scrollbar": {
                  width: "8px",
                  height: "8px",
                },

                "&::-webkit-scrollbar-track": {
                  background: "#f1f1f1",
                },

                "&::-webkit-scrollbar-thumb": {
                  background: "linear-gradient(180deg,#667eea,#764ba2)",
                  borderRadius: "10px",
                },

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
                      "IMEI",
                      "Serial No",
                      "State",
                      "Nodal Agency",
                      "URL",
                      "Host URL",
                      "Action"
                    ].map((h) => (
                      <TableCell key={h} sx={{ fontWeight: 700 }}>
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>

                  {paginated.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        No data found
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginated.map((row, idx) => (
                      <TableRow key={row._id} sx={{
                        transition: "0.2s",
                        "&:hover": {
                          backgroundColor: "#f3f5ff",
                        },
                      }} >
                        <TableCell>
                          {(page - 1) * rowsPerPage + idx + 1}
                        </TableCell>
                        <TableCell>{row.imei}</TableCell>
                        <TableCell>{row.serialNo}</TableCell>
                        <TableCell>{row.state}</TableCell>
                        <TableCell>{row.nodalAgency}</TableCell>
                        <TableCell>{row.url}</TableCell>
                        <TableCell>{row.hostUrl}</TableCell>
                        <TableCell>
                          <IconButton
                            color="error"
                            onClick={() => handleDelete(row.imei)}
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
                onChange={(e, val) => setPage(val)}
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
    </Box>
  );

}

