import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.voltmaster.electrical',
  appName: 'VoltMaster',
  webDir: 'dist',
  backgroundColor: '#030406',
  android: { allowMixedContent: false },
};

export default config;
