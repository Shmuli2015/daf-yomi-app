const { withDangerousMod } = require('@expo/config-plugins');
const { patchInstalledReactNativeGradlePlugin } = require('../scripts/patchReactNativeGradlePluginRepositories');

function withFoojayPluginPortal(config) {
  return withDangerousMod(config, [
    'android',
    async (mod) => {
      patchInstalledReactNativeGradlePlugin(mod.modRequest.projectRoot);
      return mod;
    },
  ]);
}

module.exports = withFoojayPluginPortal;
