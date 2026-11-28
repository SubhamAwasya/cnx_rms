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
    CircularProgress,
    Pagination,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Button,
    TextField,
    Chip,
} from "@mui/material";
import { SaveAlt } from "@mui/icons-material";
import BrowserUpdatedIcon from "@mui/icons-material/BrowserUpdated";

export default function ZeroVersionDevices() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [search, setSearch] = useState("");

    const token = localStorage.getItem("authToken");

    const baseURL =
        import.meta.env.VITE_APP_DEVSERVER === "true"
            ? "https://rms.castnx.com/api"
            : "http://localhost:8003/api";

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await axios.get(
                `${baseURL}/ota/zero-version/list`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setItems(res.data?.data || []);
        } catch (err) {
            console.error("Fetch error", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Filter items based on search input
    const filtered = items.filter(item =>
        item.imei?.toLowerCase().includes(search.toLowerCase()) ||
        item.version?.toLowerCase().includes(search.toLowerCase())
    );


    const paginated = filtered.slice(
        (page - 1) * rowsPerPage,
        page * rowsPerPage
    );
    const handleExport = () => {
        if (!paginated.length) {
            alert("No data to export");
            return;
        }

        const formattedData = paginated.map((it, idx) => ({
            "S.No": (page - 1) * rowsPerPage + idx + 1,
            IMEI: it.imei,
            Version: it.version,
            "Last Seen": it.lastSeen
                ? new Date(it.lastSeen).toLocaleString()
                : "-",
        }));

        const ws = XLSX.utils.json_to_sheet(formattedData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Zero Version Devices");

        XLSX.writeFile(wb, `zero_version_devices_page_${page}.xlsx`);
    };

    return (
        <Box
            sx={{
                minHeight: "84.7vh",
                background:
                    "linear-gradient(135deg,#eef2f3 0%,#dfe9f3 100%)",
                p: { xs: 2, md: 5 },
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
                    mb: 2,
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
                            background:
                                "linear-gradient(135deg,#667eea,#764ba2)",
                            color: "#fff",
                        }}
                    >
                        <BrowserUpdatedIcon />
                    </Box>

                    <Box>
                        <Typography variant="h5" fontWeight={700}>
                            Zero Version Devices
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {items.length} devices found
                        </Typography>
                    </Box>
                </Box>

                <TextField
                    label="Search IMEI or Version"
                    variant="outlined"
                    size="small"
                    fullWidth={false}
                    sx={{ width: 300}}
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                    }}
                />

                <Button
                    variant="contained"
                    startIcon={<SaveAlt />}
                    onClick={handleExport}
                    sx={{
                        background:
                            "linear-gradient(135deg,#667eea,#764ba2)",
                    }}
                >
                    Export
                </Button>

            </Box>

            {/* TABLE CARD */}
            <Paper
                sx={{
                    borderRadius: 2,
                    overflow: "hidden",
                    boxShadow: "0 20px 50px rgba(0,0,0,0.08)",
                    display: "flex",
                    flexDirection: "column",
                    height: "70vh",
                }}
            >
                {loading ? (
                    <Box sx={{ textAlign: "center", py: 8 }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <>
                        {/* Scrollable Rows */}
                        <Box sx={{
                            maxHeight: "74vh",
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
                                    <TableRow sx={{ backgroundColor: "#f8fafc" }}>
                                        {["S.No", "IMEI", "Version", "Last Seen"].map((h) => (
                                            <TableCell
                                                key={h}
                                                sx={{
                                                    fontWeight: 700,
                                                    textTransform: "uppercase",
                                                    fontSize: "0.8rem",
                                                    letterSpacing: 1,
                                                    backgroundColor: "#f8fafc",
                                                }}
                                            >
                                                {h}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {paginated.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={4} align="center">
                                                No devices found
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        paginated.map((it, idx) => (
                                            <TableRow
                                                key={it.imei}
                                                hover
                                                sx={{
                                                    transition: "0.2s",
                                                    "&:hover": {
                                                        backgroundColor: "#f1f5f9",
                                                    },
                                                }}
                                            >
                                                <TableCell sx={{ fontWeight: 600 }}>
                                                    {(page - 1) * rowsPerPage + idx + 1}
                                                </TableCell>

                                                <TableCell>
                                                    <Chip
                                                        label={it.imei}
                                                        sx={{
                                                            fontWeight: 600,
                                                            backgroundColor: "#e2e8fdd5",
                                                            color: "#5448fd",
                                                        }}
                                                    />
                                                </TableCell>

                                                <TableCell>
                                                    <Box
                                                        sx={{
                                                            display: "inline-block",
                                                            px: 2,
                                                            py: 0.5,
                                                            borderRadius: 5,
                                                            fontSize: "0.75rem",
                                                            fontWeight: 600,
                                                            background:
                                                                // "linear-gradient(135deg,#84c55e,#16a34b)",
                                                                "linear-gradient(135deg, #00c6fb, #005bea)",
                                                            color: "#fff",
                                                        }}
                                                    >
                                                        {it.version}
                                                    </Box>
                                                </TableCell>

                                                <TableCell sx={{ color: "#64748b" }}>
                                                    {it.lastSeen
                                                        ? new Date(it.lastSeen).toLocaleString()
                                                        : "-"}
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
                                count={Math.ceil(items.length / rowsPerPage)}
                                page={page}
                                onChange={(e, val) => setPage(val)}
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


