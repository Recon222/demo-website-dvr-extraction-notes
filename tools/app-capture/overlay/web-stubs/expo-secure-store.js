// Capture stand-in: localStorage in place of the keychain. Not secure, and not meant to be.
const get = key => { try { return window.localStorage.getItem('securestore:' + key) } catch { return null } }
const set = (key, value) => { try { window.localStorage.setItem('securestore:' + key, value) } catch {} }
const del = key => { try { window.localStorage.removeItem('securestore:' + key) } catch {} }

export const AFTER_FIRST_UNLOCK = 0
export const AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY = 1
export const ALWAYS = 2
export const WHEN_PASSCODE_SET_THIS_DEVICE_ONLY = 3
export const ALWAYS_THIS_DEVICE_ONLY = 4
export const WHEN_UNLOCKED = 5
export const WHEN_UNLOCKED_THIS_DEVICE_ONLY = 6

export async function isAvailableAsync() { return true }
export async function getItemAsync(key) { return get(key) }
export async function setItemAsync(key, value) { set(key, String(value)) }
export async function deleteItemAsync(key) { del(key) }
export function getItem(key) { return get(key) }
export function setItem(key, value) { set(key, String(value)) }
export function canUseBiometricAuthentication() { return false }
