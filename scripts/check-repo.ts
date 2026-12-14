import {execFile} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {promisify} from 'node:util';

interface PackageMetadata {
  name: string;
  version: string;
  description?: string;
  author?: {name: string; email: string; url: string};
  license?: string;
  homepage?: string;
  packageManager?: string;
  engines?: {node?: string};
  repository?: {url?: string};
  bugs?: {url?: string};
  files?: string[];
  bin?: string | Record<string, string>;
  main?: string;
  types?: string;
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
}

interface RepoPolicy {
  schemaVersion: number;
  productName: string;
  packageType: string;
  licensePolicy: string;
  packageManager: string;
  homepage: string;
  node: {
    minimum: string;
  };
  extension: {
    id: string;
    standaloneBundle: string;
    compositionBundle: string;
    compositionTypes: string;
  };
  exceptions: {
    compositionApi: boolean;
    expressionSemantics: boolean;
    legacyOpcodeCompatibility: boolean;
  };
}

interface PackResult {
  version: string;
  files: {path: string}[];
}

const execFileAsync = promisify(execFile);
const errors: string[] = [];

const packageMetadata = JSON.parse(await readFile('package.json', 'utf8')) as PackageMetadata;
const policy = JSON.parse(await readFile('repo-policy.json', 'utf8')) as RepoPolicy;
const readme = await readFile('README.md', 'utf8');
const changelog = await readFile('CHANGELOG.md', 'utf8');
const license = await readFile('LICENSE', 'utf8');
const source = await readFile('src/extension.ts', 'utf8');
const extensionConfigSource = await readFile('src/config.ts', 'utf8');
const bundle = await readFile(policy.extension.standaloneBundle, 'utf8');
const compositionBundle = await readFile(policy.extension.compositionBundle, 'utf8');
const compositionTypes = await readFile(policy.extension.compositionTypes, 'utf8');

checkPolicy();
checkPackageMetadata();
checkReadme();
checkChangelog();
checkLicense();
checkRuntimeContract();
await checkPackContents();

if (errors.length > 0) {
  throw new Error(`Repository policy check failed:\n- ${errors.join('\n- ')}`);
}

process.stdout.write('Repository policy is aligned.\n');

function checkPolicy() {
  if (policy.schemaVersion !== 1) errors.push('repo-policy.json schemaVersion must be 1');
  if (policy.productName !== 'TurboWarp-Runtime-Expression') {
    errors.push('repo-policy.json productName must be TurboWarp-Runtime-Expression');
  }
  if (policy.packageType !== 'extension-composition') {
    errors.push('repo-policy.json packageType must be extension-composition');
  }
  if (policy.licensePolicy !== 'mpl-2.0') errors.push('repo-policy.json licensePolicy must be mpl-2.0');
  if (policy.packageManager !== 'pnpm') errors.push('repo-policy.json packageManager must be pnpm');
  if (policy.homepage !== 'pages') errors.push('repo-policy.json homepage must record Pages as the user entrypoint');
  if (policy.node?.minimum !== '24') errors.push('repo-policy.json node.minimum must be 24');
}

function checkPackageMetadata() {
  if (
    typeof packageMetadata.author !== 'object' ||
    packageMetadata.author === null ||
    Array.isArray(packageMetadata.author) ||
    packageMetadata.author.name !== 'Hiroya Kubo' ||
    packageMetadata.author.email !== 'hiroya@cuc.ac.jp' ||
    packageMetadata.author.url !== 'https://github.com/kubohiroya'
  ) {
    errors.push('package.json author must use the approved name, email, and URL');
  }
  for (const key of ['description', 'license', 'homepage', 'packageManager'] as const) {
    const value = packageMetadata[key];
    if (typeof value !== 'string' || value.trim().length === 0) {
      errors.push(`package.json ${key} must be a non-empty string`);
    }
  }
  if (packageMetadata.license !== 'MPL-2.0') errors.push('package.json license must be MPL-2.0');
  if (packageMetadata.homepage !== 'https://kubohiroya.github.io/turbowarp-runtime-expression/') {
    errors.push('package.json homepage must point to the Pages user guide');
  }
  if (packageMetadata.engines?.node !== '^22.18.0 || >=24') errors.push('package.json engines.node must be ^22.18.0 || >=24');
  if (packageMetadata.packageManager !== 'pnpm@11.28.8') {
    errors.push('package.json packageManager must pin pnpm@11.28.8');
  }
  if (packageMetadata.devDependencies?.['@kubohiroya/vite-plugin-turbowarp-extension'] !== '^0.12.0') {
    errors.push('package.json must depend on @kubohiroya/vite-plugin-turbowarp-extension ^0.12.0');
  }
  for (const command of ['build', 'docs:check', 'check:dist', 'check', 'prepack']) {
    if (/\bnpm run\b/u.test(packageMetadata.scripts?.[command] ?? '')) {
      errors.push(`package.json ${command} must use pnpm commands`);
    }
  }
}

function checkReadme() {
  if (!readme.startsWith(`# ${policy.productName}\n`)) {
    errors.push('README.md H1 must match repo-policy.json productName');
  }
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

function checkLicense() {
  if (!license.startsWith('Mozilla Public License Version 2.0\n==================================')) {
    errors.push('LICENSE must contain the Mozilla Public License Version 2.0 full text');
  }
  if (!license.includes('Exhibit A - Source Code Form License Notice')) {
    errors.push('LICENSE must include the MPL-2.0 Exhibit A text');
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
  for (const file of [
    'README.md',
    'LICENSE',
    'CHANGELOG.md',
    policy.extension.standaloneBundle,
    policy.extension.compositionBundle,
    policy.extension.compositionTypes
  ]) {
    if (!files.has(file)) errors.push(`npm pack must include ${file}`);
  }
  if (pack.version !== packageMetadata.version) {
    errors.push('npm pack version must match package.json version');
  }
}

function previousMinorVersion(version: string): string {
  const [major, minor] = version.split('.').map(Number);
  return `${major}.${(minor ?? 0) - 1}.0`;
}
