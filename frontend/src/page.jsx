import React, { useCallback, useEffect, useState } from "react";
import {
  Box,
  Grid,
  Paper,
  Stack,
  Typography,
  Alert,
} from "@mui/material";

import { DataTable } from "./pages/components/DataTable";
import { FormCard } from "./pages/components/FormCard";

import {
  exportToCSV,
  exportToExcel,
  fetchTelemetryData,
  FIELD_REFERENCE_ITEMS,
  INITIAL_FORM_VALUES,
  TELEMETRY_COLUMNS,
  validateForm,
} from "./utility/telemetry";

/* ================= APP ================= */
export default function App() {
  const [values, setValues] = useState(INITIAL_FORM_VALUES);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [lastGenerated, setLastGenerated] = useState(null);
  const [apiError, setApiError] = useState(null);

  useEffect(() => { }, []);

  const handleChange = useCallback((field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }, []);

  const handleGenerate = useCallback(async () => {
    const validation = validateForm(values);

    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setErrors({});
    setApiError(null);
    setLoading(true);

    const startedAt = performance.now();

    try {
      const rows = await fetchTelemetryData(values);
      const elapsed = (performance.now() - startedAt).toFixed(0);

      setTableData(rows);
      setLastGenerated({ count: rows.length, elapsed });
    } catch (error) {
      setApiError("Failed to connect to API");
      setTableData([]);
    } finally {
      setLoading(false);
    }
  }, [values]);

  const handleReset = useCallback(() => {
    setValues(INITIAL_FORM_VALUES);
    setErrors({});
    setTableData([]);
    setLastGenerated(null);
    setApiError(null);
  }, []);

  const handleDownloadCSV = useCallback(() => {
    const timestamp = new Date()
      .toISOString()
      .replace(/[:.]/g, "-")
      .substring(0, 16);

    exportToCSV(tableData, `telemetry_${timestamp}.csv`);
  }, [tableData]);

  const handleDownloadExcel = useCallback(() => {
    const timestamp = new Date()
      .toISOString()
      .replace(/[:.]/g, "-")
      .substring(0, 16);

    const columnMap = Object.fromEntries(
      TELEMETRY_COLUMNS.map((col) => [col.key, col.label])
    );

    exportToExcel(tableData, `telemetry_${timestamp}`, columnMap);
  }, [tableData]);

  const faultRecords = tableData.filter(
    (row) => row.CFLTBIT && String(row.CFLTBIT) !== "0"
  ).length;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f1f5f9",
        overflowX: "hidden", // FIX HEADER SHIFT
      }}
    >
      {/* MAIN */}
      <Box
        sx={{
          width: "100%",
          maxWidth: "1400px", // professional width control
          mx: "auto",
          px: { xs: 2, sm: 3, md: 4 },
          py: 4,
        }}
      >
        <Stack spacing={3}>
          {/* FORM + SIDE */}
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <FormCard
                values={values}
                onChange={handleChange}
                onGenerate={handleGenerate}
                onReset={handleReset}
                loading={loading}
                errors={errors}
                lastGenerated={lastGenerated}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <Box sx={{ position: "sticky", top: 80 }}>
                <Stack spacing={2}>
                  {/* API Fields */}
                  {/* <Paper sx={{ p: 2, borderRadius: 2 }}>
                    <Typography variant="caption">
                      API Fields
                    </Typography>

                    <Stack
                      spacing={1}
                      mt={3}
                      sx={{
                        maxHeight: 288,
                        overflowY: "auto",
                        fontSize: 10,
                      }}
                    >
                      {FIELD_REFERENCE_ITEMS.map((f) => (
                        <Stack
                          key={f.key}
                          direction="row"
                          justifyContent="space-between"
                        >
                          <Typography fontFamily="monospace">
                            {f.key}
                          </Typography>
                          <Typography>{f.desc}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </Paper> */}

                  <Paper sx={{ p: 2, borderRadius: 2 }}>
                    <Typography variant="caption">
                      API Fields
                    </Typography>

                    <Box
                      sx={{
                        maxHeight: 310.8,
                        overflowY: "auto",

                        "&::-webkit-scrollbar": {
                          width: "8px",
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
                      <Stack spacing={1} mt={2} fontSize={10}>
                        {FIELD_REFERENCE_ITEMS.map((f) => (
                          <Stack
                            key={f.key}
                            direction="row"
                            justifyContent="space-between"
                          >
                            <Typography fontFamily="monospace">
                              {f.key}
                            </Typography>
                            <Typography>{f.desc}</Typography>
                          </Stack>
                        ))}
                      </Stack>
                    </Box>
                  </Paper>

                  {/* REQUEST PREVIEW */}
                  <Paper sx={{ p: 2, borderRadius: 2 }}>
                    <Typography variant="caption">
                      Request Preview
                    </Typography>

                    <Box
                      component="pre"
                      sx={{
                        fontSize: 13,
                        bgcolor: "#f8fafc",
                        p: 1,
                        borderRadius: 1,
                        maxHeight: 210,
                        overflow: "auto",
                      }}
                    >
                      {`POST /generate
{
  "imei": "${values.imei || ""}",
  "serialNumber": "${values.serialNumber || ""}",
  "totalEnergy": "${values.totalEnergy || ""}",
  "totalRunHours": "${values.totalRunHours || ""}",
  "totalWaterDischarge": "${values.totalWaterDischarge || ""}",
  "hp": "${values.hp || "<select>"}",
  "deviceType": "${values.deviceType || "<select>"}",
  "fromDate": "${values.fromDate || "YYYY-MM-DD"}",
  "toDate": "${values.toDate || "YYYY-MM-DD"}",
  "count": ${values.dataCount || 0}
}`}
                    </Box>
                  </Paper>
                </Stack>
              </Box>
            </Grid>
          </Grid>

          {/* ERROR */}
          {apiError && !loading && (
            <Alert severity="error">{apiError}</Alert>
          )}

          {/*  FIXED TABLE (NO JUMP EVER) */}
          <Box
            sx={{
              minHeight: 520,
              transition: "all 0.25s ease",
            }}
          >
            <DataTable
              data={tableData}
              loading={loading}
              onDownloadCSV={handleDownloadCSV}
              onDownloadExcel={handleDownloadExcel}
            />
          </Box>

          {/* WARNING */}
          {faultRecords > 0 && !loading && (
            <Alert severity="warning">
              {faultRecords} records with fault (CFLTBIT)
            </Alert>
          )}
        </Stack>
      </Box>
    </Box>
  );
}