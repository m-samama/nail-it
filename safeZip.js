// safeZip.js (patched)
const fs = require('fs');
const path = require('path');
const {execSync} = require('child_process');

const PROJECT_NAME = 'NailIt.zip';
const SECRET_PATTERNS = [
  /AIza[0-9A-Za-z\-_]{35}/g, // Firebase
  /sk_live_[0-9a-zA-Z]+/g, // Stripe
  /Bearer\s[0-9a-zA-Z\-_]+/g,
  /api_key\s*=\s*['"][^'"]+['"]/gi,
  /auth_token\s*=\s*['"][^'"]+['"]/gi,
  /['"]?secret['"]?\s*[:=]\s*['"][^'"]+['"]/gi,
];

const SENSITIVE_PATHS = [
  '.env',
  '.env.*',
  'google-services.json',
  'ios/Runner/GoogleService-Info.plist',
  'ios/nailit/GoogleService-Info.plist',
  'android/app/*.keystore',
  'android/app/build/**',
  'ios/Pods/**',
  'ios/build/**',
  'node_modules',
  '.git',
  '*.DS_Store',
];

function scanForSecrets(dir = '.') {
  let suspiciousFiles = [];

  function walk(currentPath) {
    const entries = fs.readdirSync(currentPath, {withFileTypes: true});
    for (const entry of entries) {
      const fullPath = path.join(currentPath, entry.name);

      // Skip folders we never want to scan
      const skipDirs = [
        'node_modules',
        '.git',
        'android/app/build',
        'ios/build',
        'ios/Pods',
      ];
      if (skipDirs.some(skip => fullPath.includes(skip))) continue;

      if (entry.isDirectory()) {
        walk(fullPath);
      } else {
        try {
          const content = fs.readFileSync(fullPath, 'utf-8');
          for (const pattern of SECRET_PATTERNS) {
            if (pattern.test(content)) {
              suspiciousFiles.push(fullPath);
              break;
            }
          }
        } catch (e) {
          console.warn(`⚠️ Skipped unreadable file: ${fullPath}`);
        }
      }
    }
  }

  walk(dir);
  return suspiciousFiles;
}

function zipProject() {
  const excludeArgs = SENSITIVE_PATHS.map(p => `-x "${p}"`).join(' ');
  const zipCommand = `zip -r ${PROJECT_NAME} . ${excludeArgs}`;
  console.log('📦 Creating safe zip...');
  execSync(zipCommand, {stdio: 'inherit'});
  console.log(`✅ Zip created: ${PROJECT_NAME}`);
}

const secrets = scanForSecrets();

if (secrets.length > 0) {
  console.warn('⚠️ Potential secrets found in:');
  secrets.forEach(f => console.warn(`   - ${f}`));
  console.warn('\n❌ Aborting zip. Clean your files first.');
  process.exit(1);
} else {
  zipProject();
}
