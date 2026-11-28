import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";

import {
  Box,
  Paper,
  Grid,
  Typography,
  Chip,
  TextField,
  Button,
  InputAdornment,
  Divider,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  IconButton,
  Avatar,
  Stack,
  LinearProgress,
  MenuItem,
  Tooltip,
  CircularProgress,
  Skeleton,
  Alert,
  Card,
  CardContent,
} from "@mui/material";
import { keyframes } from "@mui/system";

import WifiIcon from "@mui/icons-material/Wifi";
import WifiOffIcon from "@mui/icons-material/WifiOff";
import PowerSettingsNewIcon from "@mui/icons-material/PowerSettingsNew";
import BoltIcon from "@mui/icons-material/Bolt";
import SearchIcon from "@mui/icons-material/Search";
import DownloadIcon from "@mui/icons-material/Download";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import RefreshIcon from "@mui/icons-material/Refresh";
import GroupsIcon from "@mui/icons-material/Groups";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import LanguageIcon from "@mui/icons-material/Language";
import StorageIcon from "@mui/icons-material/Storage";

// ============ ANIMATIONS ============
const slideIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
`;

const float = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
`;

const glow = keyframes`
  0% { box-shadow: 0 0 5px rgba(34, 197, 94, 0.5); }
  50% { box-shadow: 0 0 20px rgba(34, 197, 94, 0.8); }
  100% { box-shadow: 0 0 5px rgba(34, 197, 94, 0.5); }
`;

const fmt = (n) => Number(n || 0).toLocaleString("en-IN");

const COLORS = {
  bg: "#f5f7fb",
  white: "#ffffff",
  text: "#172033",
  muted: "#667085",
  border: "#e7eaf0",

  blue: "#2563eb",
  blueLight: "#eff6ff",
  blueLighter: "#dbeafe",

  green: "#16a34a",
  greenLight: "#ecfdf3",
  greenLighter: "#dcfce7",

  red: "#dc2626",
  redLight: "#fef2f2",
  redLighter: "#fee2e2",

  orange: "#ea580c",
  orangeLight: "#fff7ed",
  orangeLighter: "#ffedd5",

  purple: "#7c3aed",
  purpleLight: "#f5f3ff",
};

// ============ STAT CARD ============
const StatCard = ({
  title,
  value,
  subtitle,
  icon,
  color,
  bg,
  percentage,
  trend,
  delay = 0,
}) => {
  return (
    <Paper
      elevation={0}
      sx={{
        position: "relative",
        overflow: "hidden",
        border: `1px solid ${COLORS.border}`,
        borderRadius: 3.5,
        p: 3,
        height: "100%",
        background: `linear-gradient(135deg, ${COLORS.white} 0%, ${bg}40 100%)`,
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        animation: `${slideIn} 0.6s ease-out ${delay}s both`,
        "&:hover": {
          transform: "translateY(-8px)",
          boxShadow: "0 20px 40px rgba(16, 24, 40, 0.12)",
          borderColor: color,
        },
      }}
    >
      {/* Background decoration */}
      <Box
        sx={{
          position: "absolute",
          top: -40,
          right: -40,
          width: 150,
          height: 150,
          bgcolor: color,
          opacity: 0.05,
          borderRadius: "50%",
          transition: "all 0.3s",
        }}
      />

      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
        sx={{ position: "relative", zIndex: 1 }}
      >
        <Box sx={{ flex: 1 }}>
          <Typography
            sx={{
              fontSize: 12,
              fontWeight: 700,
              color: COLORS.muted,
              mb: 1,
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            {title}
          </Typography>

          <Stack direction="row" alignItems="baseline" spacing={1.5} sx={{ mb: 0.5 }}>
            <Typography
              sx={{
                fontSize: 38,
                lineHeight: 1,
                fontWeight: 900,
                background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                letterSpacing: "-1px",
              }}
            >
              {fmt(value)}
            </Typography>
            {trend && (
              <Chip
                size="small"
                icon={<ArrowUpwardIcon sx={{ fontSize: 14 }} />}
                label={`${trend}%`}
                sx={{
                  bgcolor: COLORS.greenLight,
                  color: COLORS.green,
                  fontWeight: 700,
                  height: 24,
                }}
              />
            )}
          </Stack>

          <Typography
            sx={{
              fontSize: 12,
              color: COLORS.muted,
            }}
          >
            {subtitle}
          </Typography>
        </Box>

        <Avatar
          variant="rounded"
          sx={{
            width: 56,
            height: 56,
            borderRadius: 2.5,
            background: `linear-gradient(135deg, ${bg} 0%, ${color}20 100%)`,
            color,
            fontSize: 24,
            boxShadow: `0 8px 16px ${color}20`,
          }}
        >
          {icon}
        </Avatar>
      </Stack>

      {percentage !== undefined && (
        <Box sx={{ mt: 2.5 }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            sx={{ mb: 0.8 }}
          >
            <Typography sx={{ fontSize: 11, color: COLORS.muted, fontWeight: 600 }}>
              device  Distribution
            </Typography>

            <Typography sx={{ fontSize: 11, fontWeight: 800, color }}>
              {percentage}%
            </Typography>
          </Stack>

          <LinearProgress
            variant="determinate"
            value={percentage}
            sx={{
              height: 6,
              borderRadius: 10,
              bgcolor: "#eef1f5",
              "& .MuiLinearProgress-bar": {
                background: `linear-gradient(90deg, ${color} 0%, ${color}dd 100%)`,
                borderRadius: 10,
                transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              },
            }}
          />
        </Box>
      )}

      <Box
        sx={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: "100%",
          height: 4,
          background: `linear-gradient(90deg, ${color} 0%, ${color}40 100%)`,
        }}
      />
    </Paper>
  );
};

// ============ UPDATE BUCKET ============
const UpdateBucket = ({ label, value, color, bg, icon }) => {
  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 140,
        p: 2,
        borderRadius: 3,
        background: `linear-gradient(135deg, ${bg} 0%, ${color}08 100%)`,
        border: `1.5px solid ${color}20`,
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        cursor: "pointer",
        "&:hover": {
          borderColor: color,
          boxShadow: `0 8px 24px ${color}15`,
          transform: "translateY(-4px)",
        },
      }}
    >
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.8 }}>
        <Avatar
          sx={{
            width: 32,
            height: 32,
            bgcolor: color,
            color: COLORS.white,
            fontSize: 14,
          }}
        >
          {icon}
        </Avatar>
        <Typography
          sx={{
            fontSize: 11,
            fontWeight: 700,
            color: COLORS.muted,
            textTransform: "uppercase",
            letterSpacing: "0.3px",
          }}
        >
          {label}
        </Typography>
      </Stack>

      <Typography
        sx={{
          fontSize: 28,
          fontWeight: 900,
          background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        {fmt(value)}
      </Typography>
    </Box>
  );
};

// ============ SKELETON LOADER ============
const StatCardSkeleton = () => (
  <Paper
    elevation={0}
    sx={{
      borderRadius: 3.5,
      p: 3,
      border: `1px solid ${COLORS.border}`,
      height: "100%",
    }}
  >
    <Stack spacing={2}>
      <Skeleton variant="text" width="60%" height={24} />
      <Skeleton variant="text" width="80%" height={48} />
      <Skeleton variant="text" width="70%" height={16} />
      <Skeleton variant="rounded" width="100%" height={6} />
    </Stack>
  </Paper>
);

// ============ MAIN DASHBOARD ============
export default function StaticDashboard() {
  const token = localStorage.getItem("authToken");

  const baseURL =
    import.meta.env.VITE_APP_DEVSERVER === "true"
      ? "http://128.185.150.51:8003/api"
      : "http://localhost:8003/api";

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [customersData, setCustomersData] = useState([]);
  const [dashboard, setDashboard] = useState({
    online: 0,
    offline: 0,
    total: 0,
    faulty: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // =========================================================
  // FETCH DATA
  // =========================================================

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [dashboardRes, customerRes] = await Promise.all([
        axios.get(`${baseURL}/dashboard-summary`, {
          headers,
        }),
        axios.get(`${baseURL}/customer/static`, {
          headers,
        }),
      ]);

      setDashboard(
        dashboardRes?.data?.data || {
          online: 0,
          offline: 0,
          total: 0,
          faulty: 0,
        }
      );

      setCustomersData(customerRes?.data?.customers || []);
    } catch (error) {
      console.error("Dashboard API Error:", error);
      setError("Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // =========================================================
  // FILTER & PAGINATION
  // =========================================================

  const filtered = useMemo(() => {
    const value = search.trim().toLowerCase();
    if (!value) return customersData;
    return customersData.filter((customer) =>
      String(customer.customerName || "")
        .toLowerCase()
        .includes(value)
    );
  }, [customersData, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const safePage = Math.min(page, totalPages);

  const paginatedCustomers = useMemo(() => {
    const start = (safePage - 1) * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, safePage, rowsPerPage]);

  const startRecord = filtered.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1;
  const endRecord = Math.min(safePage * rowsPerPage, filtered.length);

  // =========================================================
  // CALCULATE TOTALS
  // =========================================================

  const totals = useMemo(() => {
    return filtered.reduce(
      (acc, item) => {
        acc.online += Number(item.online || 0);
        acc.offline += Number(item.offline || 0);
        acc.lt30 += Number(item.lt30 || 0);
        acc.lt24h += Number(item.lt24h || 0);
        acc.gt24h += Number(item.gt24h || 0);
        acc.gt1w += Number(item.gt1w || 0);
        return acc;
      },
      {
        online: 0,
        offline: 0,
        lt30: 0,
        lt24h: 0,
        gt24h: 0,
        gt1w: 0,
      }
    );
  }, [filtered]);

  // =========================================================
  // EXPORT EXCEL
  // =========================================================

  const handleExportExcel = () => {
    const exportData = customersData.map((item) => ({
      Customer: item.customerName,
      Online: item.online,
      Offline: item.offline,
      "Last Update < 30 Min": item.lt30,
      "Last Update < 24 Hours": item.lt24h,
      "Last Update > 24 Hours": item.gt24h,
      "Last Update > 1 Week": item.gt1w,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    worksheet["!cols"] = [{ wch: 20 }, { wch: 12 }, { wch: 12 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 18 }];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Customer Report");
    XLSX.writeFile(workbook, `Customer_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  // =========================================================
  // PAGINATION HANDLER
  // =========================================================

  const changePage = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
  };

  // =========================================================
  // DERIVED VALUES
  // =========================================================

  const onlinePercentage =
    dashboard.total > 0 ? Math.round((dashboard.online / dashboard.total) * 100) : 0;

  const offlinePercentage =
    dashboard.total > 0 ? Math.round((dashboard.offline / dashboard.total) * 100) : 0;

  const faultyPercentage =
    dashboard.total > 0 ? Math.round((dashboard.faulty / dashboard.total) * 100) : 0;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: `linear-gradient(135deg, ${COLORS.bg} 0%, #f0f4f8 100%)`,
        p: { xs: 2, md: 5 },
      }}
    >
      <Box sx={{ maxWidth: 1800, mx: "auto" }}>
        {/* =====================================================
            HEADER
        ====================================================== */}

        <Paper
          elevation={0}
          sx={{
            borderRadius: 4,
            border: `1px solid ${COLORS.border}`,
            background: `linear-gradient(135deg, ${COLORS.white} 0%, #fafbfc 100%)`,
            overflow: "hidden",
            mb: 2,
            animation: `${fadeIn} 0.6s ease-out`,
            boxShadow: "0 2px 8px rgba(16, 24, 40, 0.06)",
          }}
        >
          <Box
            sx={{
              p: { xs: 2.5, md: 3.5 },
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <Stack direction="row" spacing={2.5} alignItems="center">
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 3,
                    background: "linear-gradient(135deg,#667eea,#764ba2)",
                    color: "#fff",
                  }}
                >
                  <GroupsIcon sx={{ fontSize: 32 }} />
                </Box>

                <Box>
                  <Typography variant="h5" fontWeight={700}>
                    Customer Dashboard
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Real-time device connectivity & device  analytics
                  </Typography>
                </Box>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1.5} alignItems="center">
              <Chip
                icon={
                  <CheckCircleIcon
                    sx={{
                      fontSize: 16,
                      color: COLORS.green,
                    }}
                  />
                }
                label={`Last sync ${new Date().toLocaleTimeString()}`}
                sx={{
                  bgcolor: COLORS.greenLight,
                  color: COLORS.green,
                  fontWeight: 800,
                  borderRadius: 3,
                  height: 32,
                  "& .MuiChip-icon": {
                    color: COLORS.green,
                  },
                }}
              />




              <Tooltip title="Refresh data">
                <Button
                  variant="contained"
                  onClick={fetchDashboard}
                  disabled={loading}
                  sx={{
                    textTransform: "none",
                    borderRadius: 2.5,
                    boxShadow: "0 4px 12px rgba(37, 99, 235, 0.3)",
                    background: "linear-gradient(135deg,#667eea,#764ba2)",
                    fontWeight: 700,
                    px: 2.5,
                    py: 1.2,
                    transition: "all 0.3s",
                    "&:hover": {
                      boxShadow: "0 8px 24px rgba(37, 99, 235, 0.4)",
                      transform: "translateY(-2px)",
                    },
                  }}
                >
                  <RefreshIcon
                    sx={{
                      animation: loading ? `${pulse} 1s infinite` : "none",
                    }}
                  />
                </Button>
              </Tooltip>
            </Stack>
          </Box>
        </Paper>

        {/* =====================================================
            ERROR ALERT
        ====================================================== */}

        {error && (
          <Alert
            severity="error"
            onClose={() => setError(null)}
            sx={{
              mb: 3,
              borderRadius: 3,
              border: `1px solid ${COLORS.redLighter}`,
            }}
          >
            {error}
          </Alert>
        )}

        {/* =====================================================
            STAT CARDS
        ====================================================== */}

        <Grid container spacing={2.5} sx={{
          mb: 2, "& > .MuiGrid-item > *": {
            height: 140,
          },
        }}>
          {loading ? (
            <>
              {[1, 2, 3, 4].map((i) => (
                <Grid item xs={12} sm={6} lg={3} key={i}>
                  <StatCardSkeleton />
                </Grid>
              ))}
            </>
          ) : (
            <>
              <Grid item xs={12} sm={6} lg={3}>
                <StatCard
                  title="Online Devices"
                  value={dashboard.online}
                  subtitle={`${onlinePercentage}% of total device `}
                  icon={<WifiIcon />}
                  color={COLORS.green}
                  bg={COLORS.greenLight}
                  percentage={onlinePercentage}
                  delay={0}
                />
              </Grid>

              <Grid item xs={12} sm={6} lg={3}>
                <StatCard
                  title="Offline Devices"
                  value={dashboard.offline}
                  subtitle={`${offlinePercentage}% of total device `}
                  icon={<WifiOffIcon />}
                  color={COLORS.red}
                  bg={COLORS.redLight}
                  percentage={offlinePercentage}
                  delay={0.1}
                />
              </Grid>

              <Grid item xs={12} sm={6} lg={3}>
                <StatCard
                  title="Faulty Devices"
                  value={dashboard.faulty}
                  subtitle={`${faultyPercentage}% of total device `}
                  icon={<WarningAmberIcon />}
                  color={COLORS.orange}
                  bg={COLORS.orangeLight}
                  percentage={faultyPercentage}
                  delay={0.2}
                />
              </Grid>

              <Grid item xs={12} sm={6} lg={3}>
                <StatCard
                  title="Total Devices"
                  value={dashboard.total}
                  subtitle="Registered device"
                  icon={<BoltIcon />}
                  color={COLORS.blue}
                  bg={COLORS.blueLight}
                  delay={0.3}
                />
              </Grid>
            </>
          )}
        </Grid>

        {/* =====================================================
            HEALTH OVERVIEW
        ====================================================== */}

        <Paper
          elevation={0}
          sx={{
            p: 3.5,
            borderRadius: 4,
            border: `1px solid ${COLORS.border}`,
            background: `linear-gradient(135deg, ${COLORS.white} 0%, ${COLORS.blueLight}30 100%)`,
            mb: 2,
            animation: `${slideIn} 0.6s ease-out 0.4s both`,
            boxShadow: "0 2px 8px rgba(16, 24, 40, 0.06)",
          }}
        >
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={2}
            sx={{ mb: 1.5 }}
          >
            <Box>
              <Typography
                sx={{
                  fontSize: 18,
                  fontWeight: 900,
                  color: COLORS.text,
                  letterSpacing: "-0.3px",
                }}
              >
                Device's Overview
              </Typography>

              <Typography
                sx={{
                  fontSize: 12,
                  color: COLORS.muted,
                  mt: 0.1,
                  fontWeight: 500,
                }}
              >
                Distribution based on latest device communication
              </Typography>
            </Box>


            <Chip
              icon={
                <FiberManualRecordIcon
                  sx={{
                    fontSize: 12,
                    color: `${COLORS.green} !important`,
                    animation: `${pulse} 2s ease-in-out infinite`,
                  }}
                />
              }
              label="System Operational"
              sx={{
                bgcolor: COLORS.greenLight,
                color: COLORS.green,
                fontWeight: 800,
                borderRadius: 3,
                height: 32,
                fontSize: 12,
              }}
            />

          </Stack>

          <Divider sx={{ mb: 2, opacity: 0.5 }} />

          <Grid container spacing={1.5}>
            <Grid item xs={12} sm={6} md={3}>
              <UpdateBucket
                label="Updated < 30 Min"
                value={totals.lt30}
                color={COLORS.green}
                bg={COLORS.greenLight}
                icon={<AccessTimeIcon sx={{ fontSize: 16 }} />}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <UpdateBucket
                label="Updated < 24 Hours"
                value={totals.lt24h}
                color={COLORS.blue}
                bg={COLORS.blueLight}
                icon={<LanguageIcon sx={{ fontSize: 16 }} />}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <UpdateBucket
                label="Older > 24 Hours"
                value={totals.gt24h}
                color={COLORS.orange}
                bg={COLORS.orangeLight}
                icon={<StorageIcon sx={{ fontSize: 16 }} />}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <UpdateBucket
                label="Older > 1 Week"
                value={totals.gt1w}
                color={COLORS.red}
                bg={COLORS.redLight}
                icon={<WarningAmberIcon sx={{ fontSize: 16 }} />}
              />
            </Grid>
          </Grid>
        </Paper>

        {/* =====================================================
            CUSTOMER TABLE
        ====================================================== */}

        <Paper
          elevation={0}
          sx={{
            borderRadius: 4,
            border: `1px solid ${COLORS.border}`,
            background: COLORS.white,
            overflow: "hidden",
            animation: `${slideIn} 0.6s ease-out 0.5s both`,
            boxShadow: "0 2px 8px rgba(16, 24, 40, 0.06)",
          }}
        >
          {/* TABLE HEADER */}

          <Box
            sx={{
              p: 3.5,
              display: "flex",
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", md: "center" },
              gap: 2,
              flexWrap: "wrap",
              borderBottom: `1px solid ${COLORS.border}`,
            }}
          >
            <Box>
              <Typography
                sx={{
                  fontSize: 18,
                  fontWeight: 900,
                  color: COLORS.text,
                  letterSpacing: "-0.3px",
                }}
              >
                Customer device  Monitoring
              </Typography>

              <Typography
                sx={{
                  fontSize: 12,
                  color: COLORS.muted,
                  mt: 0.5,
                  fontWeight: 500,
                }}
              >
                Track connectivity, health, and device status
              </Typography>
            </Box>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{ width: { xs: "100%", md: "auto" } }}
            >
              <TextField
                size="small"
                placeholder="Search customers..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                sx={{
                  width: { xs: "100%", sm: 280 },
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2.5,
                    bgcolor: COLORS.bg,
                    transition: "all 0.3s",
                    "&:hover fieldset": {
                      borderColor: COLORS.blue,
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: COLORS.blue,
                    },
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon
                        fontSize="small"
                        sx={{ color: COLORS.muted }}
                      />
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                variant="contained"
                startIcon={<DownloadIcon />}
                onClick={handleExportExcel}
                sx={{
                  textTransform: "none",
                  borderRadius: 2.5,
                  boxShadow: "0 4px 12px rgba(37, 99, 235, 0.3)",
                  background: "linear-gradient(135deg,#667eea,#764ba2)",
                  fontWeight: 700,
                  px: 2.5,
                  py: 1.2,
                  transition: "all 0.3s",
                  "&:hover": {
                    boxShadow: "0 8px 24px rgba(37, 99, 235, 0.4)",
                    transform: "translateY(-2px)",
                  },
                }}
              >
                Export Excel
              </Button>
            </Stack>
          </Box>

          {/* FILTER BAR */}

          <Box
            sx={{
              px: 3.5,
              py: 2,
              bgcolor: "#fafbfc",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
              borderBottom: `1px solid ${COLORS.border}`,
            }}
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <FiberManualRecordIcon
                sx={{
                  fontSize: 12,
                  color: COLORS.green,
                  animation: `${pulse} 2s ease-in-out infinite`,
                }}
              />

              <Typography
                sx={{
                  fontSize: 12,
                  color: COLORS.muted,
                  fontWeight: 600,
                }}
              >
                Showing latest connectivity status
              </Typography>
            </Stack>

            <TextField
              select
              size="small"
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setPage(1);
              }}
              sx={{
                width: 140,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  bgcolor: COLORS.white,
                },
              }}
            >
              <MenuItem value={10}>10 rows</MenuItem>
              <MenuItem value={25}>25 rows</MenuItem>
              <MenuItem value={50}>50 rows</MenuItem>
              <MenuItem value={100}>100 rows</MenuItem>
            </TextField>
          </Box>

          {/* TABLE */}

          <TableContainer sx={{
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
            <Table stickyHeader>
              <TableHead>
                <TableRow
                  sx={{
                    bgcolor: "#f8fafc",
                    "& th": {
                      borderBottom: `2px solid ${COLORS.border}`,
                    },
                  }}
                >
                  {[
                    "S.no",
                    "Customer",
                    "Online",
                    "Offline",
                    "< 30 Min",
                    "< 24 Hours",
                    "> 24 Hours",
                    "> 1 Week",
                    "Health",
                    "",
                  ].map((heading) => (
                    <TableCell
                      key={heading}
                      sx={{
                        py: 2,
                        fontSize: 11,
                        fontWeight: 900,
                        color: COLORS.muted,
                        textTransform: "uppercase",
                        letterSpacing: "0.6px",
                      }}
                    >
                      {heading}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {paginatedCustomers.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={10}
                      align="center"
                      sx={{ py: 8 }}
                    >
                      <Stack alignItems="center" spacing={1.5}>
                        <ErrorOutlineIcon
                          sx={{
                            fontSize: 48,
                            color: "#cbd5e1",
                          }}
                        />

                        <Typography
                          sx={{
                            fontWeight: 800,
                            color: COLORS.text,
                            fontSize: 14,
                          }}
                        >
                          No customers found
                        </Typography>

                        <Typography
                          sx={{
                            fontSize: 12,
                            color: COLORS.muted,
                          }}
                        >
                          Try adjusting your search criteria
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedCustomers.map((customer, index) => {
                    const online = Number(customer.online || 0);
                    const offline = Number(customer.offline || 0);
                    const total = online + offline;
                    const health = total > 0 ? Math.round((online / total) * 100) : 0;

                    const healthColor =
                      health >= 90
                        ? COLORS.green
                        : health >= 60
                          ? COLORS.orange
                          : COLORS.red;

                    return (
                      <TableRow
                        key={customer.id || customer.customerName}
                        hover
                        sx={{
                          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                          "&:hover": {
                            bgcolor: "#f8fafc",
                            boxShadow: "inset 0 0 1px rgba(37, 99, 235, 0.1)",
                          },
                        }}
                      >
                        <TableCell
                          sx={{
                            fontSize: 12,
                            color: COLORS.muted,
                            fontWeight: 600,
                            borderBottom: `1px solid ${COLORS.border}`,
                          }}
                        >
                          {(safePage - 1) * rowsPerPage + index + 1}.
                        </TableCell>

                        <TableCell
                          sx={{
                            borderBottom: `1px solid ${COLORS.border}`,
                          }}
                        >
                          <Stack
                            direction="row"
                            spacing={1.5}
                            alignItems="center"
                          >
                            <Avatar
                              sx={{
                                width: 44,
                                height: 44,
                                background: "linear-gradient(135deg,#667eea,#764ba2)",
                                color: COLORS.white,
                                fontSize: 14,
                                fontWeight: 800,
                                boxShadow: `0 4px 12px ${COLORS.info}25`,
                              }}
                            >
                              {String(customer.customerName || "C")
                                .charAt(0)
                                .toUpperCase()}
                            </Avatar>

                            <Box>
                              <Typography
                                sx={{
                                  fontSize: 13,
                                  fontWeight: 800,
                                  color: COLORS.text,
                                }}
                              >
                                {customer.customerName}
                              </Typography>

                              <Typography
                                sx={{
                                  fontSize: 11,
                                  color: COLORS.muted,
                                  fontWeight: 500,
                                }}
                              >
                                Account
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>

                        <TableCell
                          sx={{
                            borderBottom: `1px solid ${COLORS.border}`,
                          }}
                        >
                          <Chip
                            icon={<WifiIcon sx={{ fontSize: 14 }} />}
                            label={fmt(online)}
                            size="small"
                            sx={{
                              background: `linear-gradient(135deg, ${COLORS.greenLight} 0%, ${COLORS.green}10 100%)`,
                              color: COLORS.green,
                              fontWeight: 800,
                              "& .MuiChip-icon": {
                                color: `${COLORS.green} !important`,
                              },
                            }}
                          />
                        </TableCell>

                        <TableCell
                          sx={{
                            borderBottom: `1px solid ${COLORS.border}`,
                          }}
                        >
                          <Chip
                            icon={<WifiOffIcon sx={{ fontSize: 14 }} />}
                            label={fmt(offline)}
                            size="small"
                            sx={{
                              background: `linear-gradient(135deg, ${COLORS.redLight} 0%, ${COLORS.red}10 100%)`,
                              color: COLORS.red,
                              fontWeight: 800,
                              "& .MuiChip-icon": {
                                color: `${COLORS.red} !important`,
                              },
                            }}
                          />
                        </TableCell>

                        <TableCell
                          sx={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: COLORS.green,
                            borderBottom: `1px solid ${COLORS.border}`,
                          }}
                        >
                          {fmt(customer.lt30)}
                        </TableCell>

                        <TableCell
                          sx={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: COLORS.blue,
                            borderBottom: `1px solid ${COLORS.border}`,
                          }}
                        >
                          {fmt(customer.lt24h)}
                        </TableCell>

                        <TableCell
                          sx={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: COLORS.orange,
                            borderBottom: `1px solid ${COLORS.border}`,
                          }}
                        >
                          {fmt(customer.gt24h)}
                        </TableCell>

                        <TableCell
                          sx={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: COLORS.red,
                            borderBottom: `1px solid ${COLORS.border}`,
                          }}
                        >
                          {fmt(customer.gt1w)}
                        </TableCell>

                        <TableCell
                          sx={{
                            borderBottom: `1px solid ${COLORS.border}`,
                            minWidth: 140,
                          }}
                        >
                          <Stack spacing={0.7}>
                            <Stack
                              direction="row"
                              justifyContent="space-between"
                            >
                              <Typography
                                sx={{
                                  fontSize: 11,
                                  color: COLORS.muted,
                                  fontWeight: 600,
                                }}
                              >
                                Health
                              </Typography>

                              <Typography
                                sx={{
                                  fontSize: 11,
                                  fontWeight: 900,
                                  color: healthColor,
                                }}
                              >
                                {health}%
                              </Typography>
                            </Stack>

                            <LinearProgress
                              variant="determinate"
                              value={health}
                              sx={{
                                height: 6,
                                borderRadius: 10,
                                bgcolor: "#eef1f5",
                                "& .MuiLinearProgress-bar": {
                                  background: `linear-gradient(90deg, ${healthColor} 0%, ${healthColor}dd 100%)`,
                                  borderRadius: 10,
                                },
                              }}
                            />
                          </Stack>
                        </TableCell>

                        <TableCell
                          sx={{
                            borderBottom: `1px solid ${COLORS.border}`,
                            textAlign: "center",
                          }}
                        >
                          <Tooltip title="More options">
                            <IconButton
                              size="small"
                              sx={{
                                transition: "all 0.3s",
                                "&:hover": {
                                  bgcolor: COLORS.blueLighter,
                                },
                              }}
                            >
                              <MoreVertIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}

                {/* TOTAL ROW */}
                {filtered.length > 0 && (
                  <TableRow
                    sx={{
                      position: "sticky",
                      bottom: 0,
                      zIndex: 2,
                      bgcolor: "#f8fafc",
                      boxShadow: "0px -2px 5px rgba(0,0,0,0.05)",
                      "& td": {
                        fontWeight: 900,
                        borderTop: `2px solid ${COLORS.border}`,
                        borderBottom: "none",
                        bgcolor: "#f8fafc",
                      },
                    }}
                  >
                    <TableCell
                      colSpan={2}
                      sx={{
                        fontSize: 12,
                        color: COLORS.text,
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                      }}
                    >
                      Total
                    </TableCell>

                    <TableCell
                      sx={{
                        color: COLORS.green,
                        fontSize: 13,
                      }}
                    >
                      {fmt(totals.online)}
                    </TableCell>

                    <TableCell
                      sx={{
                        color: COLORS.red,
                        fontSize: 13,
                      }}
                    >
                      {fmt(totals.offline)}
                    </TableCell>

                    <TableCell
                      sx={{
                        color: COLORS.green,
                        fontSize: 13,
                      }}
                    >
                      {fmt(totals.lt30)}
                    </TableCell>

                    <TableCell
                      sx={{
                        color: COLORS.blue,
                        fontSize: 13,
                      }}
                    >
                      {fmt(totals.lt24h)}
                    </TableCell>

                    <TableCell
                      sx={{
                        color: COLORS.orange,
                        fontSize: 13,
                      }}
                    >
                      {fmt(totals.gt24h)}
                    </TableCell>

                    <TableCell
                      sx={{
                        color: COLORS.red,
                        fontSize: 13,
                      }}
                    >
                      {fmt(totals.gt1w)}
                    </TableCell>

                    <TableCell />

                    <TableCell />
                  </TableRow>
                )}

              </TableBody>
            </Table>
          </TableContainer>

          {/* PAGINATION */}

          <Box
            sx={{
              px: 3.5,
              py: 2.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              flexWrap: "wrap",
              borderTop: `1px solid ${COLORS.border}`,
              bgcolor: "#fafbfc",
            }}
          >
            <Typography
              sx={{
                fontSize: 12,
                color: COLORS.muted,
                fontWeight: 600,
              }}
            >
              Showing{" "}
              <Typography component="span" sx={{ fontWeight: 800, color: COLORS.text }}>
                {startRecord}–{endRecord}
              </Typography>{" "}
              of{" "}
              <Typography component="span" sx={{ fontWeight: 800, color: COLORS.text }}>
                {filtered.length}
              </Typography>{" "}
              customers
            </Typography>

            <Stack direction="row" spacing={1} alignItems="center">
              <Tooltip title="Previous page">
                <span>
                  <IconButton
                    size="small"
                    disabled={safePage === 1}
                    onClick={() => changePage(safePage - 1)}
                    sx={{
                      border: `1px solid ${COLORS.border}`,
                      borderRadius: 2,
                      transition: "all 0.3s",
                      "&:hover:not(:disabled)": {
                        bgcolor: COLORS.blueLighter,
                        borderColor: COLORS.blue,
                      },
                    }}
                  >
                    <ChevronLeftIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>

              <Box
                sx={{
                  minWidth: 40,
                  height: 36,
                  px: 1.2,
                  borderRadius: 2,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: `linear-gradient(135deg, ${COLORS.blue} 0%, #1d4ed8 100%)`,
                  color: COLORS.white,
                  fontSize: 12,
                  fontWeight: 800,
                  boxShadow: `0 4px 12px ${COLORS.blue}30`,
                }}
              >
                {safePage}
              </Box>

              <Typography
                sx={{
                  fontSize: 12,
                  color: COLORS.muted,
                  px: 0.5,
                  fontWeight: 600,
                }}
              >
                / {totalPages}
              </Typography>

              <Tooltip title="Next page">
                <span>
                  <IconButton
                    size="small"
                    disabled={safePage === totalPages}
                    onClick={() => changePage(safePage + 1)}
                    sx={{
                      border: `1px solid ${COLORS.border}`,
                      borderRadius: 2,
                      transition: "all 0.3s",
                      "&:hover:not(:disabled)": {
                        bgcolor: COLORS.blueLighter,
                        borderColor: COLORS.blue,
                      },
                    }}
                  >
                    <ChevronRightIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
