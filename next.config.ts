import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `next dev` would otherwise write an AGENTS.md (agent rules and upgrade reminders) into the
  // repo root.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
