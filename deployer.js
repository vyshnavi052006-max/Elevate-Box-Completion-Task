import { spawn } from 'node:child_process';
import { config } from '../config.js';

export async function deployWebsite(site) {
  if (config.hostingProvider === 'netlify-cli') {
    return deployWithNetlifyCli(site);
  }

  return {
    provider: 'local',
    url: `${config.appBaseUrl.replace(/\/$/, '')}/sites/${site.siteId}/`,
    logs: ['Local deployment selected. Site is served by the Node app.']
  };
}

async function deployWithNetlifyCli(site) {
  if (!config.netlifyAuthToken) {
    throw new Error('NETLIFY_AUTH_TOKEN is required for netlify-cli deployment.');
  }

  const args = [
    'netlify-cli',
    'deploy',
    '--prod',
    '--json',
    '--dir',
    site.outputDir,
    '--auth',
    config.netlifyAuthToken,
    '--message',
    `Generated ${site.siteId}`
  ];

  const result = await runCommand('npx', args);
  const parsed = JSON.parse(result.stdout);
  return {
    provider: 'netlify-cli',
    url: parsed.deploy_url || parsed.url || parsed.ssl_url,
    logs: result.stderr ? [result.stderr] : []
  };
}

function runCommand(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { shell: process.platform === 'win32' });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(`${command} exited with ${code}: ${stderr || stdout}`));
    });
  });
}
