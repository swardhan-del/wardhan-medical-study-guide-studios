// Read-only metadata census. Output must remain outside the public application.
// Usage: node scripts/audit-guide-sources.mjs <archive-root> <private-output.json>
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const result = spawnSync(process.env.PYTHON || 'python3', [
  fileURLToPath(new URL('./source-archive.py', import.meta.url)), ...process.argv.slice(2),
], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
