// What only this extension needs. `turbowarp-extension-tools repo check` runs first and checks
// what the whole family shares.
import {execFile} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {promisify} from 'node:util';

interface PackageMetadata {
  name: string;
  version: string;
  homepage?: string;
  scripts?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

interface RepoPolicy {
  packageType: string;
  homepage: string;
  extension: {
    id: string;
    standaloneBundle: string;
    compositionBundle: string;
    compositionTypes: string;
  };
}

interface PackResult {
  files: {path: string}[];
}

const execFileAsync = promisify(execFile);
const errors: string[] = [];

const packageMetadata = JSON.parse(await readFile('package.json', 'utf8')) as PackageMetadata;
const policy = JSON.parse(await readFile('repo-policy.json', 'utf8')) as RepoPolicy;
const readme = await readFile('README.md', 'utf8');
const changelog = await readFile('CHANGELOG.md', 'utf8');
const source = await readFile('src/extension.ts', 'utf8');
const extensionConfigSource = await readFile('src/config.ts', 'utf8');
const bundle = await readFile(policy.extension.standaloneBundle, 'utf8');
const compositionBundle = await readFile(policy.extension.compositionBundle, 'utf8');
const compositionTypes = await readFile(policy.extension.compositionTypes, 'utf8');

checkPolicy();
checkPackageMetadata();
checkReadme();
checkChangelog();
checkRuntimeContract();
await checkPackContents();

if (errors.length > 0) {
  throw new Error(`Repository policy check failed:\n- ${errors.join('\n- ')}`);
}

process.stdout.write('Repository policy is aligned.\n');

function checkPolicy() {
  if (policy.packageType !== 'extension-composition') {
    errors.push('repo-policy.json packageType must be extension-composition');
  }
  if (policy.homepage !== 'pages') errors.push('repo-policy.json homepage must record Pages as the user entrypoint');
}

function checkPackageMetadata() {
  if (packageMetadata.homepage !== 'https://kubohiroya.github.io/turbowarp-runtime-expression/') {
    errors.push('package.json homepage must point to the Pages user guide');
  }
  if (packageMetadata.devDependencies?.['@kubohiroya/vite-plugin-turbowarp-extension'] !== '^1.1.0') {
    errors.push('package.json must depend on @kubohiroya/vite-plugin-turbowarp-extension ^1.1.0');
  }
  for (const command of ['build', 'prepack']) {
    if (/\bnpm run\b/u.test(packageMetadata.scripts?.[command] ?? '')) {
      errors.push(`package.json ${command} must use pnpm commands`);
    }
  }
}

function checkReadme() {
  const installLine = `pnpm add --save-exact ${packageMetadata.name}@${packageMetadata.version}`;
  const cdnUrl = `https://cdn.jsdelivr.net/npm/${packageMetadata.name}@${packageMetadata.version}/dist/runtime-expression.js`;
  if (!readme.includes(installLine)) errors.push('README.md install example must match package version');
  if (!readme.includes(cdnUrl)) errors.push('README.md CDN URL must match package version');
  if (!readme.includes('corepack enable') || !readme.includes('pnpm install --frozen-lockfile')) {
    errors.push('README.md must document the Node/pnpm baseline');
  }
  if (!readme.includes('SPDX-License-Identifier: MPL-2.0')) {
    errors.push('README.md License section must include the SPDX identifier');
  }
}

function checkChangelog() {
  if (!changelog.includes(`## ${packageMetadata.version} `)) {
    errors.push('CHANGELOG.md must contain the current package version section');
  }
  if (!changelog.includes(`@kubohiroya/turbowarp-runtime-expression@${previousMinorVersion(packageMetadata.version)}`)) {
    errors.push('CHANGELOG.md must document rollback to the previous minor version');
  }
}

function checkRuntimeContract() {
  // src/config.ts is the one source for this metadata; src/extension.ts reads it.
  if (!extensionConfigSource.includes("id: 'kubohiroyaruntimeexpression'")) {
    errors.push('src/config.ts must retain Runtime Expression extension ID');
  }
  if (!source.includes(`EXTENSION_VERSION = '${packageMetadata.version}'`)) {
    errors.push('src/extension.ts EXTENSION_VERSION must match package version');
  }
  if (!bundle.includes('// ID: kubohiroyaruntimeexpression')) {
    errors.push('dist/runtime-expression.js must retain Runtime Expression extension ID');
  }
  if (!compositionBundle.includes('createRuntimeExpressionComposition')) {
    errors.push('dist/composition.js must retain the Composition API');
  }
  if (!compositionTypes.includes('createRuntimeExpressionComposition')) {
    errors.push('dist/types/composition.d.ts must retain Composition API types');
  }
}

async function checkPackContents() {
  const {stdout} = await execFileAsync('npm', ['pack', '--dry-run', '--ignore-scripts', '--json']);
  const [pack] = JSON.parse(stdout) as PackResult[];
  if (!pack) {
    errors.push('npm pack must report a package');
    return;
  }
  const files = new Set(pack.files.map((file) => file.path));
  for (const file of [policy.extension.compositionBundle, policy.extension.compositionTypes]) {
    if (!files.has(file)) errors.push(`npm pack must include ${file}`);
  }
}

function previousMinorVersion(version: string): string {
  const [major, minor] = version.split('.').map(Number);
  return `${major}.${(minor ?? 0) - 1}.0`;
}
