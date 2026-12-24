// Capture stand-in for react-native-web's empty Alert: a dark iOS-style alert drawn in the DOM,
// so confirm dialogs can be seen and tapped. It is a look-alike of the system alert, not the app's
// own UI, and the EDL says so.
function alert(title, message, buttons, options) {
  const list = Array.isArray(buttons) && buttons.length ? buttons : [{ text: 'OK' }]
  const scrim = document.createElement('div')
  scrim.setAttribute('data-capture-alert', '')
  scrim.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.42);opacity:0;transition:opacity 160ms ease;font-family:-apple-system,system-ui,"SF Pro Text","Inter",sans-serif'
  const card = document.createElement('div')
  card.setAttribute('role', 'alertdialog')
  card.style.cssText = 'width:270px;border-radius:14px;background:rgba(37,37,40,0.96);color:#fff;text-align:center;overflow:hidden;transform:scale(1.08);transition:transform 160ms ease;box-shadow:0 12px 40px rgba(0,0,0,0.45)'
  const body = document.createElement('div')
  body.style.cssText = 'padding:19px 16px 15px'
  const heading = document.createElement('div')
  heading.textContent = title ?? ''
  heading.style.cssText = 'font-size:17px;font-weight:600;line-height:22px'
  body.appendChild(heading)
  if (message) {
    const text = document.createElement('div')
    text.textContent = message
    text.style.cssText = 'font-size:13px;line-height:18px;margin-top:3px;white-space:pre-wrap'
    body.appendChild(text)
  }
  card.appendChild(body)
  const row = document.createElement('div')
  // iOS stacks the buttons when there are more than two or a label is too long to sit side by side.
  const stacked = list.length > 2 || list.some(button => String(button.text ?? '').length > 13)
  row.style.cssText = `display:flex;flex-direction:${stacked ? 'column' : 'row'};border-top:0.5px solid rgba(84,84,88,0.65)`
  const close = button => {
    scrim.style.opacity = '0'
    setTimeout(() => scrim.remove(), 170)
    if (button && typeof button.onPress === 'function') button.onPress()
  }
  list.forEach((button, index) => {
    const el = document.createElement('button')
    el.type = 'button'
    el.textContent = button.text ?? 'OK'
    const tone = button.style === 'destructive' ? '#ff453a' : '#0a84ff'
    const weight = button.style === 'cancel' || (list.length === 1) ? 600 : 400
    el.style.cssText = `flex:1;min-height:44px;padding:11px 8px;background:none;border:none;color:${tone};font-size:17px;font-weight:${weight};font-family:inherit;cursor:pointer;` +
      (index > 0 ? (stacked ? 'border-top:0.5px solid rgba(84,84,88,0.65)' : 'border-left:0.5px solid rgba(84,84,88,0.65)') : '')
    el.addEventListener('click', () => close(button))
    row.appendChild(el)
  })
  card.appendChild(row)
  scrim.appendChild(card)
  document.body.appendChild(scrim)
  requestAnimationFrame(() => { scrim.style.opacity = '1'; card.style.transform = 'scale(1)' })
  void options
}

const Alert = { alert, prompt: alert }
export default Alert
module.exports = Alert
module.exports.default = Alert
