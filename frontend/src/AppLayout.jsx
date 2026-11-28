// import React, { useState } from 'react';
// import { Box } from '@mui/material';
// import Header from './Header';
// import Navbar from './Navbar';
// // import Footer from './pages/components/Footer';

// const AppLayout = ({ children, onLogout }) => {
//   const [drawerOpen, setDrawerOpen] = useState(false);

//   return (
//     <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#121212' }}>
//       <Navbar open={drawerOpen} onClose={() => setDrawerOpen(false)} />

//       <Box sx={{ flexGrow: 1 }}>
//         <Header
//           onLogout={onLogout}
//           onMenuClick={() => setDrawerOpen(true)}
//         />

//         <Box component="main" sx={{
//           p: 3,
//           // backgroundImage: 'url("../../_shared/images/iot-monitoring-bg.jpg")',
//           // backgroundSize: 'cover',
//           // backgroundPosition: 'center',
//           position: 'relative',
//           // minHeight: 'calc(100vh - 64px)',
//           '&::before': {
//             content: '""',
//             position: 'absolute',
//             top: 0,
//             left: 0,
//             width: '100%',
//             height: '100%',
//             backgroundColor: '#121212',
//             zIndex: 1
//           }
//         }}>
//           <Box position="relative" zIndex={2}>
//             {children}
//           </Box>
//         </Box>
//         {/* <Footer /> */}
//       </Box>
//     </Box>
//   );
// };

// export default AppLayout;



import React, { useState } from 'react';
import { Box } from '@mui/material';
import Header from './Header';
import Navbar from './Navbar';
// import Footer from './pages/components/Footer';

const AppLayout = ({ children, onLogout }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#121212' }}>
      <Navbar open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <Box sx={{ flexGrow: 1 }}>
        <Header
          onLogout={onLogout}
          onMenuClick={() => setDrawerOpen(true)}
        />

        <Box component="main" sx={{
          // p: 3,
          // backgroundImage: 'url("../../_shared/images/iot-monitoring-bg.jpg")',
          // backgroundSize: 'cover',
          // backgroundPosition: 'center',
          position: 'relative',
          // minHeight: 'calc(100vh - 64px)',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            // backgroundColor: '#121212',
            background: "linear-gradient(135deg,#eef2f3 0%,#dfe9f3 100%)",
            zIndex: 1
          }
        }}>
          <Box position="relative" zIndex={2}>
            {children}
          </Box>
        </Box>
        {/* <Footer /> */}
      </Box>
    </Box>
  );
};

export default AppLayout;

