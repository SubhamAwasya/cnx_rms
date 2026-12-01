import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import dayjs from 'dayjs';
import {
  Box, Typography, TextField, Button, Dialog,
  IconButton, Table, TableBody, TableCell,
  TableRow, Paper, Chip, Pagination, InputLabel, Select,
  FormControl, MenuItem, TableHead, CircularProgress, DialogContent
} from '@mui/material';
import * as XLSX from 'xlsx';
import { useSnackbar } from 'notistack';
import webSocketService from '../_services/websocket.service';
import SaveAltIcon from '@mui/icons-material/SaveAlt';
import DownloadIcon from '@mui/icons-material/Download';
import CloseIcon from '@mui/icons-material/Close';
import SyncProblemIcon from '@mui/icons-material/SyncProblem';

const FaultyDevicesPage = () => {
  const token = localStorage.getItem('authToken');

  const baseURL = import.meta.env.VITE_APP_DEVSERVER === 'true'
    ? 'http://128.185.150.51:8003/api'
    : 'http://localhost:8003/api';
  const { enqueueSnackbar } = useSnackbar();
  const [faultyData, setFaultyData] = useState([]);
  const [imei, setImei] = useState('');
  const [limit, setLimit] = useState(100000);
  const [data, setData] = useState([]);
  const [dataFilter, setDataFilter] = useState([]);
  const [loading, setLoading] = useState(false); // Main table loader state

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [deviceFaults, setDeviceFaults] = useState([]);
  const [deviceLoading, setDeviceLoading] = useState(false);
  const [dialogSearch, setDialogSearch] = useState('');

  // Dialog pagination
  const [dialogPage, setDialogPage] = useState(1);
  const [dialogRowsPerPage, setDialogRowsPerPage] = useState(10);
  const [dialogTotalItems, setDialogTotalItems] = useState(0);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [useDateFilter, setUseDateFilter] = useState(false);

  // Pagination state
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    const handleFaultyDeviceData = (incoming) => {
      if (incoming && incoming.faults) {
        setFaultyData(prev => {
          const merged = [...prev, ...incoming.faults];
          const latest = reduceToLatestPerDevice(merged);
          setData(latest);
          setDataFilter(latest);
          return merged;
        });
      }
    };

    webSocketService.connect();
    webSocketService.subscribe('pump-fault-data', handleFaultyDeviceData);

    const connectionChecker = setInterval(() => {
      if (!webSocketService.getConnectionState()) webSocketService.connect();
    }, 5000);

    return () => {
      clearInterval(connectionChecker);
      webSocketService.unsubscribe('pump-fault-data', handleFaultyDeviceData);
    };
  }, []);

  const reduceToLatestPerDevice = (rows) => {
    const map = new Map();
    for (const r of rows) {
      const key = (r.imei && String(r.imei).trim()) || (r.serialNo && String(r.serialNo).trim()) || null;
      if (!key) continue;
      const t = parseTimestamp(r.timestamp);
      if (!map.has(key)) map.set(key, { row: r, ts: t });
      else if (t > map.get(key).ts) map.set(key, { row: r, ts: t });
    }
    return Array.from(map.values()).map(v => v.row)
      .sort((a, b) => parseTimestamp(b.timestamp) - parseTimestamp(a.timestamp));
  };

  const parseTimestamp = (ts) => {
    if (ts == null) return 0;
    if (typeof ts === 'number') return ts;
    const asNumber = Number(ts);
    if (!Number.isNaN(asNumber)) {
      if (String(ts).length <= 10) return asNumber * 1000;
      return asNumber;
    }
    const parsed = Date.parse(ts);
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  const handleSearch = async () => {
    setLoading(true); // Start loader
    try {
      const params = { imei, page: 1, limit: limit || 100000 };
      if (useDateFilter) { params.startDate = startDate; params.endDate = endDate; }

      const response = await axios.get(`${baseURL}/faulty-devices-data`, {
        params,
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });

      const fetched = response?.data?.data || response?.data || [];
      const latestPerDevice = reduceToLatestPerDevice(fetched);
      setData(latestPerDevice);
      setDataFilter(latestPerDevice);
      setPage(1);
    } catch (error) {
      console.error('Search error:', error);
      enqueueSnackbar('Error searching faulty devices', { variant: 'error' });
    } finally {
      setLoading(false); // Stop loader
    }
  };

  useEffect(() => { handleSearch(); }, [limit]);

  const filterDevices = async (searchTerm) => {
    if (!searchTerm) return data;
    const term = String(searchTerm).trim().toLowerCase();
    return data.filter(device =>
      (device.imei && String(device.imei).toLowerCase().includes(term)) ||
      (device.serialNo && String(device.serialNo).toLowerCase().includes(term))
    );
  };

  const handleIMEIChange = async (e) => {
    const v = e.target.value;
    setImei(v);
    if (v) {
      const dataNew = await filterDevices(v);
      setDataFilter(dataNew);
      setPage(1);
    } else {
      setDataFilter(data);
      setPage(1);
    }
  };

  const getFaultDescription = (code) => {
    const num = Number(code);
    if (!num) return "No Fault";
    const faultDescriptions = {
      1: "DC_BUS_OV_FAULT",
      2: "PV_UV_FAULT",
      4: "PV_OV_FAULT",
      8: "PV_OC_FAULT",
      16: "GRID_OVER_VOLTAGE_FAULT",
      32: "GRID_OVER_CURRENT_FAULT",
      64: "GRID_UV_FAULT",
      128: "GRID_OVER_FREQ_FAULT",
      256: "GRID_UNDER_FREQ_FAULT",
      512: "GRID_ERROR",
      1024: "EARTH_LKG_FAULT",
      2048: "OVER_TEMP_FAULT",
      4096: "PVGFD_DETECTION_FAULT",
      8192: "ISLANDING_DETECTION_FAULT",
      16384: "ISLANDING_FREQ_FAULT",
      32768: "ISLANDING_ENVELOPE_FAULT",
      65536: "ISLANDING_NORMAL_FAULT",
      131072: "GRID_PHASE_ERROR_FAULT",
      262144: "GRID_RELAY_FLT_FAULT",
      524288: "PLL_LOCK_FAILURE_FAULT",
      1048576: "OUTPUT_HIGH_INRUSH_FLT",
      2097152: "OUTPUT_SC_FLT",
    };
    const active = Object.keys(faultDescriptions)
      .map(Number)
      .filter((bit) => (num & bit) === bit)
      .map((bit) => faultDescriptions[bit]);
    return active.length ? active.join(", ") : "Unknown Fault Code";
  };

  const handleExport = () => {
    const exportData = dataFilter.map((item, idx) => ({
      'S.NO': (idx + 1).toString(),
      'IMEI': item.imei || 'N/A',
      'SERIAL NO': item.serialNo || 'N/A',
      'FAULT CODE': item.FAULTCODE || 'N/A',
      'FAULT MESSAGE': getFaultDescription(item.FAULTCODE) || 'Unknown',
      'DATE TIME': item.timestamp || 'N/A'
    }));
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Faulty Devices');
    const fileName = `faulty_devices_latest_per_device_${dayjs().format('YYYY-MM-DD_HH-mm-ss')}.xlsx`;
    XLSX.writeFile(workbook, fileName);
    enqueueSnackbar('Data exported successfully', { variant: 'success' });
  };

  const handleViewDevice = async (row, pageNo = 1, rows = dialogRowsPerPage) => {
    const keyImei = row.imei || null;
    const keySerial = row.serialNo || null;

    setSelectedDevice(row);
    setDeviceLoading(true);
    setDialogOpen(true);

    try {
      const params = { page: pageNo, limit: rows };

      if (keyImei) params.imei = keyImei;
      else if (keySerial) params.serialNo = keySerial;

      const response = await axios.get(`${baseURL}/faulty-devices-data`, {
        params,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      setDeviceFaults(response.data.data || []);
      setDialogTotalItems(response.data.totalItems || 0);
      setDialogPage(pageNo);

    } catch (err) {
      enqueueSnackbar("Error fetching device faults", { variant: "error" });
    } finally {
      setDeviceLoading(false);
    }
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedDevice(null);
    setDeviceFaults([]);
    setDeviceLoading(false);
    setDialogPage(1);
  };

  const dialogFilteredFaults = useMemo(() => {
    if (!dialogSearch) return deviceFaults;
    const q = dialogSearch.toLowerCase();
    return deviceFaults.filter(f =>
      String(f.FAULTCODE || '').toLowerCase().includes(q) ||
      String(getFaultDescription(f.FAULTCODE) || '').toLowerCase().includes(q) ||
      String(f.timestamp || '').toLowerCase().includes(q)
    );
  }, [deviceFaults, dialogSearch]);

  const exportDeviceHistory = () => {
    if (!selectedDevice) return;
    const exportData = dialogFilteredFaults.map((f, i) => ({
      'S.NO': (i + 1),
      'FAULT CODE': f.FAULTCODE,
      'FAULT MESSAGE': getFaultDescription(f.FAULTCODE),
      'DATE TIME': dayjs(f.timestamp).format('YYYY-MM-DD HH:mm:ss')
    }));
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `history_${selectedDevice.imei || selectedDevice.serialNo}`);
    const fileName = `Fault_history_${selectedDevice.imei || selectedDevice.serialNo}_${dayjs().format('YYYY-MM-DD_HH-mm-ss')}.xlsx`;
    XLSX.writeFile(wb, fileName);
    enqueueSnackbar('Device history exported', { variant: 'success' });
  };

  // Pagination calculations
  const totalItems = dataFilter ? dataFilter.length : 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const startIdx = (page - 1) * rowsPerPage;
  const endIdx = Math.min(startIdx + rowsPerPage, totalItems);
  const paginated = dataFilter.slice(startIdx, endIdx);

  const handlePageChange = (event, value) => {
    setPage(value);
    const el = document.querySelector('[data-paginated-table]');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <Box
      sx={{
        minHeight: "84.7vh",
        background: "linear-gradient(135deg,#eef2f3 0%,#dfe9f3 100%)",
        p: { xs: 0, md: 5 },
      }}
    >
      {/* HEADER */}
      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          backdropFilter: "blur(10px)",
          background: "rgba(255,255,255,0.85)",
          borderRadius: 3,
          p: 3,
          mb: 1,
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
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
            <SyncProblemIcon />
          </Box>

          <Typography variant="h5" fontWeight={700}>
            Faulty Devices
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<SaveAltIcon />}
          onClick={handleExport}
          sx={{
            background: "linear-gradient(135deg,#667eea,#764ba2)",
          }}
        >
          Export
        </Button>
      </Box>

      {/* FILTER CARD */}
      <Paper
        sx={{
          borderRadius: 4,
          p: 3,
          mb: 1,
          boxShadow: "0 20px 50px rgba(0,0,0,0.08)",
        }}
      >
        <Box
          sx={{
            display: "flex",
            gap: 2,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <TextField
            label="Search IMEI / Serial"
            size="small"
            value={imei}
            onChange={(e) => handleIMEIChange(e)}
          />

          <TextField
            label="Start Date"
            type="date"
            size="small"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            label="End Date"
            type="date"
            size="small"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />

          <Button variant="outlined" onClick={handleSearch} disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </Button>
        </Box>
      </Paper>

      {/* TABLE CARD */}
      <Paper
        sx={{
          borderRadius: 4,
          overflow: "hidden",
          boxShadow: "0 20px 50px rgba(0,0,0,0.08)",
          display: "flex",
          flexDirection: "column",
          height: "70vh",
        }}
      >
        <Box 
          sx={{
            maxHeight: "65vh",
            overflow: "auto",
            "&::-webkit-scrollbar": { width: "8px", height: "8px" },
            "&::-webkit-scrollbar-track": { background: "#f1f1f1" },
            "&::-webkit-scrollbar-thumb": {
              background: "linear-gradient(180deg,#667eea,#764ba2)",
              borderRadius: "10px",
            },
            "&::-webkit-scrollbar-thumb:hover": { background: "#5a67d8" },
          }}
        >
          <Table stickyHeader>
            <TableHead>
              <TableRow sx={{ backgroundColor: "#f8fafc" }}>
                {[
                  "S.No",
                  "IMEI",
                  "Serial No",
                  "Fault Code",
                  "Fault Message",
                  "Date Time",
                  "Action",
                ].map((h) => (
                  <TableCell
                    key={h}
                    sx={{
                      fontWeight: 700,
                      textTransform: "uppercase",
                      fontSize: "0.75rem",
                      backgroundColor: "#f8fafc",
                    }}
                  >
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={40} sx={{ color: "#667eea", mb: 1 }} />
                    <Typography variant="body2" color="textSecondary">
                      Loading data, please wait...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : paginated.length ? (
                paginated.map((row, idx) => (
                  <TableRow key={startIdx + idx} hover>
                    <TableCell>{startIdx + idx + 1}</TableCell>
                    <TableCell>
                      <Chip
                        label={row.imei || "N/A"}
                        sx={{
                          fontWeight: 600,
                          backgroundColor: "#e2e8fdd5",
                          color: "#5448fd",
                        }}
                      />
                    </TableCell>
                    <TableCell>{row.serialNo || "N/A"}</TableCell>
                    <TableCell sx={{ color: "#dc2626", fontWeight: 600 }}>
                      {row?.FAULTCODE}
                    </TableCell>
                    <TableCell>
                      {getFaultDescription(row?.FAULTCODE)}
                    </TableCell>
                    <TableCell sx={{ color: "#64748b" }}>
                      {new Date(parseTimestamp(row.timestamp)).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => handleViewDevice(row)}
                      >
                        View More
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    No data found
                  </TableCell>
                </TableRow>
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
            borderTop: "1px solid #eee",
            background: "#fafbfc",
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
            count={totalPages}
            page={page}
            onChange={handlePageChange}
            showFirstButton
            showLastButton
            shape="rounded"
            sx={{
              "& .MuiPaginationItem-root": {
                borderRadius: 0,
                fontWeight: 600,
                color: "#006aff",
                backgroundColor: "transparent !important",
                border: "none",
              },
              "& .Mui-selected": {
                borderBottom: "3px solid #6366f1",
                backgroundColor: "transparent !important",
              },
            }}
          />
        </Box>
      </Paper>

      {/* DIALOG */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="lg"
        PaperProps={{
          sx: {
            borderRadius: 4,
            overflow: "hidden",
            background: "#f8fafc",
          },
        }}
      >
        <Box
          sx={{
            px: 4,
            py: 3,
            background: "linear-gradient(135deg,#667eea,#764ba2)",
            color: "#fff",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box>
            <Typography variant="h6" fontWeight={700}>
              Fault History
            </Typography>
            {selectedDevice && (
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {selectedDevice.imei || selectedDevice.serialNo}
              </Typography>
            )}
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <IconButton onClick={exportDeviceHistory} sx={{ color: "#fff" }}>
              <DownloadIcon />
            </IconButton>

            <IconButton onClick={handleCloseDialog} sx={{ color: "#fff" }}>
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>

        {selectedDevice && (
          <Box
            sx={{
              px: 4,
              py: 2,
              backgroundColor: "#ffffff",
              borderBottom: "1px solid #e2e8f0",
              display: "flex",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <Chip
              label={
                selectedDevice.imei
                  ? `IMEI: ${selectedDevice.imei}`
                  : `SN: ${selectedDevice.serialNo}`
              }
              sx={{ backgroundColor: "#eef2ff", color: "#4338ca", fontWeight: 600 }}
            />
            <Chip
              label={`Code: ${selectedDevice.FAULTCODE ?? "--"}`}
              sx={{ backgroundColor: "#fee2e2", color: "#dc2626", fontWeight: 600 }}
            />
            <Chip
              label={`Last: ${selectedDevice.timestamp
                ? new Date(parseTimestamp(selectedDevice.timestamp)).toLocaleString()
                : "N/A"}`}
              sx={{ backgroundColor: "#f1f5f9", color: "#334155", fontWeight: 600 }}
            />
            <Chip
              label={`Total Faults: ${dialogTotalItems}`}
              sx={{ backgroundColor: "#f1f5f9", color: "#334155", fontWeight: 600 }}
            />
          </Box>
        )}

        <DialogContent sx={{ p: 0 }}>
          <Box
            sx={{
              maxHeight: "65vh",
              overflow: "auto",
              "&::-webkit-scrollbar": { width: "8px", height: "8px" },
              "&::-webkit-scrollbar-track": { background: "#f1f1f1" },
              "&::-webkit-scrollbar-thumb": {
                background: "linear-gradient(180deg,#667eea,#764ba2)",
                borderRadius: "10px",
              },
              "&::-webkit-scrollbar-thumb:hover": { background: "#5a67d8" },
            }}
          >
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  {["S.No", "Fault Code", "Description", "Date & Time"].map((h) => (
                    <TableCell
                      key={h}
                      sx={{
                        fontWeight: 700,
                        textTransform: "uppercase",
                        fontSize: "0.75rem",
                        backgroundColor: "#f1f5f9",
                      }}
                    >
                      {h}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {deviceLoading ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                      <CircularProgress size={30} sx={{ color: "#667eea", mb: 1 }} />
                      <Typography variant="body2" color="textSecondary">
                        Loading faults...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : dialogFilteredFaults?.length ? (
                  dialogFilteredFaults.map((f, i) => (
                    <TableRow key={i} hover sx={{ "&:hover": { backgroundColor: "#f8fafc" } }}>
                      <TableCell>{i + 1}</TableCell>
                      <TableCell sx={{ color: "#dc2626", fontWeight: 600 }}>
                        {f?.FAULTCODE}
                      </TableCell>
                      <TableCell>{getFaultDescription(f?.FAULTCODE)}</TableCell>
                      <TableCell sx={{ color: "#64748b" }}>
                        {new Date(parseTimestamp(f.timestamp)).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      No faults found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Box>
        </DialogContent>

        {dialogTotalItems > dialogRowsPerPage && (
          <Box
            sx={{
              px: 4,
              py: 2,
              borderTop: "1px solid #e5e7eb",
              backgroundColor: "#ffffff",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Rows</InputLabel>
              <Select
                value={dialogRowsPerPage}
                label="Rows"
                onChange={(e) => {
                  const value = Number(e.target.value);
                  setDialogRowsPerPage(value);
                  handleViewDevice(selectedDevice, 1, value);
                }}
              >
                {[10, 25, 50, 100].map((n) => (
                  <MenuItem key={n} value={n}>
                    {n}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Pagination
              count={Math.ceil(dialogTotalItems / dialogRowsPerPage)}
              page={dialogPage}
              onChange={(e, value) =>
                handleViewDevice(selectedDevice, value, dialogRowsPerPage)
              }
              showFirstButton
              showLastButton
              shape="rounded"
              sx={{
                "& .MuiPaginationItem-root": {
                  borderRadius: 0,
                  fontWeight: 600,
                  color: "#006aff",
                  minWidth: 36,
                  backgroundColor: "transparent !important",
                  border: "none",
                },
                "& .Mui-selected": {
                  backgroundColor: "transparent !important",
                  color: "#111827",
                  borderBottom: "3px solid #6366f1",
                },
              }}
            />
          </Box>
        )}
      </Dialog>
    </Box>
  );
};

export default FaultyDevicesPage;



