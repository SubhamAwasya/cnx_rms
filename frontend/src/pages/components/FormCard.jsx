import React from "react";
import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Button,
  Stack,
  Chip,
} from "@mui/material";
import AutorenewIcon from '@mui/icons-material/Autorenew';


import {
  DEVICE_OPTIONS,
  HP_OPTIONS,
} from "../../utility/telemetry";

export function FormCard({
  values,
  onChange,
  onGenerate,
  onReset,
  loading,
  errors,
  lastGenerated,
}) {
  const isDateRange = Boolean(
    values.fromDate && values.toDate && values.fromDate !== values.toDate
  );

  const requiresDataCount =
    !values.toDate || values.fromDate === values.toDate;

  const hasValidDataCount =
    !requiresDataCount || Number(values.dataCount) > 0;

  const hasValidDateRange =
    !values.toDate || values.fromDate <= values.toDate;

  const isFormValid = Boolean(
    values.hp &&
    values.deviceType &&
    values.fromDate &&
    hasValidDateRange &&
    hasValidDataCount
  );

  return (
    <Paper
      elevation={1}
      sx={{
        borderRadius: 3,
        overflow: "hidden",
        border: "1px solid #e2e8f0",
      }}
    >
      {/* HEADER */}
      <Box
        sx={{
          px: 3,
          py: 2,
          borderBottom: "1px solid #e2e8f0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Stack direction="row" spacing={2} alignItems="center">
          <Box
            sx={{
              p: 1.5,
              borderRadius: 3,
              background:
                "linear-gradient(135deg,#667eea,#764ba2)",
              color: "#fff",
            }}
          >
            <AutorenewIcon sx={{
              animation: "spin 1s linear infinite",
              "@keyframes spin": {
                "0%": {
                  transform: "rotate(0deg)",
                },
                "100%": {
                  transform: "rotate(360deg)",
                },
              },
            }} />


          </Box>

          <Box>
            <Typography fontSize={14} fontWeight={600}>
              Generation Parameters
            </Typography>
            <Typography fontSize={12} color="text.secondary">
              Configure device and time range
            </Typography>
          </Box>
        </Stack>

        {lastGenerated && (
          <Chip
            label={`${lastGenerated.count} rows · ${lastGenerated.elapsed}ms`}
            size="small"
            sx={{
              bgcolor: "#ecfdf5",
              color: "#059669",
              border: "1px solid #a7f3d0",
              fontFamily: "monospace",
              display: { xs: "none", sm: "flex" },
            }}
          />
        )}
      </Box>

      {/* BODY */}
      <Box sx={{ p: 3 }}>
        {/* DEVICE CONFIG */}
        <Box mb={3}>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 600,
              letterSpacing: 1,
              textTransform: "uppercase",
              color: "#374151",
              mb: 2,
              display: "block",
            }}
          >
            Device Configuration
          </Typography>

          <Grid container spacing={2}>
            {/* IMEI */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="IMEI"
                value={values.imei}
                onChange={(e) => onChange("imei", e.target.value)}
              />
            </Grid>

            {/* SERIAL */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Serial Number"
                value={values.serialNumber}
                onChange={(e) =>
                  onChange("serialNumber", e.target.value)
                }
              />
            </Grid>

            {/* WATER */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Total Water Discharge"
                value={values.totalWaterDischarge}
                onChange={(e) =>
                  onChange("totalWaterDischarge", e.target.value)
                }
              />
            </Grid>

            {/* RUN HOURS */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Total Run Hours"
                value={values.totalRunHours}
                onChange={(e) =>
                  onChange("totalRunHours", e.target.value)
                }
              />
            </Grid>

            {/* ENERGY */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Total Energy"
                value={values.totalEnergy}
                onChange={(e) =>
                  onChange("totalEnergy", e.target.value)
                }
              />
            </Grid>

            {/* HP */}
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="HP Rating"
                value={values.hp}
                onChange={(e) => onChange("hp", e.target.value)}
                error={!!errors.hp}
                helperText={errors.hp}
              >
                {HP_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* DEVICE TYPE */}
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Device Type"
                value={values.deviceType}
                onChange={(e) =>
                  onChange("deviceType", e.target.value)
                }
                error={!!errors.deviceType}
                helperText={errors.deviceType}
              >
                {DEVICE_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
        </Box>

        {/* DATE RANGE */}
        <Box mb={3}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="date"
                label="From Date"
                InputLabelProps={{ shrink: true }}
                value={values.fromDate}
                onChange={(e) =>
                  onChange("fromDate", e.target.value)
                }
                error={!!errors.fromDate}
                helperText={errors.fromDate}
                inputProps={{
                  max: values.toDate || undefined,
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="date"
                label="To Date"
                InputLabelProps={{ shrink: true }}
                value={values.toDate}
                onChange={(e) =>
                  onChange("toDate", e.target.value)
                }
                error={!!errors.toDate}
                helperText={errors.toDate}
                inputProps={{
                  min: values.fromDate || undefined,
                }}
              />
            </Grid>
          </Grid>
        </Box>

        {/* RECORD COUNT */}
        <Box>
          <TextField
            fullWidth
            type="number"
            label="Record Count"
            value={values.dataCount}
            onChange={(e) =>
              onChange("dataCount", e.target.value)
            }
            placeholder="e.g. 1000"
            error={!!errors.dataCount}
            helperText={errors.dataCount}
            disabled={isDateRange}
            inputProps={{ min: 1, max: 100000 }}
          />
        </Box>
      </Box>

      {/* FOOTER */}
      <Box
        sx={{
          px: 3,
          py: 2,
          borderTop: "1px solid #e2e8f0",
          bgcolor: "#f8fafc",
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <Button
          variant="outlined"
          onClick={onReset}
          disabled={loading}
        >
          Reset
        </Button>

        <Button
          variant="contained"
          onClick={onGenerate}
          disabled={!isFormValid}
        >
          {loading ? "Generating..." : "Generate Data"}
        </Button>
      </Box>
    </Paper>
  );
}