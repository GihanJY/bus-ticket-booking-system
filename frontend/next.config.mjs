/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable React Compiler
  reactCompiler: true,

  // Enable standalone output for Docker
  output: 'standalone',

  // Environment variables available on the client
  env: {
    REACT_APP_API_URL: process.env.REACT_APP_API_URL,
    REACT_APP_GOOGLE_CLIENT_ID: process.env.REACT_APP_GOOGLE_CLIENT_ID,
  },

  // Disable X-Powered-By header
  poweredByHeader: false,

  // Enable compression
  compress: true,

  // Enable React strict mode
  reactStrictMode: true,
};

export default nextConfig;
