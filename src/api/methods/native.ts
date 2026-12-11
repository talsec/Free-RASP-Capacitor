import { Capacitor } from '@capacitor/core';

import { TalsecError, unsupportedOnIos, wrapNative } from '../../errors';
import { Talsec } from '../nativeModules';

const isIos = (): boolean => Capacitor.getPlatform() === 'ios';

/**
 * Android only. Adds an app to the malware whitelist, so it isn't reported as malware.
 */
export const addToWhitelist = async (packageName: string): Promise<void> => {
  if (isIos()) {
    throw unsupportedOnIos('Malware detection');
  }
  await wrapNative('malware-failure', () => Talsec.addToWhitelist({ packageName }));
};

/**
 * Blocks or unblocks screen capture of the app screen.
 */
export const blockScreenCapture = async (enable: boolean): Promise<void> => {
  await wrapNative('talsec-failure', () => Talsec.blockScreenCapture({ enable }));
};

/**
 * Returns whether screen capture of the app screen is blocked.
 */
export const isScreenCaptureBlocked = async (): Promise<boolean> => {
  const { result } = await wrapNative('talsec-failure', () => Talsec.isScreenCaptureBlocked());
  return result;
};

/**
 * Android only. Prevents accessibility services from reading or controlling
 * the app screen.
 */
export const blockScreenControl = async (enable: boolean): Promise<void> => {
  if (isIos()) {
    throw unsupportedOnIos('Screen control blocking');
  }
  await wrapNative('talsec-failure', () => Talsec.blockScreenControl({ enable }));
};

/**
 * Android only. Returns whether screen control is blocked.
 */
export const isScreenControlBlocked = async (): Promise<boolean> => {
  if (isIos()) {
    throw unsupportedOnIos('Screen control blocking');
  }
  const { result } = await wrapNative('talsec-failure', () => Talsec.isScreenControlBlocked());
  return result;
};

/**
 * Android only. Hides overlay windows of other apps over the app screen.
 * Requires Android 12+ and the `HIDE_OVERLAY_WINDOWS` permission.
 *
 * @returns whether the request was applied
 */
export const blockOverlayWindows = async (enable: boolean): Promise<boolean> => {
  if (isIos()) {
    throw unsupportedOnIos('Overlay windows blocking');
  }
  const { result } = await wrapNative('talsec-failure', () => Talsec.blockOverlayWindows({ enable }));
  return result;
};

/**
 * Android only. Returns whether overlay windows of other apps are hidden.
 */
export const isOverlayWindowsBlocked = async (): Promise<boolean> => {
  if (isIos()) {
    throw unsupportedOnIos('Overlay windows blocking');
  }
  const { result } = await wrapNative('talsec-failure', () => Talsec.isOverlayWindowsBlocked());
  return result;
};

/**
 * Android only. Starts the ongoing call (cellular and VoIP) detection.
 * Call states are reported through the `ongoingCall` threat action.
 */
export const startOngoingCallDetection = async (): Promise<void> => {
  if (isIos()) {
    throw unsupportedOnIos('Ongoing call detection');
  }
  await wrapNative('talsec-failure', () => Talsec.startOngoingCallDetection());
};

/**
 * Android only. Stops the ongoing call detection.
 */
export const stopOngoingCallDetection = async (): Promise<void> => {
  if (isIos()) {
    throw unsupportedOnIos('Ongoing call detection');
  }
  await wrapNative('talsec-failure', () => Talsec.stopOngoingCallDetection());
};

/**
 * Stores an external ID, sent to the backend with the security logs.
 */
export const storeExternalId = async (data: string): Promise<void> => {
  await wrapNative('external-id-failure', () => Talsec.storeExternalId({ data }));
};

/**
 * Removes the stored external ID.
 */
export const removeExternalId = async (): Promise<void> => {
  await wrapNative('external-id-failure', () => Talsec.removeExternalId());
};

/**
 * Android only. Returns the app icon of the given package as a base64-encoded PNG.
 */
export const getAppIcon = async (packageName: string): Promise<string> => {
  if (isIos()) {
    throw unsupportedOnIos('App icon retrieval for malware detection');
  }
  const { result } = await wrapNative('malware-failure', () => Talsec.getAppIcon({ packageName }));
  if (typeof result !== 'string') {
    throw new TalsecError('malware-failure', 'App icon is not available');
  }
  return result;
};

/**
 * Android only. Decrypts packed data protected by a key bound to the app. The key never leaves the SDK.
 * Can be called before `startFreeRASP`.
 *
 * @param data base64-encoded packed data
 * @returns base64-encoded decrypted data
 * @throws {TalsecError} with the `packed-data-failure` code when the input is not valid base64, or when the
 * packed data is invalid or cannot be decrypted or authenticated
 */
export const decryptPackedData = async (data: string): Promise<string> => {
  if (isIos()) {
    throw unsupportedOnIos('Packed data decryption');
  }
  const { result } = await wrapNative('packed-data-failure', () => Talsec.decryptPackedData({ data }));
  if (typeof result !== 'string') {
    throw new TalsecError('packed-data-failure', 'Decrypted data is not available');
  }
  return result;
};
