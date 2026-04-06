const path = require('path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const sharedDir = path.resolve(__dirname, 'shared');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  // Let Metro watch the shared directory outside the project root
  watchFolders: [sharedDir],
  resolver: {
    // Map @shared/* → <root>/shared/*
    // e.g. import { currentUser } from '@shared/data/user'
    extraNodeModules: {
      '@shared': sharedDir,
    },
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
