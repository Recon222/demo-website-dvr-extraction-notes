// Capture stand-in for ML Kit text recognition, which has no web build. It returns the clock
// text of the camera fixture (set by the capture stage as window.__captureOcrText) as one
// high-confidence line. The app's own parsing, confidence tiers and offset maths run on it.
// This is a stubbed read, not OCR, and the EDL lists it.
async function recognize() {
  const text = (typeof window !== 'undefined' && window.__captureOcrText) || ''
  const frame = { left: 0, top: 0, width: 600, height: 60 }
  const element = word => ({ text: word, frame, cornerPoints: [], confidence: 0.97, recognizedLanguages: [] })
  const line = { text, frame, cornerPoints: [], confidence: 0.97, recognizedLanguages: [], elements: text.split(/\s+/).filter(Boolean).map(element) }
  return { text, blocks: text ? [{ text, frame, cornerPoints: [], recognizedLanguages: [], lines: [line] }] : [] }
}
const TextRecognition = { recognize }
const TextRecognitionScript = { LATIN: 'Latin', CHINESE: 'Chinese', DEVANAGARI: 'Devanagari', JAPANESE: 'Japanese', KOREAN: 'Korean' }
module.exports = TextRecognition
module.exports.default = TextRecognition
module.exports.TextRecognitionScript = TextRecognitionScript
