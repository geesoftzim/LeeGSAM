import type { NextConfig } from "next";

const nextConfig: NextConfig = {
 output: 'standalone',
  //output: "export",
  compress: true,
  basePath: '',
  trailingSlash: true,


  webpack: (config, { isServer, webpack }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        os: false,
      };
    }
    // Polyfill __dirname for dependencies that use it (exceljs, file-saver, devextreme, etc.)
    config.plugins.push(
      new webpack.DefinePlugin({
        __dirname: JSON.stringify("/"),
      })
    );
    return config;
  },
};

export default nextConfig;
