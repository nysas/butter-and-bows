// Short 8-bit "level up" jingle made with the Web Audio API (no sound files needed).
export function playJingle() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const notes = [523.25, 659.25, 783.99, 1046.5] // C5 E5 G5 C6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.value = freq
      const start = ctx.currentTime + i * 0.12
      const length = i === notes.length - 1 ? 0.35 : 0.11
      gain.gain.setValueAtTime(0.08, start)
      gain.gain.exponentialRampToValueAtTime(0.001, start + length)
      osc.connect(gain).connect(ctx.destination)
      osc.start(start)
      osc.stop(start + length)
    })
    setTimeout(() => ctx.close(), 1200)
  } catch {
    // Audio isn't available; the visual cue still shows.
  }
}
