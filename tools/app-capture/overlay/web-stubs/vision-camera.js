// Capture stand-in for react-native-vision-camera on the web: a <video> fed by getUserMedia,
// with takePhoto() drawing the current frame to a JPEG blob. Enough for the app's own capture
// screen, review step and library to run. Video recording is not implemented.
const React = require('react')

let photoCount = 0
let cameraStatus = 'not-determined'
let micStatus = 'not-determined'
const listeners = new Set()
const notify = () => listeners.forEach(fn => fn())
const useStatus = read => {
  const [, bump] = React.useReducer(n => n + 1, 0)
  React.useEffect(() => { listeners.add(bump); return () => listeners.delete(bump) }, [])
  return read()
}
async function ask(kind) {
  try {
    const stream = await navigator.mediaDevices.getUserMedia(kind === 'camera' ? { video: true } : { audio: true })
    stream.getTracks().forEach(track => track.stop())
    if (kind === 'camera') cameraStatus = 'granted'
    else micStatus = 'granted'
  } catch {
    if (kind === 'camera') cameraStatus = 'denied'
    else micStatus = 'denied'
  }
  notify()
  return kind === 'camera' ? cameraStatus : micStatus
}

const DEVICE = {
  id: 'capture-back', position: 'back', name: 'Back Camera', hasFlash: true, hasTorch: true, minZoom: 1, maxZoom: 10, neutralZoom: 1,
  physicalDevices: ['wide-angle-camera'], isMultiCam: false, supportsFocus: true, supportsLowLightBoost: false, supportsRawCapture: false,
  minExposure: -2, maxExposure: 2, hardwareLevel: 'full', sensorOrientation: 'portrait',
  formats: [{ photoWidth: 4032, photoHeight: 3024, videoWidth: 1920, videoHeight: 1080, minFps: 1, maxFps: 60, maxISO: 3200, minISO: 34, fieldOfView: 70, supportsVideoHdr: false, supportsPhotoHdr: false, supportsDepthCapture: false, autoFocusSystem: 'phase-detection', videoStabilizationModes: ['off'] }],
}

class Camera extends React.Component {
  static getCameraPermissionStatus() { return cameraStatus }
  static getMicrophonePermissionStatus() { return micStatus }
  static getLocationPermissionStatus() { return 'granted' }
  static async requestCameraPermission() { return ask('camera') }
  static async requestMicrophonePermission() { return ask('microphone') }
  static async requestLocationPermission() { return 'granted' }
  static getAvailableCameraDevices() { return [DEVICE] }
  static addCameraDevicesChangedListener() { return { remove() {} } }

  video = React.createRef()
  stream = null

  async componentDidMount() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      if (this.video.current) {
        this.video.current.srcObject = this.stream
        await this.video.current.play().catch(() => {})
      }
      if (this.props.onInitialized) this.props.onInitialized()
      if (this.props.onStarted) this.props.onStarted()
    } catch (error) {
      if (this.props.onError) this.props.onError({ code: 'device/no-device', message: String(error) })
    }
  }
  componentWillUnmount() { if (this.stream) this.stream.getTracks().forEach(track => track.stop()) }

  async takePhoto() {
    const video = this.video.current
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth || 720
    canvas.height = video.videoHeight || 1280
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.92))
    if (this.props.onShutter) this.props.onShutter({ type: 'photo' })
    // The app expects a file on disk; park the blob at a path in the stand-in file system.
    photoCount += 1
    const path = `/capture/cache/camera/photo-${photoCount}.jpg`
    if (window.__captureFsRegister) window.__captureFsRegister('file://' + path, URL.createObjectURL(blob))
    return { path, width: canvas.width, height: canvas.height, isRawPhoto: false, orientation: 'portrait', isMirrored: false }
  }
  async takeSnapshot() { return this.takePhoto() }
  startRecording({ onRecordingError } = {}) { if (onRecordingError) onRecordingError({ code: 'capture/recorder-error', message: 'Video recording is not available in the capture build' }) }
  async stopRecording() {}
  async pauseRecording() {}
  async resumeRecording() {}
  async cancelRecording() {}
  async focus() {}

  render() {
    const flat = Array.isArray(this.props.style) ? Object.assign({}, ...this.props.style.flat(Infinity).filter(Boolean)) : this.props.style || {}
    return React.createElement('video', {
      ref: this.video, autoPlay: true, muted: true, playsInline: true,
      style: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, width: '100%', height: '100%', objectFit: 'cover', backgroundColor: '#000', ...(flat.flex ? { flex: flat.flex } : {}) },
    })
  }
}

const permission = (kind) => () => {
  const status = useStatus(() => (kind === 'camera' ? cameraStatus : micStatus))
  return { hasPermission: status === 'granted', requestPermission: async () => (await ask(kind)) === 'granted' }
}

module.exports = {
  Camera,
  useCameraDevice: () => DEVICE,
  useCameraDevices: () => [DEVICE],
  useCameraFormat: device => (device ? device.formats[0] : undefined),
  useCameraPermission: permission('camera'),
  useMicrophonePermission: permission('microphone'),
  useLocationPermission: () => ({ hasPermission: true, requestPermission: async () => true }),
  useFrameProcessor: () => undefined,
  useCodeScanner: scanner => scanner,
  VisionCameraProxy: {},
  Templates: {},
}
