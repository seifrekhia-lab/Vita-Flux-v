const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Stronger fix for Windows "node:sea" error
config.resolver.extraNodeModules = {
  'node:sea': 'node:sea',
  'node:test': 'node:test'
};

// Disable package exports to prevent searching for sea modules
config.resolver.unstable_enablePackageExports = false;

module.exports = config;
