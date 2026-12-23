// three's typings re-export the decoder from a package that is not installed.
declare module 'meshoptimizer/decoder' {
  export const MeshoptDecoder: {
    supported: boolean
    ready: Promise<void>
    decodeGltfBuffer(target: Uint8Array, count: number, size: number, source: Uint8Array, mode: string, filter?: string): void
  }
}
