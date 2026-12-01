import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  Chip,
  Divider,
  CircularProgress,
} from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import DocumentScannerIcon from "@mui/icons-material/DocumentScanner";
import AutorenewIcon from '@mui/icons-material/Autorenew';
import axios from "axios";

import { useNavigate } from "react-router-dom";


const ExcelUploadTPS = () => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [message, setMessage] = useState("");
  const [stats, setStats] = useState({});
  const navigate = useNavigate();
  /* ================= SAME LOGIC ================= */

  const handleExcelUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validNameRegex = /^EXCEL_\d+\.(xls|xlsx)$/;

    if (!validNameRegex.test(file.name)) {
      setStatus("error");
      setMessage(
        "Invalid file name. File must be like EXCEL_1, EXCEL_10, EXCEL_25."
      );
      return;
    }

    setLoading(true);
    setStatus(null);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8003/api"}/excel/upload`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setStatus("success");
      setMessage(
        "Excel uploaded successfully. Device can now fetch data."
      );
    } catch (err) {
      console.error(err);
      setStatus("error");
      setMessage("Excel upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8003/api"}/excel/stats`
        );
        setStats(res.data?.data || {});
      } catch (err) {
        console.error("Stats fetch failed", err);
      }
    };
    // INITIAL LOAD
    fetchStats();
    // LIVE UPDATE
    const timer = setInterval(fetchStats, 2000);
    return () => clearInterval(timer);
  }, []);

  /* ================= UI ================= */

  return (
    <Box
      sx={{
        minHeight: "88vh",
        background:
          "linear-gradient(135deg,#eef2f3 0%,#dfe9f3 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 3,
      }}
    >
      <Paper
        sx={{
          width: "100%",
          maxWidth: 730,
          borderRadius: 4,
          overflow: "hidden",
          boxShadow: "0 25px 60px rgba(0,0,0,0.1)",
        }}
      >
        {/* HEADER */}
        <Box
          sx={{
            background:
              "linear-gradient(135deg,#667eea,#764ba2)",
            color: "#fff",
            p: 3,
            display: "flex",
            alignItems: "center",
            gap: 2,
          }}
        >
          <DocumentScannerIcon />

          <Box>
            <Typography variant="h6" fontWeight={600}>
              Excel Upload
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              Upload device configuration Excel file
            </Typography>
          </Box>
        </Box>

        {/* BODY */}
        <Box sx={{ p: 4 }}>
          <Divider sx={{ mb: 3 }} />

          <Typography
            variant="body2"
            sx={{ color: "text.secondary", mb: 2 }}
          >
            Upload the Excel file in the required format.
          </Typography>

          <Chip
            label="Allowed format: EXCEL_1, EXCEL_10, EXCEL_25 (.xls / .xlsx)"
            size="small"
            sx={{
              mb: 3,
              bgcolor: "#fff3e0",
              color: "#d84315",
              fontWeight: 500,
            }}
          />
          <br />
          <Button
            component="label"
            variant="outlined"
            startIcon={<UploadFileIcon />}
            disabled={loading}
            sx={{
              borderRadius: 2,
              px: 3,
            }}
          >
            Select Excel File
            <input
              hidden
              type="file"
              accept=".xlsx,.xls"
              onChange={handleExcelUpload}
            />
          </Button>

          {/* <Button
            onClick={() => navigate("/generate")}
            variant="outlined"
            startIcon={
              <AutorenewIcon
                sx={{
                  animation: "spin 1s linear infinite",
                  "@keyframes spin": {
                    "0%": {
                      transform: "rotate(0deg)",
                    },
                    "100%": {
                      transform: "rotate(360deg)",
                    },
                  },
                }}
              />
            }
            sx={{
              borderRadius: 2,
              px: 3,
              ml: 2,
              textDecoration: "none",
            }}
          >
            Generate Data
          </Button> */}

          <Button
            href="https://telemetry-exporter.vercel.app/"
            target="_blank"
          >
          </Button>

          {loading && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                mt: 3,
              }}
            >
              <CircularProgress size={20} />
              <Typography variant="body2">
                Uploading...
              </Typography>
            </Box>
          )}

          {status && (
            <Box sx={{ mt: 3 }}>
              <Chip
                label={message}
                color={
                  status === "success"
                    ? "success"
                    : "error"
                }
              />
            </Box>
          )}
          <Typography
            variant="subtitle2"
            sx={{
              color: "text.secondary",
              fontWeight: 700,
              mt: 2
            }}
          >
            Excel Hit Counts
          </Typography>
          <Box sx={{ mt: 2, display: "flex", gap: 2, width: '100%' }}>
            {Object.keys(stats).length === 0 ? (
              <Typography
                variant="body2"
                sx={{ color: "text.secondary" }}
              >
                No Excel Uploaded
              </Typography>
            ) : (
              Object.entries(stats).map(([key, value]) => (
                <Box
                  key={key}
                  sx={{
                    p: 1.2,
                    mb: 1,
                    borderRadius: 1,
                    bgcolor: "#ffffff",
                    border: "1px solid rgba(25, 118, 210, 0.58)"
                  }}
                >
                  <Typography sx={{ color: "rgba(0, 68, 255, 0.9)", fontWeight: 700 }}>
                    {key}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary" }}
                  >
                    Current Hit : {value.hitCount}
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary" }}
                  >
                    Current Row : {value.pointer}
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary" }}
                  >
                    Remaining Rows : {value.remainingRows}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color:
                        value.status === "COMPLETED"
                          ? "#4caf50"
                          : "#ff9800",
                      fontWeight: 700
                    }}
                  >
                    Status : {value.status}
                  </Typography>
                </Box>
              ))
            )}
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default ExcelUploadTPS;




















