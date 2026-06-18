#!/usr/bin/env node

// Cross-platform Next.js production build helper.
// NEXT_PRIVATE_BUILD_WORKER=1 avoids a Next.js 16 Turbopack build process
// hanging after route generation in some environments.

const { spawnSync } = require('node:child_process');

process.env.NEXT_PRIVATE_BUILD_WORKER = process.env.NEXT_PRIVATE_BUILD_WORKER || '1';
process.env.NEXT_TELEMETRY_DISABLED = process.env.NEXT_TELEMETRY_DISABLED || '1';

const nextBin = require.resolve('next/dist/bin/next');
const result = spawnSync(process.execPath, [nextBin, 'build'], {
  stdio: 'inherit',
  env: process.env,
});

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result.status ?? 1);
