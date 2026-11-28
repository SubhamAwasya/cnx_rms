import React from 'react';
import {
    Box,
    Container,
    Grid,
    Typography,
    Link,
    IconButton,
    Divider,
    Stack
} from '@mui/material';
import {
    Facebook,
    Twitter,
    LinkedIn,
    GitHub,
    Sensors,
    LocationOn,
    Email,
    Phone
} from '@mui/icons-material';
import castLogo from '../../assets/CastNX-Black-1-svg-2.png';
import { motion } from 'framer-motion';

const Footer = () => {
    const socialLinks = [
        { icon: <Facebook />, color: '#3b5998', href: "#" },
        { icon: <Twitter />, color: '#1DA1F2', href: "#" },
        { icon: <LinkedIn />, color: '#0077B5', href: "https://www.linkedin.com/company/castnx/" },
    ];

    const solutions = [
        "Smart Monitoring",
        "Industrial IoT",
        "Energy Management",
        "Fleet Tracking"
    ];

    return (
        <Box component="footer" sx={{
            backgroundColor: '#0d1117',
            color: '#ffffff',
            py: 8,
            borderTop: '1px solid rgba(0, 150, 255, 0.1)',
            backgroundImage: 'linear-gradient(to bottom, rgba(13,17,23,0.95), rgba(13,17,23,1))'
        }}>
            <Container maxWidth="lg">
                <Grid container spacing={6}>
                    {/* Logo & About */}
                    <Grid item xs={12} sm={6} md={3}>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            viewport={{ once: true }}
                        >
                            <Box display="flex" alignItems="center" mb={2}>
                                <Sensors sx={{
                                    color: '#00e676',
                                    mr: 1.5,
                                    fontSize: '2rem',
                                    filter: 'drop-shadow(0 0 8px rgba(0, 230, 118, 0.3))'
                                }} />
                                <Typography variant="h6" sx={{
                                    fontWeight: 700,
                                    letterSpacing: '0.5px',
                                    background: 'linear-gradient(90deg, #00e676, #00bcd4)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent'
                                }}>
                                    IoT Tech Solutions
                                </Typography>
                            </Box>
                            <Typography variant="body2" sx={{
                                lineHeight: 1.7,
                                color: 'rgba(255,255,255,0.7)'
                            }}>
                                Enabling smart devices to transform the way industries operate with cutting-edge IoT solutions.
                            </Typography>
                        </motion.div>
                    </Grid>

                    {/* Solutions Links */}
                    <Grid item xs={12} sm={6} md={3}>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            viewport={{ once: true }}
                        >
                            <Typography variant="h6" gutterBottom sx={{
                                fontWeight: 600,
                                mb: 2,
                                color: '#ffffff',
                                position: 'relative',
                                '&:after': {
                                    content: '""',
                                    position: 'absolute',
                                    bottom: -8,
                                    left: 0,
                                    width: '40px',
                                    height: '2px',
                                    background: 'linear-gradient(90deg, #00e676, transparent)'
                                }
                            }}>
                                Solutions
                            </Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                {solutions.map((solution, index) => (
                                    <motion.div
                                        key={solution}
                                        whileHover={{ x: 5 }}
                                        transition={{ type: 'spring', stiffness: 300 }}
                                    >
                                        <Link
                                            href="#"
                                            color="inherit"
                                            underline="none"
                                            sx={{
                                                color: 'rgba(255,255,255,0.7)',
                                                transition: 'all 0.3s ease',
                                                '&:hover': {
                                                    color: '#00e676',
                                                    textShadow: '0 0 8px rgba(0, 230, 118, 0.3)'
                                                }
                                            }}
                                        >
                                            {solution}
                                        </Link>
                                    </motion.div>
                                ))}
                            </Box>
                        </motion.div>
                    </Grid>

                    {/* Contact Info */}
                    <Grid item xs={12} sm={6} md={3}>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            viewport={{ once: true }}
                        >
                            <Typography variant="h6" gutterBottom sx={{
                                fontWeight: 600,
                                mb: 2,
                                color: '#ffffff',
                                position: 'relative',
                                '&:after': {
                                    content: '""',
                                    position: 'absolute',
                                    bottom: -8,
                                    left: 0,
                                    width: '40px',
                                    height: '2px',
                                    background: 'linear-gradient(90deg, #f50057, transparent)'
                                }
                            }}>
                                Contact
                            </Typography>
                            <Stack spacing={2}>
                                <Stack direction="row" alignItems="center" spacing={1.5}>
                                    <Email sx={{
                                        color: '#f50057',
                                        fontSize: '1.2rem'
                                    }} />
                                    <Typography variant="body2" sx={{
                                        color: 'rgba(255,255,255,0.7)'
                                    }}>
                                        castnx@iottech.com
                                    </Typography>
                                </Stack>
                                <Stack direction="row" alignItems="center" spacing={1.5}>
                                    <Phone sx={{
                                        color: '#2196f3',
                                        fontSize: '1.2rem'
                                    }} />
                                    <Typography variant="body2" sx={{
                                        color: 'rgba(255,255,255,0.7)'
                                    }}>
                                        +1 800 123 4567
                                    </Typography>
                                </Stack>
                                <Stack direction="row" alignItems="center" spacing={1.5}>
                                    <LocationOn sx={{
                                        color: '#ff9800',
                                        fontSize: '1.2rem'
                                    }} />
                                    <Typography variant="body2" sx={{
                                        color: 'rgba(255,255,255,0.7)'
                                    }}>
                                        Indore, INDIA
                                    </Typography>
                                </Stack>
                            </Stack>
                        </motion.div>
                    </Grid>

                    {/* Social Media Icons */}
                    <Grid item xs={12} sm={6} md={3}>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                            viewport={{ once: true }}
                        >
                            <Typography variant="h6" gutterBottom sx={{
                                fontWeight: 600,
                                mb: 2,
                                color: '#ffffff',
                                position: 'relative',
                                '&:after': {
                                    content: '""',
                                    position: 'absolute',
                                    bottom: -8,
                                    left: 0,
                                    width: '40px',
                                    height: '2px',
                                    background: 'linear-gradient(90deg, #1DA1F2, transparent)'
                                }
                            }}>
                                Connect With Us
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                {socialLinks.map((social, index) => (
                                    <motion.div
                                        key={index}
                                        whileHover={{ y: -5 }}
                                        whileTap={{ scale: 0.9 }}
                                    >
                                        <IconButton
                                            target="_blank"
                                            href={social.href}
                                            aria-label="Social link"
                                            sx={{
                                                color: social.color,
                                                backgroundColor: 'rgba(255,255,255,0.1)',
                                                transition: 'all 0.3s ease',
                                                '&:hover': {
                                                    backgroundColor: 'rgba(255,255,255,0.2)',
                                                    transform: 'translateY(-3px)',
                                                    boxShadow: `0 4px 12px ${social.color}40`
                                                }
                                            }}
                                        >
                                            {social.icon}
                                        </IconButton>
                                    </motion.div>
                                ))}
                            </Box>
                        </motion.div>
                    </Grid>
                </Grid>

                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    viewport={{ once: true }}
                >
                    <Divider sx={{
                        backgroundColor: 'rgba(0, 150, 255, 0.2)',
                        my: 6,
                        height: '1px'
                    }} />
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                    viewport={{ once: true }}
                >
                    <Box sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 1
                    }}>
                        <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1
                        }}>
                            <img
                                src={castLogo}
                                alt="CastNX"
                                style={{
                                    height: '18px',
                                    filter: 'drop-shadow(0 0 8px rgba(0, 150, 255, 0.5))'
                                }}
                            />
                            <Typography variant="body2" sx={{
                                color: 'rgba(255,255,255,0.7)',
                                fontWeight: 500,
                                letterSpacing: '0.5px'
                            }}>
                                © {new Date().getFullYear()} CAST NX PVT. LTD.
                            </Typography>
                        </Box>
                        <Typography variant="caption" sx={{
                            color: 'rgba(255,255,255,0.5)',
                            textAlign: 'center'
                        }}>
                            All rights reserved.
                        </Typography>
                    </Box>
                </motion.div>
            </Container>
        </Box>
    );
};

export default Footer;