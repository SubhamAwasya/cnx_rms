import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Avatar,
  Chip,
  Grid,
  Paper,
  Tabs,
  Tab,
  Divider,
} from "@mui/material";
import {
  Email,
  Security,
  Person,
  Lock,
} from "@mui/icons-material";

import { motion, AnimatePresence } from "framer-motion";

import castLogo from "../assets/CastNX-Black-1-svg-2.png";
import silverLogo from "../assets/247.png";

/* ---------------- LOGO LOGIC ---------------- */
const pickLogo = async (setLogoSrc) => {
  const role = (localStorage.getItem("role") || "").toLowerCase();
  const adminType = (localStorage.getItem("adminType") || "").toLowerCase();
  const customerId = localStorage.getItem("customerId");
  const customerName = (localStorage.getItem("customerName") || "").toLowerCase();

  if (role === "customeruser" && customerId) {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || "http://localhost:8003/api"}/customers/basic-list`);
      const json = await res.json();
      const customer = json.data?.find((c) => c.customerId === customerId);

      if (customer?.logo) {
        setLogoSrc(`${import.meta.env.VITE_FILE_BASE_URL || "http://localhost:8003"}/${customer.logo.replace(/\\/g, "/")}`);
      } else {
        setLogoSrc(silverLogo);
      }
    } catch {
      setLogoSrc(silverLogo);
    }
    return;
  }

  if (role === "itadmin") {
    setLogoSrc(castLogo);
    return;
  }

  if (adminType.includes("silver") || customerName.includes("silver")) {
    setLogoSrc(silverLogo);
    return;
  }

  setLogoSrc(castLogo);
};

const ProfilePage = () => {
  const [tabValue, setTabValue] = useState(0);
  const [logoSrc, setLogoSrc] = useState(null);

  const userName = localStorage.getItem("userName") || "User";
  const email = localStorage.getItem("email") || "-";
  const role = localStorage.getItem("role") || "-";

  const avatarLetter = userName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    pickLogo(setLogoSrc);
  }, []);

  /* ---------------- ANIMATION VARIANTS ---------------- */
  const container = {
    hidden: {},
    show: {
      transition: { staggerChildren: 0.12 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 25 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <Box
        sx={{
          minHeight: "85vh",
          background: "linear-gradient(135deg,#dfe9f3 0%,#ffffff 100%)",
          p: { xs: 2, md: 5 },
        }}
      >
        {/* HERO SECTION */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Paper
            sx={{
              p: 4,
              borderRadius: 5,
              mb: 4,
              background:
                "linear-gradient(135deg,#667eea 20%,#764ba2 100%)",
              color: "#fff",
              boxShadow: "0 25px 60px rgba(0,0,0,0.2)",
            }}
          >
            <Grid container spacing={3} alignItems="center">
              <Grid item>
                <Avatar
                  sx={{
                    width: 110,
                    height: 110,
                    fontSize: "2.5rem",
                    background: "rgba(255,255,255,0.2)",
                  }}
                >
                  {avatarLetter}
                </Avatar>
              </Grid>

              <Grid item xs>
                <Typography variant="h4" fontWeight={700}>
                  {userName}
                </Typography>
                <Typography sx={{ opacity: 0.9 }}>
                  {email}
                </Typography>

                <Chip
                  label={role}
                  sx={{
                    mt: 2,
                    background: "rgba(255,255,255,0.2)",
                    color: "#fff",
                  }}
                />
              </Grid>

              {logoSrc && (
                <Grid item>
                  <Box
                    component="img"
                    src={logoSrc}
                    alt="Company Logo"
                    sx={{ height: 40 }}
                  />
                </Grid>
              )}
            </Grid>
          </Paper>
        </motion.div>

        {/* MAIN CARD */}
        <Paper
          sx={{
            p: 4,
            borderRadius: 5,
            boxShadow: "0 15px 40px rgba(0,0,0,0.08)",
            background: "rgba(255,255,255,0.85)",
          }}
        >
          <Tabs
            value={tabValue}
            onChange={(e, v) => setTabValue(v)}
            sx={{
              mb: 4,
              "& .MuiTabs-indicator": {
                backgroundColor: "#667eea",
                height: 3,
              },
            }}
          >
            <Tab icon={<Person />} label="Profile" />
            <Tab icon={<Lock />} label="Security" />
          </Tabs>

          <AnimatePresence mode="wait">
            {/* PROFILE TAB */}
            {tabValue === 0 && (
              <motion.div
                key="profile"
                variants={container}
                initial="hidden"
                animate="show"
                exit={{ opacity: 0, y: -20 }}
              >
                <Grid container spacing={3}>
                  {[
                    { icon: <Person />, title: "Full Name", value: userName },
                    { icon: <Email />, title: "Email Address", value: email },
                    { icon: <Security />, title: "User Role", value: role },
                  ].map((itemData, index) => (
                    <Grid item xs={12} md={4} key={index}>
                      <motion.div variants={item}>
                        <Paper
                          sx={{
                            p: 3,
                            borderRadius: 4,
                            background: "#ffffff",
                            boxShadow:
                              "0 8px 25px rgba(102,126,234,0.15)",
                          }}
                          whileHover={{
                            y: -6,
                            scale: 1.03,
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 2,
                            }}
                          >
                            {itemData.icon}
                            <Box>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
                                {itemData.title}
                              </Typography>
                              <Typography fontWeight={700}>
                                {itemData.value}
                              </Typography>
                            </Box>
                          </Box>
                        </Paper>
                      </motion.div>
                    </Grid>
                  ))}
                </Grid>
              </motion.div>
            )}

            {/* SECURITY TAB */}
            {tabValue === 1 && (
              <motion.div
                key="security"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Typography fontWeight={700} mb={2}>
                  Security Settings
                </Typography>
                <Divider sx={{ mb: 3 }} />
                <Typography color="text.secondary">
                  Password & security configuration is managed
                  centrally by the administrator.
                </Typography>
              </motion.div>
            )}
          </AnimatePresence>
        </Paper>
      </Box>
    </motion.div>
  );
};

export default ProfilePage;