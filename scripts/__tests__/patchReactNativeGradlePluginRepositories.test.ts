const {
  MAVEN_FIRST_REPOSITORIES,
  PORTAL_FIRST_REPOSITORIES,
  patchReactNativeGradlePluginRepositories,
} = require('../patchReactNativeGradlePluginRepositories');

const SAMPLE_SETTINGS = `pluginManagement {
  repositories {
${MAVEN_FIRST_REPOSITORIES}
  }
}

plugins { id("org.gradle.toolchains.foojay-resolver-convention").version("1.0.0") }
`;

describe('patchReactNativeGradlePluginRepositories', () => {
  it('moves Gradle Plugin Portal ahead of Maven Central and Google', () => {
    const patched = patchReactNativeGradlePluginRepositories(SAMPLE_SETTINGS);
    expect(patched).toContain(PORTAL_FIRST_REPOSITORIES);
    expect(patched).not.toContain(MAVEN_FIRST_REPOSITORIES);
    expect(patched.indexOf('gradlePluginPortal()')).toBeLessThan(patched.indexOf('mavenCentral()'));
  });

  it('leaves an already patched settings file unchanged', () => {
    const patched = patchReactNativeGradlePluginRepositories(SAMPLE_SETTINGS);
    expect(patchReactNativeGradlePluginRepositories(patched)).toBe(patched);
  });

  it('throws when the repositories block is missing', () => {
    expect(() => patchReactNativeGradlePluginRepositories('plugins {}')).toThrow(
      'Unexpected repositories block',
    );
  });
});
