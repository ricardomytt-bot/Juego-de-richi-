'use strict';
// Sonido sintetizado: viento, agua, pájaros, grillos, pasos y campanas.
const Sound = (() => {
  let ac, noise, windGain, waterGain, next = 0;
  function loop(type, freq, q) {
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = noise; src.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0;
    src.connect(f).connect(g).connect(ac.destination); src.start();
    return g;
  }
  function tone(f0, f1, dur, vol, delay = 0, type = 'sine') {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(freq, dur, vol) {
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
    src.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
    src.connect(f).connect(g).connect(ac.destination); src.start(t, Math.random()); src.stop(t + dur);
  }
  return {
    start() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (ac) { ac.resume(); return; }
      ac = new AC();
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      windGain = loop('lowpass', 420, 0.5);
      waterGain = loop('bandpass', 900, 0.4);
    },
    pause() { if (ac) ac.suspend(); },
    update(t, height, nearWater, night) {
      if (!ac) return;
      windGain.gain.value = 0.035 + clamp(height / 60, 0, 1) * 0.11 + Math.sin(t * 0.23) * 0.012;
      waterGain.gain.value = nearWater * (0.03 + Math.sin(t * 1.3) * 0.012);
      if (t > next) {
        if (night > 0.6) {
          for (let i = 0; i < 4; i++) tone(4300, 4250, 0.035, 0.012, i * 0.06);
          next = t + 0.6 + Math.random() * 0.8;
        } else {
          const f = 2200 + Math.random() * 1800, n = 2 + (Math.random() * 4 | 0);
          for (let i = 0; i < n; i++) tone(f, f * (0.7 + Math.random() * 0.7), 0.09, 0.022, i * 0.13);
          next = t + 2 + Math.random() * 6;
        }
      }
    },
    step(surface) {
      if (!ac) return;
      const [f, v] = { grass: [1400, 0.1], stone: [2600, 0.12], sand: [800, 0.1], water: [600, 0.24] }[surface];
      burst(f * (0.85 + Math.random() * 0.3), surface === 'water' ? 0.25 : 0.11, v);
    },
    chime() { if (ac) [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, 1.6, 0.09, i * 0.14, 'triangle')); }
  };
})();
