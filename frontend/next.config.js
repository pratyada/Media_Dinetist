const path = require('path');

/** @type {import('next').NextConfig} */

// Remove this if you're not using Fullcalendar features
const withTM = require('next-transpile-modules')([
  // '@fullcalendar/common',
  // '@fullcalendar/react',
  // '@fullcalendar/daygrid',
  // '@fullcalendar/list',
  // '@fullcalendar/timegrid'
]);

module.exports = withTM({
  trailingSlash: true,
  env: {
    NEXT_PUBLIC_APP_VERSION: require('./package.json').version,
  },
  reactStrictMode: false,
  experimental: {
    esmExternals: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'app-dinetist.s3.ap-south-1.amazonaws.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  webpack: (config) => {
    return config;
  },
});
