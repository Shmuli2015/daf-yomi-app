const fs = require('fs');
const path = require('path');

const MAVEN_FIRST_REPOSITORIES = `    mavenCentral()
    google()
    gradlePluginPortal()`;

const PORTAL_FIRST_REPOSITORIES = `    gradlePluginPortal()
    google()
    mavenCentral()`;

function patchReactNativeGradlePluginRepositories(contents) {
  if (contents.includes(PORTAL_FIRST_REPOSITORIES)) {
    return contents;
  }
  if (!contents.includes(MAVEN_FIRST_REPOSITORIES)) {
    throw new Error('Unexpected repositories block in @react-native/gradle-plugin/settings.gradle.kts');
  }
  return contents.replace(MAVEN_FIRST_REPOSITORIES, PORTAL_FIRST_REPOSITORIES);
}

function patchInstalledReactNativeGradlePlugin(rootDir) {
  const settingsPath = path.join(
    rootDir,
    'node_modules',
    '@react-native',
    'gradle-plugin',
    'settings.gradle.kts',
  );
  if (!fs.existsSync(settingsPath)) {
    return false;
  }
  const current = fs.readFileSync(settingsPath, 'utf8');
  const next = patchReactNativeGradlePluginRepositories(current);
  if (next !== current) {
    fs.writeFileSync(settingsPath, next, 'utf8');
  }
  return true;
}

if (require.main === module) {
  patchInstalledReactNativeGradlePlugin(path.join(__dirname, '..'));
}

module.exports = {
  MAVEN_FIRST_REPOSITORIES,
  PORTAL_FIRST_REPOSITORIES,
  patchReactNativeGradlePluginRepositories,
  patchInstalledReactNativeGradlePlugin,
};
