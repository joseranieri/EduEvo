import type { NextConfig } from 'next';
const config: NextConfig = {
  serverExternalPackages: ['exceljs', 'drizzle-orm'],
  outputFileTracingIncludes: { '/*': ['./db/migrations/*.sql'] },
};
export default config;

