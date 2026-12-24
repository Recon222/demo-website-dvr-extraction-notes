// Capture stand-in for react-native-udp, used only by the app's NTP client. A browser cannot send
// UDP, so this answers each NTP request the way a stratum-1 server would, stamped with the page's
// own clock. The app's RFC 5905 parsing, validation and offset statistics all run on the reply.
// The time is not from a time server, and the EDL says so.
const { Buffer } = require('buffer')

const NTP_EPOCH_OFFSET_S = 2208988800 // 1900-01-01 to 1970-01-01
function writeTimestamp(buffer, offset, ms) {
  const seconds = Math.floor(ms / 1000) + NTP_EPOCH_OFFSET_S
  const fraction = Math.round(((ms % 1000) / 1000) * 4294967296) >>> 0
  buffer.writeUInt32BE(seconds >>> 0, offset)
  buffer.writeUInt32BE(fraction, offset + 4)
}

function createSocket() {
  const handlers = {}
  const emit = (name, ...args) => (handlers[name] || []).slice().forEach(fn => fn(...args))
  let open = true
  const socket = {
    on(name, fn) { (handlers[name] = handlers[name] || []).push(fn); return socket },
    once(name, fn) { const wrap = (...args) => { socket.removeListener(name, wrap); fn(...args) }; return socket.on(name, wrap) },
    removeListener(name, fn) { handlers[name] = (handlers[name] || []).filter(h => h !== fn); return socket },
    removeAllListeners() { for (const key of Object.keys(handlers)) delete handlers[key]; return socket },
    bind() { setTimeout(() => open && emit('listening'), 0) },
    send(packet, _offset, _length, port, address, callback) {
      if (callback) callback()
      // One network round trip later.
      setTimeout(() => {
        if (!open) return
        const now = Date.now()
        const reply = Buffer.alloc(48)
        reply[0] = 0x24 // no leap warning, version 4, mode 4 (server)
        reply[1] = 1 // stratum 1
        reply[2] = 6
        reply[3] = 0xe9
        reply.writeUInt16BE(0, 4); reply.writeUInt16BE(16, 6) // root delay
        reply.writeUInt16BE(0, 8); reply.writeUInt16BE(32, 10) // root dispersion
        reply.write('NRC', 12, 'ascii')
        writeTimestamp(reply, 16, now - 4000) // reference
        for (let i = 0; i < 8; i++) reply[24 + i] = packet[40 + i] // originate = the request's transmit stamp
        writeTimestamp(reply, 32, now - 9) // receive
        writeTimestamp(reply, 40, now - 9) // transmit
        emit('message', reply, { address, port, family: 'IPv4', size: 48, ts: now })
      }, 18)
    },
    close(callback) { open = false; if (callback) callback() },
    address() { return { address: '0.0.0.0', port: 49152, family: 'IPv4' } },
    setBroadcast() {}, ref() {}, unref() {},
  }
  return socket
}

module.exports = { createSocket, default: { createSocket } }
