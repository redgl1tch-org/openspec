import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, copyFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = path.dirname(fileURLToPath(import.meta.url));
const srcRoot = path.join(root, '..', 'src');
const distRoot = path.join(root, '..', 'dist');

function walk(directory) {
  const entries = readdirSync(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...walk(fullPath));
    else files.push(fullPath);
  }
  return files;
}

for (const sourceFile of walk(srcRoot)) {
  const relative = path.relative(srcRoot, sourceFile);
  if (relative.endsWith('.spec.ts') || relative.endsWith('.d.ts')) continue;
  if (relative.includes(`${path.sep}templates${path.sep}`) || relative.includes(`${path.sep}files${path.sep}`)) continue;
  if (!relative.endsWith('.ts')) continue;
  const source = readFileSync(sourceFile, 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.NodeNext,
      moduleResolution: ts.ModuleResolutionKind.NodeNext,
      esModuleInterop: true,
      skipLibCheck: true,
    },
    fileName: sourceFile,
  });
  if (!transpiled.outputText) {
    console.error('NO OUTPUT', sourceFile, transpiled.diagnostics);
    process.exit(1);
  }
  const outputPath = path.join(distRoot, relative.replace(/\.ts$/, '.js'));
  mkdirSync(path.dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, transpiled.outputText);
}

for (const sourceFile of walk(srcRoot)) {
  const relative = path.relative(srcRoot, sourceFile);
  if (!(relative.includes(`${path.sep}files${path.sep}`) || relative.includes(`${path.sep}templates${path.sep}`))) continue;
  const outputPath = path.join(distRoot, relative);
  mkdirSync(path.dirname(outputPath), { recursive: true });
  copyFileSync(sourceFile, outputPath);
}
