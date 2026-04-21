/** @type {import('next').NextConfig} */
// Set NEXT_PUBLIC_BASE_PATH to "/screenshotcomposer-website" when serving from
// the github.io subpath. Leave it empty (or unset) when serving from a custom
// domain root like https://screenshotcomposer.com.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  assetPrefix: basePath || undefined,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
