import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'in.aiims.bunkbuddy',
  appName: 'BunkBuddy',
  webDir: 'dist',
  bundledWebRuntime: false,
  backgroundColor: '#0A0806',
  server: {
    androidScheme: 'https',
    cleartext: false,
  },
  plugins: {
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0A0806',
      overlaysWebView: true,
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_bunkbuddy',
      iconColor: '#000000',
      sound: 'beep.wav',
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
};

export default config;
