// Capture stand-in for the native PDF text extractor: returns the text of the fictional request
// (set by the capture stage as window.__captureRequestText). No PDF is parsed.
const text = () => (typeof window !== 'undefined' && window.__captureRequestText) || ''
export function isAvailable() { return true }
export async function extractText() { return text() }
export async function extractTextFromPage() { return text() }
export async function extractTextWithInfo() { return { text: text(), pageCount: 1, success: true } }
export async function getPageCount() { return 1 }
