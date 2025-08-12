import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // プロダクションビルド時にESLintエラーを警告として扱う
    ignoreDuringBuilds: true,
  },
  typescript: {
    // プロダクションビルド時にTypeScriptエラーを無視（一時的）
    ignoreBuildErrors: true,
  },
  experimental: {
    esmExternals: true,
  },
  webpack: (config, { isServer }) => {
    // Supabaseの互換性問題を解決
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
      };
    }
    return config;
  },
};

export default nextConfig;
