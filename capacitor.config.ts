import type { CapacitorConfig } from '@capacitor/cli';
import { KeyboardResize } from '@capacitor/keyboard';

const config: CapacitorConfig = {
  appId: 'com.dorosfamd.marketplace',
  appName: 'BAZARX',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
      launchAutoHide: true,
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: false,
      splashImmersive: false,
    },
    SystemBars: {
      insetsHandling: 'native',
      style: 'LIGHT',
      initialViewportFitValueHint: 'cover',
    },
    StatusBar: {
      overlaysWebView: false,
      backgroundColor: '#FFFFFF',
      style: 'LIGHT',
    },
    Keyboard: {
      resize: KeyboardResize.Body,
    },
  },
};

export default config;
