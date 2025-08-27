export interface Room {
  code: string
  devices: Device[]
  audioFile?: AudioFile
  isPlaying: boolean
}

export interface Device {
  id: string
  name: string
  position: { x: number; y: number }
  volume: number
}

export interface AudioFile {
  name: string
  buffer: ArrayBuffer
  duration: number
}

export interface SyncCommand {
  type: "play" | "pause" | "seek"
  timestamp: number
  position?: number
}
