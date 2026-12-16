import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

function suportaSQLite(version) {
  const [major, minor] = version.trim().replace(/^v/, '').split('.').map(Number);
  return major >= 24 || (major === 22 && minor >= 16);
}

const [comando, ...args] = process.argv.slice(2);
const comandos = {
  dev: ['node_modules/next/dist/bin/next', 'dev', '-H', '127.0.0.1'],
  build: ['node_modules/next/dist/bin/next', 'build'],
  start: ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1'],
  test: ['--import', 'tsx', '--test', 'tests/integration/*.test.ts'],
};

if (!Object.hasOwn(comandos, comando)) {
  console.error('Use um dos comandos npm do EduEvo: dev, build, start ou test.');
  process.exit(1);
}

let node = process.execPath;
if (!suportaSQLite(process.version)) {
  const binario = process.platform === 'win32' ? 'node.exe' : 'node';
  const local = join(import.meta.dirname, '..', 'data', 'runtime', 'node_modules', 'node', 'bin', binario);
  const versao = existsSync(local) ? spawnSync(local, ['--version'], { encoding: 'utf8' }) : undefined;
  if (versao?.status !== 0 || !suportaSQLite(versao.stdout)) {
    console.error(`O EduEvo precisa do Node.js 22.16+ (série 22) ou 24+. Versão atual: ${process.version}.`);
    process.exit(1);
  }
  node = local;
  console.log(`EduEvo usando Node.js ${versao.stdout.trim()} do projeto.`);
}

const resultado = spawnSync(node, ['--experimental-sqlite', ...comandos[comando], ...args], { stdio: 'inherit' });
if (resultado.error) console.error(resultado.error.message);
process.exitCode = resultado.status ?? 1;
