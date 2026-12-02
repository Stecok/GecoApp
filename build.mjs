import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const project = import.meta.dirname;
const dist = join(project, 'dist');
const require = createRequire(import.meta.url);

function dependencyRoot(input) {
  const match = ('/' + input.replaceAll('\\', '/')).match(/^(.*\/node_modules\/(?:@[^/]+\/)?[^/]+)\//);
  return match && resolve(project, match[1].slice(1));
}

async function dependencyNotice(directory) {
  const meta = JSON.parse(await readFile(join(directory, 'package.json'), 'utf8'));
  const files = (await readdir(directory))
    .filter((file) => /^(license|licence|copying|notice)([.-]|$)/i.test(file))
    .sort();
  if (!files.length) throw new Error(`Missing license or notice for ${meta.name}@${meta.version}`);
  const heading = `${meta.name}@${meta.version} — ${meta.license}`;
  const terms = await Promise.all(
    files.map(async (file) => `--- ${file} ---\n${(await readFile(join(directory, file), 'utf8')).trimEnd()}`)
  );
  return { name: meta.name, version: meta.version, license: meta.license, notice: [heading, ...terms].join('\n\n') };
}

const result = await build({
  absWorkingDir: project,
  entryPoints: ['src/cli.js'],
  outfile: 'dist/geco-mcp.cjs',
  platform: 'node',
  target: 'node22.19',
  format: 'cjs',
  bundle: true,
  alias: { 'fast-uri': require.resolve('fast-uri') },
  minify: true,
  legalComments: 'inline',
  metafile: true
});

const emitted = Object.values(result.metafile.outputs);
const inputs = emitted.flatMap((file) =>
  Object.entries(file.inputs)
    .filter(([, data]) => data.bytesInOutput)
    .map(([input]) => input)
);
const roots = [...new Set(inputs.map(dependencyRoot).filter(Boolean))];
const notices = (await Promise.all(roots.map(dependencyNotice))).sort(
  (a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version)
);
await writeFile(
  join(dist, 'THIRD-PARTY-NOTICES.txt'),
  ['Third-party code included in the Geco MCP bridge', ...notices.map((row) => row.notice)].join('\n\n') + '\n'
);
if (process.argv.includes('--inventory')) {
  console.log(JSON.stringify({ bundled: notices.map(({ name, version, license }) => ({ name, version, license })) }));
}
