import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'in.aiims.bunkbuddy',
  appName: 'BunkBuddy',
  webDir: 'dist',
  backgroundColor: '#FAF7F2',
  server: {
    androidScheme: 'https',
    cleartext: false,
  },
  plugins: {
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#F5F5F7',
      overlaysWebView: false,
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
