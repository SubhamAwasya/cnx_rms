// import { defineConfig, loadEnv } from 'vite';
// import react from '@vitejs/plugin-react';

// export default defineConfig(({ mode }) => {
//   // Load env variables based on mode (development/production)
//   const env = loadEnv(mode, process.cwd(), '');

//   // Determine if we're using dev server
//   const isDevServer = env.VITE_APP_DEVSERVER === 'true';

//   // Base configuration
//   const baseConfig = {
//     plugins: [react()],
//     server: {
//       host: true, // Accessible on network
//       port: 3000,
//       strictPort: true, // Exit if port is in use
//       open: !isDevServer, // Auto-open browser only for local
//     },
//     preview: {
//       port: 3000,
//       strictPort: true,
//     },
//   };

//   // Environment-specific proxy configuration
//   const proxyConfig = isDevServer
//     ? {
//         "/api": "http://128.185.150.51:8000",
//         "/ws": {
//           target: "ws://128.185.150.51:8000",
//           ws: true,
//           secure: false, // For self-signed certs if needed
//         }
//       }
//     : {
//         "/api": {
//           target: "http://localhost:8000",
//           changeOrigin: true,
//         },
//         "/ws": {
//           target: "ws://localhost:8000",
//           ws: true,
//           changeOrigin: true,
//         }
//       };

//   return {
//     ...baseConfig,
//     server: {
//       ...baseConfig.server,
//       proxy: proxyConfig,
//     },
//     // Optional production optimizations
//     build: {
//       outDir: 'dist',
//       emptyOutDir: true,
//       chunkSizeWarningLimit: 1000, 
//       rollupOptions: {
//         output: {
//           manualChunks: {
//             react: ['react', 'react-dom'],
//             mui: ['@mui/material', '@mui/icons-material'],
//           },
//         },
//       },
//     },
//   };
// });










import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig(({ mode }) => {
  // Load env variables based on mode (development/production)
  const env = loadEnv(mode, process.cwd(), '');

  // Determine if we're using dev server
  const isDevServer = env.VITE_APP_DEVSERVER === 'true';

  // Base configuration
  const baseConfig = {
    root: path.resolve(__dirname), // ensure root is the frontend folder
    plugins: [react()],
    server: {
      host: true, // Accessible on network
      port: 3003,
      strictPort: true, // Exit if port is in use
      open: !isDevServer, // Auto-open browser only for local
      fs: {
        // Permit Vite to serve only files inside frontend folder (prevents reading ../backend)
        allow: [path.resolve(__dirname)],
        // deny: ['**/backend/**', '.env', '.env.*', '*.{crt,pem}', '**/.git/**'],
      },
    },
    preview: {
      port: 3003,
      strictPort: true,
    },
    resolve: {
      alias: {
        // keep frontend-only aliases here. IMPORTANT: do NOT create an alias that points to ../backend
        '@': path.resolve(__dirname, 'src'),
      },
    },
    optimizeDeps: {
      // explicitly exclude server-only libs so Vite/esbuild won't attempt to pre-bundle them
      exclude: [
        'express',
        'nodemailer',
        'winston',
        'on-headers',
        'http', // node builtin if accidentally referenced
      ],
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom'],
            mui: ['@mui/material', '@mui/icons-material'],
          },
        },
      },
    },
  };

  // Environment-specific proxy configuration
  // const proxyConfig = isDevServer
  //   ? {
  //       '/api': 'http://128.185.150.51:8000',
  //       '/ws': {
  //         target: 'ws://128.185.150.51:8000',
  //         ws: true,
  //         secure: false,
  //       },
  //     }
  //   : {
  //       '/api': {
  //         target: 'http://localhost:8000',
  //         changeOrigin: true,
  //       },
  //       '/ws': {
  //         target: 'ws://localhost:8000',
  //         ws: true,
  //         changeOrigin: true,
  //       },
  //     };

  const proxyConfig = isDevServer
    ? {
      '/api': {
        target: 'http://128.185.150.51:8003',
        changeOrigin: true,
        secure: false,
        timeout: 30000,
        proxyTimeout: 30000,
      },

      '/ws': {
        target: 'ws://128.185.150.51:8003',
        ws: true,
        changeOrigin: true,
        secure: false,
      },
    }
    : {
      '/api': {
        target: 'http://localhost:8003',
        changeOrigin: true,
        secure: false,
        timeout: 30000,
        proxyTimeout: 30000,
      },

      '/ws': {
        target: 'ws://localhost:8003',
        ws: true,
        changeOrigin: true,
        secure: false,
      },
    };


  return {
    ...baseConfig,
    server: {
      ...baseConfig.server,
      proxy: proxyConfig,
    },
  };
});
