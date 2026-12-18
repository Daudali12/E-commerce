import type { NextConfig } from 'next';
import path from 'node:path';
const config: NextConfig = {
  outputFileTracingRoot: path.resolve(process.cwd()),
  distDir: process.env.NEXT_BUILD_DIR || '.next',
};
export default config;
