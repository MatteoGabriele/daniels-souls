const LOOPS = 6
const LOOP_TIME = 9
const KEY_TIME = 0.014

let loops: AudioBuffer[] = []

export function typingLoop(context: BaseAudioContext): AudioBuffer {
  if (loops.length === 0) {
    loops = Array.from({ length: LOOPS }, () => createLoop(context))
  }

  return loops[Math.floor(Math.random() * loops.length)] ?? createLoop(context)
}

function createLoop(context: BaseAudioContext): AudioBuffer {
  const buffer = context.createBuffer(1, context.sampleRate * LOOP_TIME, context.sampleRate)
  const data = buffer.getChannelData(0)
  let time = 0

  while (time < LOOP_TIME - KEY_TIME) {
    writeKey(data, context.sampleRate, time)

    const isThinking = Math.random() < 0.08

    if (isThinking) {
      time += 0.3 + Math.random() * 0.6
    } else {
      time += 0.07 + Math.random() * 0.08
    }
  }

  return buffer
}

function writeKey(data: Float32Array, sampleRate: number, time: number): void {
  const start = Math.floor(time * sampleRate)
  const length = Math.floor(KEY_TIME * sampleRate)
  const hold = Math.random() < 0.5 ? 14 : 5
  const volume = 0.5 + Math.random() * 0.5
  let value = 0

  for (let i = 0; i < length; i++) {
    if (i % hold === 0) {
      value = Math.random() < 0.5 ? -volume : volume
    }

    data[start + i] = value * (1 - i / length)
  }
}
