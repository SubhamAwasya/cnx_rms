// import React from 'react';
// import { 
//   Table, 
//   TableBody, 
//   TableCell, 
//   TableContainer, 
//   TableHead, 
//   TableRow, 
//   Paper,
//   Chip,
//   Typography,
//   Box,
//   TablePagination,
//   TableSortLabel,
//   TextField,
//   InputAdornment,
//   Tooltip,
//   IconButton,
//   LinearProgress
// } from '@mui/material';
// import { 
//   Search,
//   Circle,
//   Refresh,
//   Settings,
//   FilterList,
//   Warning,
//   Error,
//   CheckCircle,
//   Info,
//   WaterDrop,
//   Opacity,
//   Speed,
//   Memory
// } from '@mui/icons-material';

// // Status indicator component with more detailed statuses
// const StatusIndicator = ({ status }) => {
//   const statusConfig = {
//     'Normal': { color: '#00ff96', icon: <CheckCircle fontSize="small" /> },
//     'Warning': { color: '#ffc107', icon: <Warning fontSize="small" /> },
//     'Critical': { color: '#ff3860', icon: <Error fontSize="small" /> },
//     'Maintenance': { color: '#2196f3', icon: <Info fontSize="small" /> },
//     'Offline': { color: '#9e9e9e', icon: <Circle fontSize="small" /> }
//   };
  
//   return (
//     <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//       {statusConfig[status]?.icon || <Circle fontSize="small" />}
//       <Typography variant="body2" sx={{ color: statusConfig[status]?.color || '#fff' }}>
//         {status}
//       </Typography>
//     </Box>
//   );
// };

// // Parameter display with visual indicators
// const ParameterDisplay = ({ value, unit, normalRange }) => {
//   const [min, max] = normalRange;
//   const isNormal = value >= min && value <= max;
//   const isWarning = (value >= min * 0.9 && value < min) || (value > max && value <= max * 1.1);
//   const isCritical = value < min * 0.9 || value > max * 1.1;
  
//   let color = '#00ff96'; // Normal
//   if (isWarning) color = '#ffc107';
//   if (isCritical) color = '#ff3860';
  
//   return (
//     <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//       <Typography variant="body2" sx={{ color }}>
//         {value} {unit}
//       </Typography>
//       <LinearProgress 
//         variant="determinate" 
//         value={Math.min(100, (value / max) * 100)} 
//         sx={{ 
//           width: 50,
//           height: 6,
//           borderRadius: 3,
//           backgroundColor: 'rgba(0, 150, 255, 0.2)',
//           '& .MuiLinearProgress-bar': {
//             backgroundColor: color
//           }
//         }}
//       />
//     </Box>
//   );
// };

// // Enhanced Device Table Component
// const DeviceTable = () => {
//   const [page, setPage] = React.useState(0);
//   const [rowsPerPage, setRowsPerPage] = React.useState(10);
//   const [searchTerm, setSearchTerm] = React.useState('');
//   const [orderBy, setOrderBy] = React.useState('lastUpdate');
//   const [order, setOrder] = React.useState('desc');
//   const [lastRefresh, setLastRefresh] = React.useState(new Date());

//   // More realistic RO monitoring data
//   const devices = [
//     { 
//       id: 'RO-101', 
//       status: 'Normal', 
//       lastUpdate: new Date(Date.now() - 120000), // 2 minutes ago
//       location: 'Floor 1 - Cafeteria', 
//       type: 'Commercial RO', 
//       tds: { value: 45, unit: 'ppm', normal: [10, 50] },
//       flowRate: { value: 8.2, unit: 'L/min', normal: [7, 9] },
//       pressure: { value: 65, unit: 'psi', normal: [60, 80] },
//       filterLife: 85,
//       alerts: 0
//     },
//     { 
//       id: 'RO-102', 
//       status: 'Warning', 
//       lastUpdate: new Date(Date.now() - 300000), // 5 minutes ago
//       location: 'Floor 2 - Lab', 
//       type: 'Industrial RO', 
//       tds: { value: 62, unit: 'ppm', normal: [10, 50] },
//       flowRate: { value: 6.8, unit: 'L/min', normal: [7, 9] },
//       pressure: { value: 58, unit: 'psi', normal: [60, 80] },
//       filterLife: 42,
//       alerts: 2
//     },
//     { 
//       id: 'RO-103', 
//       status: 'Critical', 
//       lastUpdate: new Date(Date.now() - 600000), // 10 minutes ago
//       location: 'Floor 3 - Pharmacy', 
//       type: 'Medical RO', 
//       tds: { value: 120, unit: 'ppm', normal: [5, 30] },
//       flowRate: { value: 3.5, unit: 'L/min', normal: [5, 7] },
//       pressure: { value: 45, unit: 'psi', normal: [50, 70] },
//       filterLife: 15,
//       alerts: 5
//     },
//     { 
//       id: 'RO-104', 
//       status: 'Maintenance', 
//       lastUpdate: new Date(Date.now() - 86400000), // 1 day ago
//       location: 'Basement - Utility', 
//       type: 'Commercial RO', 
//       tds: { value: 0, unit: 'ppm', normal: [10, 50] },
//       flowRate: { value: 0, unit: 'L/min', normal: [7, 9] },
//       pressure: { value: 0, unit: 'psi', normal: [60, 80] },
//       filterLife: 0,
//       alerts: 1
//     },
//     { 
//       id: 'RO-105', 
//       status: 'Normal', 
//       lastUpdate: new Date(Date.now() - 30000), // 30 seconds ago
//       location: 'Floor 1 - Kitchen', 
//       type: 'Commercial RO', 
//       tds: { value: 32, unit: 'ppm', normal: [10, 50] },
//       flowRate: { value: 8.5, unit: 'L/min', normal: [7, 9] },
//       pressure: { value: 72, unit: 'psi', normal: [60, 80] },
//       filterLife: 92,
//       alerts: 0
//     },
//     { 
//       id: 'RO-201', 
//       status: 'Offline', 
//       lastUpdate: new Date(Date.now() - 3600000), // 1 hour ago
//       location: 'Floor 2 - Break Room', 
//       type: 'Residential RO', 
//       tds: { value: null, unit: 'ppm', normal: [10, 50] },
//       flowRate: { value: null, unit: 'L/min', normal: [5, 7] },
//       pressure: { value: null, unit: 'psi', normal: [50, 70] },
//       filterLife: 68,
//       alerts: 3
//     },
//     { 
//       id: 'RO-301', 
//       status: 'Normal', 
//       lastUpdate: new Date(Date.now() - 180000), // 3 minutes ago
//       location: 'Floor 3 - Patient Ward', 
//       type: 'Medical RO', 
//       tds: { value: 12, unit: 'ppm', normal: [5, 30] },
//       flowRate: { value: 6.2, unit: 'L/min', normal: [5, 7] },
//       pressure: { value: 62, unit: 'psi', normal: [50, 70] },
//       filterLife: 76,
//       alerts: 0
//     },
//     { 
//       id: 'RO-202', 
//       status: 'Warning', 
//       lastUpdate: new Date(Date.now() - 480000), // 8 minutes ago
//       location: 'Floor 2 - Lab Storage', 
//       type: 'Industrial RO', 
//       tds: { value: 55, unit: 'ppm', normal: [10, 50] },
//       flowRate: { value: 9.5, unit: 'L/min', normal: [7, 9] },
//       pressure: { value: 85, unit: 'psi', normal: [60, 80] },
//       filterLife: 29,
//       alerts: 1
//     },
//     { 
//       id: 'RO-302', 
//       status: 'Normal', 
//       lastUpdate: new Date(Date.now() - 240000), // 4 minutes ago
//       location: 'Floor 3 - ICU', 
//       type: 'Medical RO', 
//       tds: { value: 8, unit: 'ppm', normal: [5, 30] },
//       flowRate: { value: 5.8, unit: 'L/min', normal: [5, 7] },
//       pressure: { value: 58, unit: 'psi', normal: [50, 70] },
//       filterLife: 81,
//       alerts: 0
//     },
//     { 
//       id: 'RO-401', 
//       status: 'Critical', 
//       lastUpdate: new Date(Date.now() - 1200000), // 20 minutes ago
//       location: 'Floor 4 - Research', 
//       type: 'Industrial RO', 
//       tds: { value: 150, unit: 'ppm', normal: [10, 50] },
//       flowRate: { value: 2.1, unit: 'L/min', normal: [7, 9] },
//       pressure: { value: 40, unit: 'psi', normal: [60, 80] },
//       filterLife: 5,
//       alerts: 7
//     }
//   ];

//   // Format time ago
//   const formatTimeAgo = (date) => {
//     if (!date) return 'Never';
    
//     const seconds = Math.floor((new Date() - date) / 1000);
    
//     if (seconds < 60) return `${seconds} seconds ago`;
//     if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
//     if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
//     return `${Math.floor(seconds / 86400)} days ago`;
//   };

//   // Filter and sort functions
//   const filteredDevices = devices.filter(device => 
//     device.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     device.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     device.type.toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   const sortedDevices = filteredDevices.sort((a, b) => {
//     if (orderBy === 'lastUpdate') {
//       return order === 'asc' 
//         ? a.lastUpdate - b.lastUpdate
//         : b.lastUpdate - a.lastUpdate;
//     }
//     if (orderBy === 'tds') {
//       return order === 'asc'
//         ? (a.tds.value || 0) - (b.tds.value || 0)
//         : (b.tds.value || 0) - (a.tds.value || 0);
//     }
//     if (orderBy === 'flowRate') {
//       return order === 'asc'
//         ? (a.flowRate.value || 0) - (b.flowRate.value || 0)
//         : (b.flowRate.value || 0) - (a.flowRate.value || 0);
//     }
//     if (orderBy === 'pressure') {
//       return order === 'asc'
//         ? (a.pressure.value || 0) - (b.pressure.value || 0)
//         : (b.pressure.value || 0) - (a.pressure.value || 0);
//     }
//     if (orderBy === 'filterLife') {
//       return order === 'asc'
//         ? a.filterLife - b.filterLife
//         : b.filterLife - a.filterLife;
//     }
//     return order === 'asc'
//       ? (a[orderBy] || '').localeCompare(b[orderBy] || '')
//       : (b[orderBy] || '').localeCompare(a[orderBy] || '');
//   });

//   const paginatedDevices = sortedDevices.slice(
//     page * rowsPerPage,
//     page * rowsPerPage + rowsPerPage
//   );

//   const handleRequestSort = (property) => {
//     const isAsc = orderBy === property && order === 'asc';
//     setOrder(isAsc ? 'desc' : 'asc');
//     setOrderBy(property);
//   };

//   const handleChangePage = (event, newPage) => {
//     setPage(newPage);
//   };

//   const handleChangeRowsPerPage = (event) => {
//     setRowsPerPage(parseInt(event.target.value, 10));
//     setPage(0);
//   };

//   const handleRefresh = () => {
//     setLastRefresh(new Date());
//     // In a real app, you would fetch new data here
//   };

//   return (
//     <Paper sx={{ 
//       backgroundColor: 'rgba(0, 0, 0, 0.7)',
//       border: '1px solid rgba(0, 150, 255, 0.3)',
//       boxShadow: '0 0 20px rgba(0, 150, 255, 0.1)',
//       overflow: 'hidden'
//     }}>
//       {/* Table Toolbar */}
//       <Box sx={{
//         p: 2,
//         display: 'flex',
//         justifyContent: 'space-between',
//         alignItems: 'center',
//         borderBottom: '1px solid rgba(0, 150, 255, 0.2)'
//       }}>
//         <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
//           <WaterDrop sx={{ color: '#0096ff', fontSize: 32 }} />
//           <Box>
//             <Typography variant="h6" sx={{ color: '#0096ff' }}>
//               RO System Monitoring
//             </Typography>
//             <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
//               Last updated: {formatTimeAgo(lastRefresh)}
//             </Typography>
//           </Box>
//         </Box>
//         <Box sx={{ display: 'flex', gap: 2 }}>
//           <TextField
//             size="small"
//             placeholder="Search RO systems..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             InputProps={{
//               startAdornment: (
//                 <InputAdornment position="start">
//                   <Search sx={{ color: '#0096ff' }} />
//                 </InputAdornment>
//               ),
//               sx: {
//                 color: '#fff',
//                 '& .MuiOutlinedInput-notchedOutline': {
//                   borderColor: 'rgba(0, 150, 255, 0.5)'
//                 }
//               }
//             }}
//           />
//           <Tooltip title="Refresh data">
//             <IconButton onClick={handleRefresh} sx={{ color: '#0096ff' }}>
//               <Refresh />
//             </IconButton>
//           </Tooltip>
//           <Chip 
//             icon={<FilterList />}
//             label="Filters"
//             clickable
//             sx={{ 
//               backgroundColor: 'rgba(0, 150, 255, 0.1)',
//               color: '#0096ff',
//               border: '1px solid rgba(0, 150, 255, 0.3)'
//             }}
//           />
//         </Box>
//       </Box>

//       {/* Table */}
//       <TableContainer sx={{ maxHeight: 'calc(100vh - 200px)' }}>
//         <Table stickyHeader aria-label="RO device table">
//           <TableHead>
//             <TableRow>
//               <TableCell sx={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', color: '#0096ff' }}>
//                 <TableSortLabel
//                   active={orderBy === 'id'}
//                   direction={orderBy === 'id' ? order : 'asc'}
//                   onClick={() => handleRequestSort('id')}
//                 >
//                   Device ID
//                 </TableSortLabel>
//               </TableCell>
//               <TableCell sx={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', color: '#0096ff' }}>
//                 Status
//               </TableCell>
//               <TableCell sx={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', color: '#0096ff' }}>
//                 <TableSortLabel
//                   active={orderBy === 'lastUpdate'}
//                   direction={orderBy === 'lastUpdate' ? order : 'desc'}
//                   onClick={() => handleRequestSort('lastUpdate')}
//                 >
//                   Last Update
//                 </TableSortLabel>
//               </TableCell>
//               <TableCell sx={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', color: '#0096ff' }}>
//                 Location
//               </TableCell>
//               <TableCell sx={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', color: '#0096ff' }}>
//                 Type
//               </TableCell>
//               <TableCell align="center" sx={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', color: '#0096ff' }}>
//                 <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
//                   <Opacity fontSize="small" />
//                   <TableSortLabel
//                     active={orderBy === 'tds'}
//                     direction={orderBy === 'tds' ? order : 'asc'}
//                     onClick={() => handleRequestSort('tds')}
//                   >
//                     TDS
//                   </TableSortLabel>
//                 </Box>
//               </TableCell>
//               <TableCell align="center" sx={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', color: '#0096ff' }}>
//                 <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
//                   <Speed fontSize="small" />
//                   <TableSortLabel
//                     active={orderBy === 'flowRate'}
//                     direction={orderBy === 'flowRate' ? order : 'asc'}
//                     onClick={() => handleRequestSort('flowRate')}
//                   >
//                     Flow Rate
//                   </TableSortLabel>
//                 </Box>
//               </TableCell>
//               <TableCell align="center" sx={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', color: '#0096ff' }}>
//                 <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
//                   <Opacity fontSize="small" />
//                   <TableSortLabel
//                     active={orderBy === 'pressure'}
//                     direction={orderBy === 'pressure' ? order : 'asc'}
//                     onClick={() => handleRequestSort('pressure')}
//                   >
//                     Pressure
//                   </TableSortLabel>
//                 </Box>
//               </TableCell>
//               <TableCell align="center" sx={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', color: '#0096ff' }}>
//                 <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
//                   <Memory fontSize="small" />
//                   <TableSortLabel
//                     active={orderBy === 'filterLife'}
//                     direction={orderBy === 'filterLife' ? order : 'asc'}
//                     onClick={() => handleRequestSort('filterLife')}
//                   >
//                     Filter Life
//                   </TableSortLabel>
//                 </Box>
//               </TableCell>
//               <TableCell align="center" sx={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', color: '#0096ff' }}>
//                 Alerts
//               </TableCell>
//               <TableCell sx={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', color: '#0096ff' }}>
//                 Actions
//               </TableCell>
//             </TableRow>
//           </TableHead>
//           <TableBody>
//             {paginatedDevices.map((device) => (
//               <TableRow key={device.id} hover>
//                 <TableCell sx={{ color: '#fff' }}>{device.id}</TableCell>
//                 <TableCell>
//                   <StatusIndicator status={device.status} />
//                 </TableCell>
//                 <TableCell sx={{ color: '#fff' }}>{formatTimeAgo(device.lastUpdate)}</TableCell>
//                 <TableCell sx={{ color: '#fff' }}>{device.location}</TableCell>
//                 <TableCell>
//                   <Chip 
//                     label={device.type} 
//                     size="small"
//                     sx={{ 
//                       backgroundColor: 'rgba(0, 150, 255, 0.1)',
//                       color: '#0096ff',
//                       border: '1px solid rgba(0, 150, 255, 0.3)'
//                     }}
//                   />
//                 </TableCell>
//                 <TableCell align="center">
//                   {device.tds.value !== null ? (
//                     <ParameterDisplay 
//                       value={device.tds.value} 
//                       unit={device.tds.unit} 
//                       normalRange={device.tds.normal} 
//                     />
//                   ) : (
//                     <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
//                       N/A
//                     </Typography>
//                   )}
//                 </TableCell>
//                 <TableCell align="center">
//                   {device.flowRate.value !== null ? (
//                     <ParameterDisplay 
//                       value={device.flowRate.value} 
//                       unit={device.flowRate.unit} 
//                       normalRange={device.flowRate.normal} 
//                     />
//                   ) : (
//                     <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
//                       N/A
//                     </Typography>
//                   )}
//                 </TableCell>
//                 <TableCell align="center">
//                   {device.pressure.value !== null ? (
//                     <ParameterDisplay 
//                       value={device.pressure.value} 
//                       unit={device.pressure.unit} 
//                       normalRange={device.pressure.normal} 
//                     />
//                   ) : (
//                     <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
//                       N/A
//                     </Typography>
//                   )}
//                 </TableCell>
//                 <TableCell align="center">
//                   <LinearProgress 
//                     variant="determinate" 
//                     value={device.filterLife} 
//                     sx={{ 
//                       height: 6,
//                       borderRadius: 3,
//                       backgroundColor: 'rgba(0, 150, 255, 0.2)',
//                       '& .MuiLinearProgress-bar': {
//                         backgroundColor: 
//                           device.filterLife > 60 ? '#00ff96' : 
//                           device.filterLife > 30 ? '#ffc107' : '#ff3860'
//                       }
//                     }}
//                   />
//                   <Typography variant="body2" sx={{ mt: 0.5 }}>
//                     {device.filterLife}%
//                   </Typography>
//                 </TableCell>
//                 <TableCell align="center">
//                   {device.alerts > 0 ? (
//                     <Chip 
//                       label={device.alerts} 
//                       size="small"
//                       sx={{ 
//                         backgroundColor: '#ff3860',
//                         color: '#fff'
//                       }}
//                     />
//                   ) : (
//                     <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
//                       None
//                     </Typography>
//                   )}
//                 </TableCell>
//                 <TableCell>
//                   <Tooltip title="Configure device">
//                     <IconButton size="small" sx={{ color: '#0096ff' }}>
//                       <Settings fontSize="small" />
//                     </IconButton>
//                   </Tooltip>
//                 </TableCell>
//               </TableRow>
//             ))}
//           </TableBody>
//         </Table>
//       </TableContainer>

//       {/* Table Pagination */}
//       <TablePagination
//         rowsPerPageOptions={[10, 25, 50]}
//         component="div"
//         count={filteredDevices.length}
//         rowsPerPage={rowsPerPage}
//         page={page}
//         onPageChange={handleChangePage}
//         onRowsPerPageChange={handleChangeRowsPerPage}
//         sx={{ 
//           color: '#fff',
//           backgroundColor: 'rgba(0, 0, 0, 0.8)',
//           borderTop: '1px solid rgba(0, 150, 255, 0.2)',
//           '& .MuiTablePagination-selectIcon': {
//             color: '#0096ff'
//           }
//         }}
//       />
//     </Paper>
//   );
// };

// export default DeviceTable;