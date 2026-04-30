/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  trailingSlash: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'www.solusidapurrestoran.com' }
    ],
    formats: ['image/avif', 'image/webp']
  }
};

export default nextConfig;
