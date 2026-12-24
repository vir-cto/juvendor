
// /** @type {import('next').NextConfig} */
// const nextConfig = {};

// export default nextConfig;


import path from "node:path";

/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Cloudflare Workers can't run Firestore's Node/gRPC build (it uses new Function).
      // Use the browser build when rendering on the server.
      config.resolve.alias["@firebase/firestore$"] = path.join(
        process.cwd(),
        "node_modules/@firebase/firestore/dist/index.esm.js",
      );
    }
    return config;
  },
};

export default nextConfig;
