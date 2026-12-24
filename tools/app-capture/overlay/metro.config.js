// Web-only Metro config for capturing the app in a browser. It is copied into a scratch clone
// by tools/app-capture/setup.sh and never lands in the app repository.
const path = require('path')
const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)
// expo-sqlite's web build loads wa-sqlite as an asset.
config.resolver.assetExts.push('wasm')

const stub = name => path.join(__dirname, 'web-stubs', name)
// Native-only packages, replaced for the web bundle only.
const ALIASES = {
  '@rnmapbox/maps': stub('rnmapbox-maps.js'),
  'expo-secure-store': stub('expo-secure-store.js'),
  'expo-file-system/legacy': stub('expo-file-system-legacy.js'),
  'expo-file-system': stub('expo-file-system-legacy.js'),
  'react-native-webview': stub('react-native-webview.js'),
  '@react-native-ml-kit/text-recognition': stub('mlkit-text-recognition.js'),
  'expo-document-picker': stub('expo-document-picker.js'),
  'expo-pdf-text-extract': stub('expo-pdf-text-extract.js'),
  'react-native-vision-camera': stub('vision-camera.js'),
  'react-native-udp': stub('react-native-udp.js'),
  'expo-local-authentication': stub('expo-local-authentication.js'),
}

const defaultResolve = config.resolver.resolveRequest
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web') {
    if (ALIASES[moduleName]) return { type: 'sourceFile', filePath: ALIASES[moduleName] }
    // tslib's package entry for bundlers re-exports through a default import that comes out
    // undefined here, which crashes the media library. Its plain ES module build has no such step.
    if (moduleName === 'tslib') return { type: 'sourceFile', filePath: path.join(__dirname, 'node_modules/tslib/tslib.es6.js') }
    const resolved = (defaultResolve ?? context.resolveRequest)(context, moduleName, platform)
    // react-native-web's Alert is an empty method. Match the resolved file: Metro reaches it by
    // more than one specifier.
    if (resolved.type === 'sourceFile' && /react-native-web[\\/]dist[\\/](cjs[\\/])?exports[\\/]Alert[\\/]index\.js$/.test(resolved.filePath)) {
      return { type: 'sourceFile', filePath: stub('rnw-alert.js') }
    }
    return resolved
  }
  return (defaultResolve ?? context.resolveRequest)(context, moduleName, platform)
}

module.exports = config
