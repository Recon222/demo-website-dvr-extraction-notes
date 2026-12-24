// Capture stand-in for the system document picker: it "picks" the fictional request PDF without
// showing a file dialog. The phone shows the iOS Files sheet at this point; the footage does not.
export async function getDocumentAsync() {
  const name = (typeof window !== 'undefined' && window.__captureRequestName) || 'Video request.pdf'
  return { canceled: false, assets: [{ uri: 'file:///capture/documents/inbox/' + encodeURIComponent(name), name, mimeType: 'application/pdf', size: 48213, lastModified: Date.now() }] }
}
