import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';

/** Light text on the dark theme and dark text on the light theme, in the phone's status bar. */
export const paintBars = (theme: 'dark' | 'light') => {
  if (Capacitor.isNativePlatform()) void SystemBars.setStyle({ style: theme === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {});
};
/** The Android back button goes back inside the app and leaves it only from the first screen. */
export const bindBack = async () => {
  if (!Capacitor.isNativePlatform()) return;
  const { App } = await import('@capacitor/app');
  await App.addListener('backButton', ({ canGoBack }) => { if (canGoBack) window.history.back(); else void App.exitApp(); });
};
