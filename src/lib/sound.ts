import { useProfile } from '@/stores/profile'

let ctx: AudioContext | null = null

function tone(freq: number, at: number, length: number, volume = 0.12) {
  const osc = ctx!.createOscillator()
  const gain = ctx!.createGain()
  const t = ctx!.currentTime + at
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(freq, t)
  osc.frequency.exponentialRampToValueAtTime(freq * 0.7, t + length)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
  osc.connect(gain).connect(ctx!.destination)
  osc.start(t)
  osc.stop(t + length)
}

export function play(sound: 'drop' | 'remove' | 'bell') {
  if (!useProfile.getState().sound) return
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
    if (sound === 'drop') tone(560, 0, 0.14)
    if (sound === 'remove') tone(300, 0, 0.1, 0.07)
    if (sound === 'bell') [880, 1108, 1318].forEach((f, i) => tone(f, i * 0.13, 0.4, 0.16))
  } catch {
    // Audio is a nicety; a browser that blocks it should not break the page.
  }
}
