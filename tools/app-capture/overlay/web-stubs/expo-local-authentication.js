// Capture stand-in for expo-local-authentication: reports Face ID hardware with a face enrolled
// and approves every prompt. It lets the app's own Security settings and lock screens run in a
// browser. Nothing is authenticated, and no system Face ID sheet is drawn.
export const AuthenticationType = { FINGERPRINT: 1, FACIAL_RECOGNITION: 2, IRIS: 3 }
export const SecurityLevel = { NONE: 0, SECRET: 1, BIOMETRIC_WEAK: 2, BIOMETRIC_STRONG: 3 }
export async function hasHardwareAsync() { return true }
export async function isEnrolledAsync() { return true }
export async function supportedAuthenticationTypesAsync() { return [AuthenticationType.FACIAL_RECOGNITION] }
export async function getEnrolledLevelAsync() { return SecurityLevel.BIOMETRIC_STRONG }
export async function authenticateAsync() {
  // About as long as a Face ID glance.
  await new Promise(resolve => setTimeout(resolve, 900))
  return { success: true }
}
export async function cancelAuthenticate() {}
