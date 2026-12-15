/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["node:sqlite"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
