import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.melody.musicplayer',
  appName: 'Melody',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
