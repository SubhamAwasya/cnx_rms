import React, { useEffect, useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  TextField,
  InputAdornment,
  CircularProgress,
  Tooltip,
  Pagination,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Button,
} from '@mui/material';
import MonitorIcon from '@mui/icons-material/Monitor';
import { SaveAlt } from '@mui/icons-material';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import ManageHistoryIcon from '@mui/icons-material/ManageHistory';
import MultilineChartIcon from '@mui/icons-material/MultilineChart';
import VisibilityIcon from '@mui/icons-material/Visibility';
import HistoryIcon from '@mui/icons-material/History';
import SearchIcon from '@mui/icons-material/Search';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import webSocketService from '../_services/websocket.service';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare } from '@fortawesome/free-solid-svg-icons';
import { useLocation } from 'react-router-dom';
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import './monitor.css';

const TIME_THRESHOLD_HOURS = 0.5;
const PUMP_HISTORY_REFRESH_MS = 60 * 1000;



const StatusDot = ({ color = 'grey', size = 12 }) => (
  <span
    style={{
      display: 'inline-block',
      width: size,
      height: size,
      borderRadius: size,
      backgroundColor: color,
      boxShadow: `0 0 6px ${color}55`,
      border: '1px solid rgba(255,255,255,0.06)'
    }}
  />
);

function parseTimestampToDate(ts) {
  if (!ts) return null;
  const s = String(ts).trim();
  if (/^[0-9]+$/.test(s)) {
    const n = Number(s);
    return s.length <= 10 ? new Date(n * 1000) : new Date(n);
  }
  const d = new Date(ts);
  return isNaN(d.getTime()) ? null : d;
}

function normalizeDevice(device) {
  return {
    raw: device,
    imei: String(device.imei ?? device.IMEI ?? device._id ?? '').trim(),
    deviceId: device.deviceId ?? device.deviceID ?? device.device_id ?? device.SERIALNO ?? device.asn11 ?? '-',
    serialNo: device.serialNo ?? device.SERIALNO ?? device.asn11 ?? '-',
    motorStatus: (device.motorStatus ?? device.motor ?? device.status ?? device.lastData?.PRUNST1 ?? device.lastData?.prunst1 ?? '').toString(),
    lastUpdate: device.lastData?.TIMESTAMP ?? device.lastHeartbeat ?? device.updatedAt ?? device.createdAt ?? null,
    faultRaw: device.ft5 ?? device.FT5 ?? device.fault ?? device.faultCode ?? device.FAULT ?? device.CFLTBIT ?? null,
  };
}


function computeColors(row, pumpHistoryMap) {
  let rmsColor = 'red';
  const lastDate = parseTimestampToDate(row.lastUpdate);

  if (lastDate) {
    const hours = (Date.now() - lastDate.getTime()) / (1000 * 60 * 60);
    rmsColor = hours <= TIME_THRESHOLD_HOURS ? 'green' : 'red';
  } else {
    rmsColor = 'red';
  }


  let motorColor = 'red';
  const motorRaw = String(row.motorStatus ?? '').toLowerCase();

  if (motorRaw.includes('on') || motorRaw === '1' || motorRaw === 'true') {
    motorColor = 'green';
  } else {
    motorColor = 'red';
  }


  if (rmsColor === 'red') {
    motorColor = 'red';
  }


  let faultColor = 'green';
  const imei = row.imei;

  if (pumpHistoryMap && imei) {
    const histEntry = pumpHistoryMap[imei];
    if (histEntry) {
      const liveFault = Number(histEntry.fault || 0);
      faultColor = liveFault !== 0 ? 'red' : 'green';
    } else {
      const fallback = row.faultRaw ?? row.raw?.lastData?.FT5 ?? row.raw?.lastData?.CFLTBIT ?? row.raw?.lastData?.FAULTCODE;
      faultColor = Number(fallback || 0) !== 0 ? 'red' : 'green';
    }
  } else {
    const fallback = row.faultRaw ?? row.raw?.lastData?.FT5 ?? row.raw?.lastData?.CFLTBIT ?? row.raw?.lastData?.FAULTCODE;
    faultColor = Number(fallback || 0) !== 0 ? 'red' : 'green';
  }


  if (rmsColor === 'red') {
    faultColor = 'green';
  }

  return { motor: motorColor, rms: rmsColor, fault: faultColor };
}


const Monitor = () => {
  const token = localStorage.getItem('authToken');
  const baseURL = import.meta.env.VITE_APP_DEVSERVER === 'true'
    ? 'http://128.185.150.51:8003/api'
    : 'http://localhost:8003/api';

  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [pumpHistoryMap, setPumpHistoryMap] = useState({});
  const navigate = useNavigate();

  // Pagination state (client-side)
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [statusFilter, setStatusFilter] = useState('');
  const [motorFilter, setMotorFilter] = useState('');
  const [faultFilter, setFaultFilter] = useState('');
  const [rmsFilter, setRmsFilter] = useState('');
  const location = useLocation();
  const role = localStorage.getItem("role");



  useEffect(() => {
    try {
      const qp = new URLSearchParams(location.search);
      const s = qp.get('status');
      if (s) {
        const normalized = String(s).toLowerCase();
        setStatusFilter(normalized);
      }
      const f = qp.get('fault');
      if (f) {
        const normalizedFault = String(f).toLowerCase();
        setFaultFilter(normalizedFault);
      }
      setPage(1);
    } catch (e) { }
  }, [location.search]);




  useEffect(() => {
    let mounted = true;
    const fetchDevices = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${baseURL}/devices`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!mounted) return;
        const arr = Array.isArray(res.data) ? res.data : (res.data?.data ?? []);
        setDevices(arr);
      } catch (err) {
        console.error('Devices fetch error:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchDevices();
    return () => { mounted = false; };
  }, [baseURL, token]);

  useEffect(() => {
    let mounted = true;
    let intervalId = null;

    const fetchPumpHistory = async () => {
      try {
        const res = await axios.get(`${baseURL}/pump-history-data`, {
          params: { limit: 500 },
          headers: { Authorization: `Bearer ${token}` }
        });
        const arr = Array.isArray(res.data) ? res.data : (Array.isArray(res.data?.data) ? res.data.data : []);
        const map = {};
        arr.forEach(item => {
          const payload = item.payload ?? item;
          const imei = String(payload?.IMEI ?? payload?.imei ?? item?.imei ?? item?.IMEI ?? '').trim();
          if (!imei) return;
          const faultCandidates = [
            payload?.FT5,
            payload?.ft5,
            item?.ft5,
            item?.FT5,
            payload?.CFLTBIT,
            payload?.FAULTCODE,
            payload?.fault,
            item?.CFLTBIT,
            item?.FAULTCODE,
            item?.fault,
            payload?.cfltbit
          ];
          let fault = 0;
          for (const f of faultCandidates) {
            if (f !== undefined && f !== null && f !== '') {
              const n = Number(f);
              if (!Number.isNaN(n)) { fault = n; break; }
            }
          }
          const tsCandidates = [
            payload?.TIMESTAMP,
            payload?.timestamp,
            item?.TIMESTAMP,
            item?.timestamp,
            item?.createdAt,
            item?.updatedAt
          ];
          let bestDate = null;
          for (const t of tsCandidates) {
            const d = parseTimestampToDate(t);
            if (d) {
              if (!bestDate || d.getTime() > bestDate.getTime()) bestDate = d;
            }
          }
          if (!map[imei]) {
            map[imei] = { fault, timestamp: bestDate, raw: item };
          } else {
            const existing = map[imei];
            if ((!existing.timestamp && bestDate) || (existing.timestamp && bestDate && bestDate.getTime() > existing.timestamp.getTime())) {
              map[imei] = { fault, timestamp: bestDate, raw: item };
            }
          }
        });

        if (mounted) {
          setPumpHistoryMap(map);
        }
      } catch (err) {
        console.error('Error fetching pump history for faults:', err);
      }
    };

    fetchPumpHistory();
    intervalId = setInterval(fetchPumpHistory, PUMP_HISTORY_REFRESH_MS);

    return () => {
      mounted = false;
      if (intervalId) clearInterval(intervalId);
    };
  }, [baseURL, token]);

  useEffect(() => {
    const noopHandler = () => { };
    try {
      webSocketService.connect();
      webSocketService.subscribe('pump-data', noopHandler);
      webSocketService.subscribe('pump-history-data', noopHandler);
    } catch (e) {
      // ignore
    }
    return () => {
      try {
        webSocketService.unsubscribe('pump-data', noopHandler);
        webSocketService.unsubscribe('pump-history-data', noopHandler);
      } catch (e) { }
    };
  }, []);

  const rows = useMemo(() => devices.map(normalizeDevice), [devices]);
  const isWithinMonths = (d, months) => {
    if (!d) return false;
    const now = new Date();
    const past = new Date(now.getFullYear(), now.getMonth() - months, now.getDate(), now.getHours(), now.getMinutes(), now.getSeconds());
    return d.getTime() >= past.getTime();
  };


  const filtered = useMemo(() => {
    let list = rows;

    // Search Filter
    if (searchTerm) {
      const s = searchTerm.toLowerCase();
      list = list.filter(r =>
        (r.imei && r.imei.toLowerCase().includes(s)) ||
        (String(r.deviceId || '').toLowerCase().includes(s)) ||
        (String(r.serialNo || '').toLowerCase().includes(s))
      );
    }

    // Apply Motor Filter
    if (motorFilter) {
      list = list.filter(r => {
        const m = String(r.motorStatus || '').toLowerCase();
        return motorFilter === "on" ? (m.includes("on") || m === "1" || m === "true") : (m.includes("off") || m === "0" || m === "false");
      });
    }

    // Apply Fault Filter
    if (faultFilter) {
      list = list.filter(r => {
        const imei = r.imei;
        const liveFault = pumpHistoryMap?.[imei]?.fault ?? r.faultRaw ?? 0;
        return faultFilter === "fault" ? Number(liveFault) !== 0 : Number(liveFault) === 0;
      });
    }

    // Apply RMS Filter
    if (rmsFilter) {
      list = list.filter(r => {
        const lastDate = parseTimestampToDate(r.lastUpdate);
        if (!lastDate) return rmsFilter === "off";

        const hours = (Date.now() - lastDate.getTime()) / 3600000;
        return rmsFilter === "fault" ? hours <= 1 : hours > 1;
      });
    }


    if (statusFilter) {
      list = list.filter(r => {
        const lastDate = parseTimestampToDate(r.lastUpdate);
        if (!lastDate) {
          return statusFilter === 'offline';
        }
        const now = Date.now();
        const diffMs = now - lastDate.getTime();
        switch (statusFilter) {
          case 'online':
            return diffMs <= 1 * 60 * 60 * 1000;
          case 'offline':
            return diffMs > 1 * 60 * 60 * 1000;
          case '30min':
            return diffMs <= 30 * 60 * 1000;
          case '24hr':
            return diffMs <= 24 * 60 * 60 * 1000;
          case 'week':
            return diffMs <= 7 * 24 * 60 * 60 * 1000;
          case 'month':
            const d = lastDate;
            const nowD = new Date();
            return d.getMonth() === nowD.getMonth() && d.getFullYear() === nowD.getFullYear();
          case '6month':
            return isWithinMonths(lastDate, 6);
          default:
            return true;
        }
      });
    }

    return list.slice().sort((a, b) => {
      const da = parseTimestampToDate(a.lastUpdate);
      const db = parseTimestampToDate(b.lastUpdate);
      if (!da && !db) return 0;
      if (!da) return 1;
      if (!db) return -1;
      return db.getTime() - da.getTime();
    });

  }, [rows, searchTerm, motorFilter, faultFilter, rmsFilter, statusFilter, pumpHistoryMap]);


  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
    if (page > totalPages) setPage(1);
  }, [filtered, page, rowsPerPage]);

  const formatDateSafe = (d) => {
    try {
      const dt = parseTimestampToDate(d);
      if (!dt) return 'N/A';
      return format(dt, 'dd/MM/yyyy HH:mm:ss');
    } catch {
      return 'N/A';
    }
  };


  const StatusDotLocal = ({ color, status, }) => {
    const clsVal = String(color ?? status ?? 'grey').toLowerCase().trim();
    const allowed = ['green', 'red', 'yellow', 'grey', 'orange', 'blue'];
    const final = allowed.includes(clsVal) ? clsVal : (
      clsVal.startsWith('#') ? 'green' : 'grey'
    );
    return <div className={`status-dot status-${final}`} aria-hidden="true" />;
  };



  // Pagination slice
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const startIdx = (page - 1) * rowsPerPage;
  const endIdx = Math.min(startIdx + rowsPerPage, totalItems);
  const paginated = filtered.slice(startIdx, endIdx);

  const handlePageChange = (event, value) => {
    setPage(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRowsPerPageChange = (e) => {
    setRowsPerPage(Number(e.target.value));
    setPage(1);
  };

  const exportToExcel = () => {

    if (filtered.length === 0) {
      alert("No data available to export!");
      return;
    }

    const exportData = filtered.map((item, index) => ({
      "S.No": index + 1,
      "IMEI": item.imei,
      "Serial No": item.serialNo,
      "Motor": item.motorStatus,
      "Fault": pumpHistoryMap?.[item.imei]?.fault || item.faultRaw || 0,
      "Last Update": formatDateSafe(item.lastUpdate)
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Monitor Data");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array"
    });

    saveAs(new Blob([excelBuffer], { type: "application/octet-stream" }), `Monitor-Data-${Date.now()}.xlsx`);
  };



  return (
    <Box
      sx={{
        minHeight: "84vh",
        background: "linear-gradient(135deg,#eef2f3 0%,#dfe9f3 100%)",
        p: { xs: 2, md: 5 },
      }}
    >
      {/* MODERN HEADER */}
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
            <MonitorHeartIcon />
          </Box>

          <Box>
            <Typography variant="h5" fontWeight={700}>
              Monitor
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {filtered.length} devices
            </Typography>
          </Box>
        </Box>

        <Button
          variant="contained"
          startIcon={<SaveAlt />}
          onClick={exportToExcel}
          sx={{
            background: "linear-gradient(135deg,#667eea,#764ba2)",
          }}
        >
          Export
        </Button>
      </Box>

      <Box className="monitor-container">
        <Box
          sx={{
            mb: 2,
            p: 2.5,
            borderRadius: 3,
            background: "rgba(255,255,255,0.85)",
            backdropFilter: "blur(10px)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          {/* LEFT SIDE */}
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center" }}>

            <TextField
              placeholder="Search by IMEI / Serial No"
              size="small"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              sx={{
                minWidth: 260,
                backgroundColor: "#fff",
                borderRadius: 2,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  "& fieldset": {
                    borderColor: "#e5e7eb",
                  },
                  "&:hover fieldset": {
                    borderColor: "#cbd5e1",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#667eea",
                    boxShadow: "0 0 0 2px rgba(102,126,234,0.2)",
                  },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "#667eea" }} />
                  </InputAdornment>
                ),
              }}
            />

            {/* Device Status */}
            <FormControl size="small" sx={{ minWidth: 220 }}>
              <InputLabel>Device Status</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                label="Device Status"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="online">Online</MenuItem>
                <MenuItem value="offline">Offline</MenuItem>
                <MenuItem value="30min">Last 30 Minutes</MenuItem>
                <MenuItem value="24hr">Last 24 Hours</MenuItem>
                <MenuItem value="week">Last 1 Week</MenuItem>
                <MenuItem value="month">Last 1 Month</MenuItem>
                <MenuItem value="6month">Last 6 Months</MenuItem>
              </Select>
            </FormControl>

            {/* RMS */}
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>RMS</InputLabel>
              <Select
                value={rmsFilter}
                onChange={(e) => {
                  setRmsFilter(e.target.value);
                  setPage(1);
                }}
                label="RMS"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="fault">ON</MenuItem>
                <MenuItem value="nofault">OFF</MenuItem>
              </Select>
            </FormControl>

            {/* Motor */}
            {/* <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Motor</InputLabel>
              <Select
                value={motorFilter}
                onChange={(e) => {
                  setMotorFilter(e.target.value);
                  setPage(1);
                }}
                label="Motor"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="on">ON</MenuItem>
                <MenuItem value="off">OFF</MenuItem>
              </Select>
            </FormControl> */}

            {/* Fault */}
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Fault</InputLabel>
              <Select
                value={faultFilter}
                onChange={(e) => {
                  setFaultFilter(e.target.value);
                  setPage(1);
                }}
                label="Fault"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="fault">Fault</MenuItem>
                <MenuItem value="nofault">No Fault</MenuItem>
              </Select>
            </FormControl>

          </Box>
        </Box>


        <Paper
          sx={{
            borderRadius: 4,
            overflow: "hidden",
            boxShadow: "0 20px 50px rgba(0,0,0,0.08)",
          }}
        >
          {loading ? (
            <Box className="monitor-loading">
              <CircularProgress sx={{ color: 'var(--accent-blue)' }} />
            </Box>
          ) : (
            <>
              <Box sx={{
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
              }}>

                <Table stickyHeader size="small">


                  <TableHead>
                    <TableRow
                      sx={{
                        background: "linear-gradient(135deg,#ffffff,#f1f5f9)",
                        borderBottom: "2px solid #e5e7eb",
                      }}
                    >
                      <TableCell
                        sx={{
                          fontWeight: 700,
                          fontSize: "0.9rem",
                          py: 2,
                          whiteSpace: "nowrap",
                          color: "#0084ff",
                        }}
                      >
                        S.No
                      </TableCell>

                      {[
                        'Device IMEI',
                        'Device Serial No',
                        'RMS',
                        // 'MOTOR',
                        'FAULT',
                        'Last Heartbeat',
                        'Live',
                        'Config',
                        'Pump Data',
                        'Maintenance'
                      ].map((t, i) => (
                        <TableCell
                          key={i}
                          sx={{
                            fontWeight: 700,
                            fontSize: "0.9rem",
                            color: "#0084ff",
                            textTransform: "uppercase",
                            letterSpacing: "0.5px",
                          }}
                        >
                          {t}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {paginated.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="table-sub-text" style={{ textAlign: 'center', padding: '30px' }}>
                          No devices found
                        </TableCell>
                      </TableRow>
                    ) : (

                      paginated.map((row, index) => {
                        const colors = computeColors(row, pumpHistoryMap);
                        return (
                          <TableRow
                            key={row.imei}
                            hover
                            sx={{
                              backgroundColor: index % 2 === 0 ? "#ffffff" : "#f9fafb",
                              transition: "all 0.25s ease",
                              "&:hover": {
                                backgroundColor: "#eef2ff",
                                boxShadow: "0 4px 16px rgba(0,0,0,0.05)",

                              },
                            }}
                          >
                            <TableCell className="table-text">
                              {(startIdx + index + 1)}
                            </TableCell>
                            <TableCell className="table-text">{row.imei}</TableCell>
                            <TableCell className="table-sub-text">{row.serialNo}</TableCell>
                            <TableCell align="start"><StatusDotLocal color={colors.rms} /></TableCell>
                            {/* <TableCell align="start"><StatusDotLocal color={colors.motor} /></TableCell> */}
                            <TableCell align="start"><StatusDotLocal color={colors.fault} /></TableCell>
                            <TableCell className="table-sub-text">{formatDateSafe(row.lastUpdate)}</TableCell>
                            <TableCell align="start">
                              <IconButton size="small" className="view-button" onClick={() => navigate(`/realtime-devices-data/${row.imei}`)}>
                                <VisibilityIcon />
                              </IconButton>
                            </TableCell>
                            <TableCell align="start">
                              <IconButton size="small" className="view-button" onClick={() => navigate(`/device-configuration/${row.imei}`)}>
                                <FontAwesomeIcon icon={faPenToSquare} />
                              </IconButton>
                            </TableCell>
                            <TableCell align="start">
                              <IconButton size="small" className="view-button" onClick={() => navigate(`/pump-history/${row.imei}`)}>

                                <ManageHistoryIcon />
                              </IconButton>
                            </TableCell>
                            <TableCell align="start">
                              <IconButton size="small" className="view-button" onClick={() => navigate(`/manage-data/${row.imei}`)}>
                                <MultilineChartIcon />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </Box>

              {/* Pagination controls */}
              <Box className="monitor-pagination">
                <FormControl size="small" sx={{ minWidth: 160, ml: 2 }}>
                  <InputLabel
                    sx={{
                      color: "#64748b",
                      fontWeight: 500
                    }}
                  >
                    Rows per page
                  </InputLabel>

                  <Select
                    value={rowsPerPage}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setRowsPerPage(v);
                      setPage(1);
                    }}
                    label="Rows per page"
                    sx={{
                      color: "#111827",

                      ".MuiOutlinedInput-notchedOutline": {
                        borderColor: "#cbd5e1",
                      },

                      "&:hover .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#94a3b8",
                      },

                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#6366f1",
                      },

                      "& .MuiSvgIcon-root": {
                        color: "#64748b",
                      }
                    }}

                    MenuProps={{
                      PaperProps: {
                        sx: {
                          backgroundColor: "#ffffff",
                          color: "#111827",
                          borderRadius: 2,
                          boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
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
            </>
          )}
        </Paper>
      </Box>
    </Box>
  );
};

export default Monitor;
