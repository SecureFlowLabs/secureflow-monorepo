/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@secureflow/ai-engine"],
  experimental: {
    appDir: true,
  },
}

module.exports = nextConfig
