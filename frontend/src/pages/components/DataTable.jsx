import React, { useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  Chip,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Stack,
  CircularProgress,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";

import {
  API_DISPLAY_ENDPOINT,
  TELEMETRY_COLUMNS,
} from "../../utility/telemetry";

/* ================= COLORS ================= */
const CATEGORY_COLORS = {
  meta: { bgcolor: "#eef2ff", color: "#6366f1" },
  pump: { bgcolor: "#e0f2fe", color: "#0284c7" },
  dc: { bgcolor: "#f3e8ff", color: "#9333ea" },
  energy: { bgcolor: "#ecfdf5", color: "#059669" },
  location: { bgcolor: "#fffbeb", color: "#d97706" },
  device: { bgcolor: "#f0f9ff", color: "#0284c7" },
  temp: { bgcolor: "#fff7ed", color: "#ea580c" },
  status: { bgcolor: "#fef2f2", color: "#dc2626" },
};

const FILTERS = [
  "all",
  "pump",
  "dc",
  "energy",
  // "temp",
  // "location",
  // "device",
  "meta",
];

export function DataTable({
  data,
  loading,
  onDownloadCSV,
  onDownloadExcel,
}) {
  const [colFilter, setColFilter] = useState("all");
  const [searchCol, setSearchCol] = useState("");

  const normalizedSearch = searchCol.trim().toLowerCase();

  const visibleCols = TELEMETRY_COLUMNS.filter((col) => {
    if (colFilter !== "all" && col.category !== colFilter) return false;

    if (
      normalizedSearch &&
      !col.label.toLowerCase().includes(normalizedSearch) &&
      !String(col.key).toLowerCase().includes(normalizedSearch)
    ) {
      return false;
    }

    if (
      data.length > 0 &&
      !data.some(
        (row) =>
          row[col.key] !== undefined &&
          row[col.key] !== null &&
          row[col.key] !== ""
      )
    ) {
      return false;
    }

    return true;
  });

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <Paper sx={card}>
        <Stack spacing={2} alignItems="center">
          <CircularProgress />
          <Typography variant="body2" color="text.secondary">
            Fetching telemetry data...
          </Typography>
          <Typography variant="caption" sx={{ fontFamily: "monospace" }}>
            POST /generate ({API_DISPLAY_ENDPOINT})
          </Typography>
        </Stack>
      </Paper>
    );
  }

  /* ================= EMPTY ================= */
  if (data.length === 0) {
    return (
      <Paper sx={card}>
        <Typography variant="h6" color="text.secondary">
          No telemetry data
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Configure parameters and generate data
        </Typography>
      </Paper>
    );
  }

  /* ================= MAIN ================= */
  return (
    <Paper sx={card}>
      {/* HEADER */}
      <Box sx={header}>
        <Box>
          <Typography variant="h6" fontWeight={700}>
            Telemetry Data
          </Typography>

          <Stack direction="row" spacing={1} mt={1}>
            <Chip
              label={`${data.length} Rows`}
              size="small"
              sx={chipPrimary}
            />
            <Chip
              label={`${visibleCols.length} Columns`}
              size="small"
              variant="outlined"
            />
          </Stack>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button variant="outlined" size="small" onClick={onDownloadCSV}>
            CSV
          </Button>
          <Button variant="outlined" size="small" onClick={onDownloadExcel}>
            Excel
          </Button>
        </Stack>
      </Box>

      {/* FILTER + SEARCH */}
      <Box sx={filterBar}>
        <Stack direction="row" spacing={1} flexWrap="wrap">
          {FILTERS.map((cat) => (
            <Chip
              key={cat}
              label={cat}
              clickable
              onClick={() => setColFilter(cat)}
              sx={{
                ...(colFilter === cat
                  ? chipPrimary
                  : { background: "#f3f4f6" }),
              }}
            />
          ))}
        </Stack>

        {/* SEARCH */}
        <Box sx={{ position: "relative" }}>
          <TextField
            size="small"
            placeholder="Search columns..."
            value={searchCol}
            onChange={(e) => setSearchCol(e.target.value)}
            sx={{
              width: 260,
              "& .MuiOutlinedInput-root": {
                borderRadius: "20px",
                background: "#fff",
                pl: 4,
              },
            }}
          />
          <SearchIcon sx={searchIcon} />
        </Box>
      </Box>

      {/* TABLE */}
      <TableContainer sx={tableScroll}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={th}>S.No</TableCell>
              {visibleCols.map((col) => (
                <TableCell key={col.key} sx={th}>
                  <Chip
                    label={col.label}
                    size="small"
                    sx={
                      CATEGORY_COLORS[col.category] || {
                        bgcolor: "#eef2ff",
                      }
                    }
                  />
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((row, idx) => (
              <TableRow key={idx} sx={rowStyle}>
                <TableCell sx={{ fontFamily: "monospace" }}>
                  {idx + 1}.
                </TableCell>

                {visibleCols.map((col) => {
                  const value = row[col.key];
                  const display =
                    value === null || value === undefined
                      ? "--"
                      : String(value);

                  return (
                    <TableCell
                      key={col.key}
                      sx={{
                        fontFamily: col.mono ? "monospace" : "inherit",
                        color:
                          col.key === "CFLTBIT" &&
                          display !== "0" &&
                          display !== "--"
                            ? "error.main"
                            : "text.primary",
                      }}
                    >
                      {display}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* FOOTER */}
      <Box mt={2}>
        <Typography variant="caption" color="text.secondary">
          Showing {data.length} records · {visibleCols.length} visible columns
        </Typography>
      </Box>
    </Paper>
  );
}

/* ================= STYLES ================= */

const card = {
  p: 3,
  borderRadius: 3,
  background: "#fff",
  boxShadow: "0 15px 40px rgba(0,0,0,0.08)",
  ml:2.5,
  width:"97%"
};

const header = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  mb: 3,
  flexWrap: "wrap",
};

const filterBar = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  mb: 2,
  flexWrap: "wrap",
  gap: 2,
};

const tableScroll = {
  maxHeight: 500,
  overflow: "auto",

  /* Custom Scrollbar */
  "&::-webkit-scrollbar": {
    width: "8px",
    height: "8px",
  },

  "&::-webkit-scrollbar-track": {
    background: "#f1f1f1",
    borderRadius: "10px",
  },

  "&::-webkit-scrollbar-thumb": {
    background: "linear-gradient(180deg,#667eea,#764ba2)",
    borderRadius: "10px",
  },

  "&::-webkit-scrollbar-thumb:hover": {
    background: "#5a67d8",
  },
};

const th = {
  fontWeight: 700,
  backgroundColor: "#f4f6fb",
};

const rowStyle = {
  "&:hover": {
    backgroundColor: "#f3f5ff",
  },
};

const chipPrimary = {
  background: "linear-gradient(135deg,#667eea,#764ba2)",
  color: "#fff",
};

const searchIcon = {
  position: "absolute",
  top: "50%",
  left: 12,
  transform: "translateY(-50%)",
  opacity: 0.5,
};