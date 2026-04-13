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
    extraNodeModules: {
      '@shared': sharedDir,
    },
    resolveRequest: (context, moduleName, platform) => {
      if (moduleName.startsWith('@shared/')) {
        const relativePath = moduleName.slice('@shared/'.length);
        return context.resolveRequest(
          context,
          path.join(sharedDir, relativePath),
          platform,
        );
      }
      return context.resolveRequest(context, moduleName, platform);
    },
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
