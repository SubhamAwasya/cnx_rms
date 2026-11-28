import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  IconButton,
  Tooltip,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from '@mui/material';
import {
  Refresh,
  WaterDrop,
  Opacity,
  Speed,
  Memory,
  Error,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  Equalizer,
  Info,
  Warning,
  Settings,
  CalendarToday,
  LocationOn
} from '@mui/icons-material';
import DashboardCharts from './components/realtimeChart';

const HistoryPage = () => {
  const [lastRefresh, setLastRefresh] = React.useState(new Date());
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);
  const [timeRange, setTimeRange] = React.useState('7days');
  const [locationFilter, setLocationFilter] = React.useState('all');

  // Water quality data
  const waterQualityData = [
    {
      id: 'RO-101',
      location: 'Floor 1 - Cafeteria',
      date: '2023-06-15',
      tds: { value: 45, status: 'Normal' },
      flowRate: { value: 8.2, status: 'Normal' },
      pressure: { value: 65, status: 'Normal' },
      phLevel: { value: 7.2, status: 'Normal' }
    },
    {
      id: 'RO-102',
      location: 'Floor 2 - Lab',
      date: '2023-06-15',
      tds: { value: 62, status: 'Warning' },
      flowRate: { value: 6.8, status: 'Warning' },
      pressure: { value: 58, status: 'Warning' },
      phLevel: { value: 6.9, status: 'Normal' }
    },
    {
      id: 'RO-103',
      location: 'Floor 3 - Pharmacy',
      date: '2023-06-14',
      tds: { value: 120, status: 'Critical' },
      flowRate: { value: 3.5, status: 'Critical' },
      pressure: { value: 45, status: 'Critical' },
      phLevel: { value: 6.5, status: 'Warning' }
    },
    {
      id: 'RO-105',
      location: 'Floor 1 - Kitchen',
      date: '2023-06-14',
      tds: { value: 32, status: 'Normal' },
      flowRate: { value: 8.5, status: 'Normal' },
      pressure: { value: 72, status: 'Normal' },
      phLevel: { value: 7.1, status: 'Normal' }
    },
    {
      id: 'RO-301',
      location: 'Floor 3 - Patient Ward',
      date: '2023-06-13',
      tds: { value: 12, status: 'Normal' },
      flowRate: { value: 6.2, status: 'Normal' },
      pressure: { value: 62, status: 'Normal' },
      phLevel: { value: 7.3, status: 'Normal' }
    }
  ];

  // Filtered data based on selections
  const filteredData = waterQualityData.filter(item => {
    const matchesLocation = locationFilter === 'all' || item.location.includes(locationFilter);
    // In a real app, you would filter by date range here
    return matchesLocation;
  });

  const handleRefresh = () => {
    setLastRefresh(new Date());
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleTimeRangeChange = (event) => {
    setTimeRange(event.target.value);
  };

  const handleLocationFilterChange = (event) => {
    setLocationFilter(event.target.value);
  };

  const StatusIndicator = ({ status }) => {
    const statusConfig = {
      'Normal': { color: '#00ff96', icon: <CheckCircle fontSize="small" /> },
      'Warning': { color: '#ffc107', icon: <Warning fontSize="small" /> },
      'Critical': { color: '#ff3860', icon: <Error fontSize="small" /> }
    };

    return (
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        color: statusConfig[status]?.color || '#fff'
      }}>
        {statusConfig[status]?.icon}
        <Typography variant="body2">
          {status}
        </Typography>
      </Box>
    );
  };

  const ParameterDisplay = ({ value, unit, status }) => {
    const color = status === 'Normal' ? '#00ff96' :
      status === 'Warning' ? '#ffc107' : '#ff3860';

    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant="body2" sx={{ color }}>
          {value} {unit}
        </Typography>
      </Box>
    );
  };

  return (
    <Box sx={{
      p: 3,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      minHeight: '100vh'
    }}>
      <Box sx={{
        maxWidth: '1400px',
        margin: '0 auto'
      }}>
        {/* Header */}
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 4
        }}>
          <Typography variant="h4" sx={{
            color: '#0096ff',
            fontWeight: 700,
            textTransform: 'uppercase'
          }}>
            Water Quality Analysis
          </Typography>
          <Tooltip title="Refresh data">
            <IconButton onClick={handleRefresh} sx={{ color: '#0096ff' }}>
              <Refresh />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Filters */}
        <Paper sx={{
          p: 3,
          mb: 4,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          border: '1px solid rgba(0, 150, 255, 0.2)',
          boxShadow: '0 0 20px rgba(0, 150, 255, 0.1)'
        }}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel sx={{ color: '#0096ff' }}>Time Range</InputLabel>
                <Select
                  value={timeRange}
                  onChange={handleTimeRangeChange}
                  label="Time Range"
                  sx={{
                    color: '#fff',
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'rgba(0, 150, 255, 0.5)'
                    },
                    '& .MuiSvgIcon-root': {
                      color: '#0096ff'
                    }
                  }}
                >
                  <MenuItem value="24hours">Last 24 Hours</MenuItem>
                  <MenuItem value="7days">Last 7 Days</MenuItem>
                  <MenuItem value="30days">Last 30 Days</MenuItem>
                  <MenuItem value="custom">Custom Range</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel sx={{ color: '#0096ff' }}>Location</InputLabel>
                <Select
                  value={locationFilter}
                  onChange={handleLocationFilterChange}
                  label="Location"
                  sx={{
                    color: '#fff',
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'rgba(0, 150, 255, 0.5)'
                    },
                    '& .MuiSvgIcon-root': {
                      color: '#0096ff'
                    }
                  }}
                >
                  <MenuItem value="all">All Locations</MenuItem>
                  <MenuItem value="Floor 1">Floor 1</MenuItem>
                  <MenuItem value="Floor 2">Floor 2</MenuItem>
                  <MenuItem value="Floor 3">Floor 3</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        {/* Summary Cards */}
        <Typography variant="h5" sx={{
          color: '#0096ff',
          mb: 3,
          fontWeight: 500
        }}>
          Quality Overview
        </Typography>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{
              p: 3,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              border: '1px solid rgba(0, 150, 255, 0.2)',
              boxShadow: '0 0 20px rgba(0, 150, 255, 0.1)',
              height: '100%'
            }}>
              <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2
              }}>
                <Typography variant="h6" sx={{ color: '#0096ff' }}>
                  TDS Levels
                </Typography>
                <Opacity sx={{ color: '#0096ff', fontSize: '2rem' }} />
              </Box>
              <Typography variant="h4" sx={{ color: '#fff', mb: 1 }}>
                42 ppm
              </Typography>
              <StatusIndicator status="Normal" />
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mt: 1 }}>
                Target: 50 ppm
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{
              p: 3,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              border: '1px solid rgba(0, 150, 255, 0.2)',
              boxShadow: '0 0 20px rgba(0, 150, 255, 0.1)',
              height: '100%'
            }}>
              <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2
              }}>
                <Typography variant="h6" sx={{ color: '#0096ff' }}>
                  Flow Rate
                </Typography>
                <Speed sx={{ color: '#00ff96', fontSize: '2rem' }} />
              </Box>
              <Typography variant="h4" sx={{ color: '#fff', mb: 1 }}>
                7.5 L/min
              </Typography>
              <StatusIndicator status="Normal" />
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mt: 1 }}>
                Target: 6-8 L/min
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{
              p: 3,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              border: '1px solid rgba(0, 150, 255, 0.2)',
              boxShadow: '0 0 20px rgba(0, 150, 255, 0.1)',
              height: '100%'
            }}>
              <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2
              }}>
                <Typography variant="h6" sx={{ color: '#0096ff' }}>
                  Pressure
                </Typography>
                <Opacity sx={{ color: '#0096ff', fontSize: '2rem' }} />
              </Box>
              <Typography variant="h4" sx={{ color: '#fff', mb: 1 }}>
                68 psi
              </Typography>
              <StatusIndicator status="Normal" />
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mt: 1 }}>
                Target: 60-80 psi
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{
              p: 3,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              border: '1px solid rgba(0, 150, 255, 0.2)',
              boxShadow: '0 0 20px rgba(0, 150, 255, 0.1)',
              height: '100%'
            }}>
              <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2
              }}>
                <Typography variant="h6" sx={{ color: '#0096ff' }}>
                  pH Level
                </Typography>
                <WaterDrop sx={{ color: '#9c27b0', fontSize: '2rem' }} />
              </Box>
              <Typography variant="h4" sx={{ color: '#fff', mb: 1 }}>
                7.1
              </Typography>
              <StatusIndicator status="Normal" />
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mt: 1 }}>
                Target: 6.5-7.5
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Detailed Data */}
        <Typography variant="h5" sx={{
          color: '#0096ff',
          mb: 3,
          fontWeight: 500
        }}>
          Detailed Measurements
        </Typography>
        <Paper sx={{
          mb: 4,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          border: '1px solid rgba(0, 150, 255, 0.2)',
          boxShadow: '0 0 20px rgba(0, 150, 255, 0.1)'
        }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    color: '#0096ff'
                  }}>
                    RO System
                  </TableCell>
                  <TableCell sx={{
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    color: '#0096ff'
                  }}>
                    Location
                  </TableCell>
                  <TableCell sx={{
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    color: '#0096ff'
                  }}>
                    Date
                  </TableCell>
                  <TableCell align="center" sx={{
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    color: '#0096ff'
                  }}>
                    TDS (ppm)
                  </TableCell>
                  <TableCell align="center" sx={{
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    color: '#0096ff'
                  }}>
                    Flow Rate (L/min)
                  </TableCell>
                  <TableCell align="center" sx={{
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    color: '#0096ff'
                  }}>
                    Pressure (psi)
                  </TableCell>
                  <TableCell align="center" sx={{
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    color: '#0096ff'
                  }}>
                    pH Level
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredData
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((row) => (
                    <TableRow key={`${row.id}-${row.date}`} hover>
                      <TableCell sx={{ color: '#fff' }}>{row.id}</TableCell>
                      <TableCell sx={{ color: '#fff' }}>{row.location}</TableCell>
                      <TableCell sx={{ color: '#fff' }}>{row.date}</TableCell>
                      <TableCell align="center">
                        <ParameterDisplay
                          value={row.tds.value}
                          unit="ppm"
                          status={row.tds.status}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <ParameterDisplay
                          value={row.flowRate.value}
                          unit="L/min"
                          status={row.flowRate.status}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <ParameterDisplay
                          value={row.pressure.value}
                          unit="psi"
                          status={row.pressure.status}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <ParameterDisplay
                          value={row.phLevel.value}
                          status={row.phLevel.status}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredData.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{
              color: '#fff',
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              borderTop: '1px solid rgba(0, 150, 255, 0.2)'
            }}
          />
        </Paper>

        {/* Trends Section */}
        <Typography variant="h5" sx={{
          color: '#0096ff',
          mb: 3,
          fontWeight: 500
        }}>
          Quality Trends
        </Typography>
        {/* <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <Paper sx={{
              p: 3,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              border: '1px solid rgba(0, 150, 255, 0.2)',
              boxShadow: '0 0 20px rgba(0, 150, 255, 0.1)',
              height: '100%'
            }}>
              <Typography variant="h6" sx={{
                color: '#0096ff',
                mb: 3,
                fontWeight: 500
              }}>
                TDS Trend (Last 7 Days)
              </Typography>
              <Box sx={{
                height: '300px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(0, 150, 255, 0.1)',
                border: '1px dashed rgba(0, 150, 255, 0.3)',
                borderRadius: '4px'
              }}>
                <Typography sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                  [TDS Trend Chart Would Appear Here]
                </Typography>
              </Box>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper sx={{
              p: 3,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              border: '1px solid rgba(0, 150, 255, 0.2)',
              boxShadow: '0 0 20px rgba(0, 150, 255, 0.1)',
              height: '100%'
            }}>
              <Typography variant="h6" sx={{
                color: '#0096ff',
                mb: 3,
                fontWeight: 500
              }}>
                Flow Rate Trend (Last 7 Days)
              </Typography>
              <Box sx={{
                height: '300px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(0, 150, 255, 0.1)',
                border: '1px dashed rgba(0, 150, 255, 0.3)',
                borderRadius: '4px'
              }}>
                <Typography sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                  [Flow Rate Trend Chart Would Appear Here]
                </Typography>
              </Box>
            </Paper>
          </Grid>
        </Grid> */}
        <DashboardCharts/>
      </Box>
    </Box>
  );
};

export default HistoryPage;