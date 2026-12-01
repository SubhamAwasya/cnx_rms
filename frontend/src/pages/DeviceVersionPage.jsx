import React, { useEffect, useState } from "react";
import axios from "axios";
import {
    Box,
    Typography,
    Paper,
    TextField,
    Button,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    IconButton,
    CircularProgress,
    Pagination,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Grid
} from "@mui/material";

import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CloudSyncIcon from '@mui/icons-material/CloudSync';
import CloseIcon from "@mui/icons-material/Close";

export default function DeviceVersionPage() {
    const [deviceType, setDeviceType] = useState("");
    const [latestVersion, setLatestVersion] = useState("");
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);

    const [page, setPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [search, setSearch] = useState("");

    const [editId, setEditId] = useState(null);
    const [editData, setEditData] = useState({
        deviceType: "",
        latestVersion: "",
    });

    const baseURL = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8003/api"}/device-version`;

    /* ---------- FETCH ---------- */
    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${baseURL}/list`);
            setItems(res.data.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    /* ---------- SAVE ---------- */
    const handleSave = async () => {
        if (!deviceType || !latestVersion) {
            alert("Fill all fields");
            return;
        }

        await axios.post(`${baseURL}/save`, {
            deviceType,
            latestVersion,
        });

        setDeviceType("");
        setLatestVersion("");
        fetchData();
    };

    /* ---------- DELETE ---------- */
    const handleDelete = async (id) => {
        await axios.delete(`${baseURL}/${id}`);
        fetchData();
    };

    /* ---------- EDIT ---------- */
    const handleEdit = (item) => {
        setEditId(item._id);
        setEditData(item);
    };

    const handleUpdate = async () => {
        await axios.post(`${baseURL}/save`, editData);
        setEditId(null);
        fetchData();
    };

    /* ---------- SEARCH FILTER ---------- */
    const filtered = items.filter((it) => {
        const term = search.toLowerCase();
        return (
            it.deviceType?.toLowerCase().includes(term) ||
            it.latestVersion?.toLowerCase().includes(term)
        );
    });

    /* ---------- PAGINATION ---------- */
    const paginatedData = filtered.slice(
        (page - 1) * rowsPerPage,
        page * rowsPerPage
    );

    return (
        <Box
            sx={{
                minHeight: "100vh",
                background:
                    "linear-gradient(135deg, #eef2f3 0%, #dfe9f3 100%)",
                p: { xs: 2, md: 4 },
            }}
        >
            {/* HEADER */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 4 }}>
                <Box
                    sx={{
                        p: 1.5,
                        borderRadius: 3,
                        background:
                            "linear-gradient(135deg,#667eea,#764ba2)",
                        color: "#fff",
                    }}
                >
                    <CloudSyncIcon />
                </Box>

                <Box>
                    <Typography variant="h5" fontWeight={700}>
                        FOTA Version Management
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Manage FOTA versions for devices
                    </Typography>
                </Box>
            </Box>

            {/* SUMMARY */}
            <Grid container spacing={3} mb={4}>
                {[
                    { label: "Total Records", value: filtered.length },
                    { label: "Page", value: page },
                    { label: "Rows/Page", value: rowsPerPage },
                ].map((item, i) => (
                    <Grid item xs={12} md={4} key={i}>
                        <Paper
                            sx={{
                                p: 3,
                                borderRadius: 3,
                                background:
                                    "linear-gradient(135deg,#667eea,#764ba2)",
                                color: "#fff",
                                boxShadow:
                                    "0 8px 25px rgba(102,126,234,0.3)",
                            }}
                        >
                            <Typography variant="body2">
                                {item.label}
                            </Typography>
                            <Typography variant="h5" fontWeight={700}>
                                {item.value}
                            </Typography>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            {/* FORM + SEARCH */}
            <Paper sx={cardStyle}>
                <Grid container spacing={2}>
                    {/* SEARCH BAR (FULL WIDTH, CLEAN) */}
                    <Grid item xs={12} md={3}>
                        <Box sx={{ position: "relative" }}>
                            <TextField
                                fullWidth
                                placeholder="Search device or version..."
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setPage(1);
                                }}
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        borderRadius: "5px",
                                        background: "#fff",
                                    },
                                }}
                            />
                        </Box>
                    </Grid>
                    {/* INPUTS + ADD BUTTON */}
                    <Grid item xs={12} md={2.5}>
                        <TextField
                            label="Device Type"
                            fullWidth
                            value={deviceType}
                            onChange={(e) => setDeviceType(e.target.value)}
                        />
                    </Grid>

                    <Grid item xs={12} md={2.5}>
                        <TextField
                            label="Latest Version"
                            fullWidth
                            value={latestVersion}
                            onChange={(e) => setLatestVersion(e.target.value)}
                        />
                    </Grid>

                    <Grid item xs={12} md={1.5}>
                        <Button
                            fullWidth
                            onClick={handleSave}
                            sx={{
                                height: "56px",
                                borderRadius: 2,
                                fontWeight: 700,
                                textTransform: "none",
                                background:
                                    "linear-gradient(135deg,#667eea,#764ba2)",
                                color: "#fff",
                                boxShadow:
                                    "0 6px 20px rgba(102,126,234,0.4)",
                                "&:hover": {
                                    transform: "translateY(-1px)",
                                },
                            }}
                        >
                            ADD Version
                        </Button>
                    </Grid>
                </Grid>
            </Paper>

            {/* TABLE */}
            <Paper sx={tableCard}>
                {loading ? (
                    <Box sx={{ textAlign: "center", py: 5 }}>
                        <CircularProgress />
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
                            <Table stickyHeader>
                                <TableHead>
                                    <TableRow>
                                        {["S.No", "Device Type", "Latest Version", "Actions"].map(
                                            (h) => (
                                                <TableCell key={h} sx={th}>
                                                    {h}
                                                </TableCell>
                                            )
                                        )}
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {paginatedData.map((it, i) => (
                                        <TableRow key={it._id} sx={row}>
                                            <TableCell>
                                                {(page - 1) * rowsPerPage + i + 1}.
                                            </TableCell>

                                            <TableCell>
                                                {editId === it._id ? (
                                                    <TextField
                                                        value={editData.deviceType}
                                                        onChange={(e) =>
                                                            setEditData({
                                                                ...editData,
                                                                deviceType: e.target.value,
                                                            })
                                                        }
                                                        size="small"
                                                    />
                                                ) : (
                                                    it.deviceType
                                                )}
                                            </TableCell>

                                            <TableCell sx={version}>
                                                {editId === it._id ? (
                                                    <TextField
                                                        value={editData.latestVersion}
                                                        onChange={(e) =>
                                                            setEditData({
                                                                ...editData,
                                                                latestVersion: e.target.value,
                                                            })
                                                        }
                                                        size="small"
                                                    />
                                                ) : (
                                                    it.latestVersion
                                                )}
                                            </TableCell>

                                            <TableCell>
                                                {editId === it._id ? (
                                                    <>
                                                        <IconButton
                                                            onClick={handleUpdate}
                                                            sx={{ color: "#4caf50" }}
                                                        >
                                                            <SaveIcon />
                                                        </IconButton>
                                                        <IconButton
                                                            onClick={() => setEditId(null)}
                                                            sx={{ color: "#ff9800" }}
                                                        >
                                                            <CloseIcon />
                                                        </IconButton>
                                                    </>
                                                ) : (
                                                    <>
                                                        <IconButton
                                                            onClick={() => handleEdit(it)}
                                                            sx={{ color: "#1976d2" }}
                                                        >
                                                            <EditIcon />
                                                        </IconButton>
                                                        {/* <IconButton
                                                            onClick={() =>
                                                                handleDelete(it._id)
                                                            }
                                                            sx={{ color: "#f44336" }}
                                                        >
                                                            <DeleteIcon />
                                                        </IconButton> */}
                                                    </>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Box>

                        {/* PAGINATION */}
                        <Box sx={paginationBox}>
                            <FormControl size="small">
                                <InputLabel>Rows</InputLabel>
                                <Select
                                    value={rowsPerPage}
                                    label="Rows"
                                    onChange={(e) => {
                                        setRowsPerPage(Number(e.target.value));
                                        setPage(1);
                                    }}
                                >
                                    {[10, 25, 50].map((v) => (
                                        <MenuItem key={v} value={v}>
                                            {v}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            <Pagination
                                count={Math.ceil(
                                    filtered.length / rowsPerPage
                                )}
                                page={page}
                                onChange={(e, v) => setPage(v)}
                                color="primary"
                            />
                        </Box>
                    </>
                )}
            </Paper>
        </Box>
    );
}

/* ---------- STYLES ---------- */

const cardStyle = {
    p: 3,
    mb: 3,
    borderRadius: 3,
    background: "#fff",
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
};

const tableCard = {
    borderRadius: 3,
    overflow: "hidden",
    boxShadow: "0 15px 40px rgba(0,0,0,0.08)",
};

const scrollStyle = {
    maxHeight: 450,
    overflow: "auto",
};

const paginationBox = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    p: 2,
};

const saveBtn = {
    textTransform: "none",
    borderRadius: 2,
    background: "linear-gradient(135deg,#667eea,#764ba2)",
    color: "#fff",
};

const th = {
    fontWeight: 700,
    backgroundColor: "#f4f6fb",
};

const row = {
    "&:hover": { backgroundColor: "#f3f5ff" },
};

const version = {
    color: "#667eea",
    fontWeight: 600,
};


