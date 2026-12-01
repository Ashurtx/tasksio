/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: ["postgres", "bcryptjs"],
  },
  poweredByHeader: false,
};
export default nextConfig;