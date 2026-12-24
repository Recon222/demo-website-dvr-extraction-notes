// Capture stand-in for react-native-webview: an iframe. The app hands it the report HTML it
// generated; the browser renders the same document the phone's WebView would.
const React = require('react')

const WebView = React.forwardRef(function WebView(props, ref) {
  const { source, style, onLoadStart, onLoadEnd, onLoad, testID } = props
  const frame = React.useRef(null)
  React.useImperativeHandle(ref, () => ({
    reload() {}, goBack() {}, goForward() {}, stopLoading() {}, injectJavaScript() {}, postMessage() {}, requestFocus() {},
  }))
  React.useEffect(() => { if (onLoadStart) onLoadStart({ nativeEvent: {} }) }, [])
  const flat = Array.isArray(style) ? Object.assign({}, ...style.flat(Infinity).filter(Boolean)) : style || {}
  const event = { nativeEvent: { url: 'about:srcdoc', loading: false, title: '', canGoBack: false, canGoForward: false } }
  const done = () => { if (onLoad) onLoad(event); if (onLoadEnd) onLoadEnd(event) }
  const common = { ref: frame, 'data-testid': testID, onLoad: done, style: { border: 'none', width: '100%', height: '100%', flex: 1, backgroundColor: flat.backgroundColor || '#fff' } }
  if (source && typeof source.html === 'string') return React.createElement('iframe', { ...common, srcDoc: source.html, sandbox: 'allow-same-origin' })
  return React.createElement('iframe', { ...common, src: source && source.uri })
})

module.exports = { WebView, default: WebView }
