const { spawn } = require('node:child_process');
const { createServer } = require('node:http');
const { join } = require('node:path');
const { mkdtempSync, readFileSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');

const pluginRoot = join(__dirname, '..', 'nx-clean-architecture', 'plugin');
const generators = JSON.parse(readFileSync(join(pluginRoot, 'generators.json'), 'utf8')).generators;
const port = Number(process.env.PREVIEW_PORT || 8787);

function sendJson(response, status, body) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  response.end(JSON.stringify(body));
}

function runPreview(generator, options) {
  return new Promise((resolve, reject) => {
    const dir = mkdtempSync(join(tmpdir(), 'preview-'));
    const outputFile = join(dir, 'result.json');
    const child = spawn(process.execPath, [join(pluginRoot, 'scripts', 'preview.cjs')], {
      cwd: process.cwd(),
      env: { ...process.env, PREVIEW_OUTPUT: outputFile },
      stdio: ['pipe', 'ignore', 'pipe'],
    });
    let stderr = '';
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', chunk => (stderr += chunk));
    child.on('error', reject);
    child.on('close', code => {
      if (code !== 0) {
        rmSync(dir, { recursive: true, force: true });
        reject(new Error(stderr.trim() || `preview exited with code ${code}`));
        return;
      }
      try {
        const result = JSON.parse(readFileSync(outputFile, 'utf8'));
        rmSync(dir, { recursive: true, force: true });
        resolve(result);
      } catch (error) {
        rmSync(dir, { recursive: true, force: true });
        reject(new Error(`Invalid preview JSON: ${error.message}\n${stderr.slice(0, 500)}`));
      }
    });
    child.stdin.end(JSON.stringify({ generator, options }));
  });
}

const server = createServer(async (request, response) => {
  if (request.method === 'OPTIONS') {
    sendJson(response, 204, {});
    return;
  }

  if (request.url === '/health') {
    sendJson(response, 200, { ok: true, generators: Object.keys(generators).length });
    return;
  }

  if (request.url === '/api/preview' && request.method === 'POST') {
    let body = '';
    request.setEncoding('utf8');
    request.on('data', chunk => (body += chunk));
    request.on('end', async () => {
      try {
        const input = JSON.parse(body || '{}');
        if (!generators[input.generator]) {
          sendJson(response, 404, { error: `Unknown generator: ${input.generator}` });
          return;
        }
        const result = await runPreview(input.generator, input.options || {});
        sendJson(response, 200, result);
      } catch (error) {
        sendJson(response, 500, { error: error.message });
      }
    });
    return;
  }

  sendJson(response, 404, { error: 'Not found' });
});

server.listen(port, () => {
  console.log(`Generator preview API listening on http://127.0.0.1:${port}`);
});