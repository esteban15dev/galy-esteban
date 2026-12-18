// ============================================================================
// REPRODUCTOR DE MÚSICA (MP3 real o melodía romántica generada si aún no hay MP3)
// ============================================================================

const AudioManager = (() => {
  let audioEl = null;
  let useSynthFallback = false;
  let playing = false;
  let audioCtx = null;
  let synthInterval = null;

  // Acordes suaves románticos (C - G - Am - F) en Hz
  const CHORDS = [
    [261.63, 329.63, 392.00, 523.25], // Cmaj
    [196.00, 293.66, 392.00, 493.88], // Gmaj
    [220.00, 261.63, 329.63, 440.00], // Amin
    [174.61, 261.63, 349.23, 440.00], // Fmaj
  ];
  let chordIdx = 0;

  function init() {
    if (audioEl) return;
    audioEl = new Audio();
    audioEl.loop = true;
    audioEl.volume = 0.45;
    if (typeof CONFIG !== "undefined" && CONFIG.musicPath) {
      audioEl.src = CONFIG.musicPath;
    } else {
      useSynthFallback = true;
    }

    audioEl.addEventListener("error", () => {
      useSynthFallback = true;
      if (playing) startSynth();
    });
  }

  function playNote(freq, startTime, duration) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.045, startTime + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  function playChordArpeggio() {
    if (!audioCtx || !playing) return;
    const chord = CHORDS[chordIdx % CHORDS.length];
    chordIdx++;
    const now = audioCtx.currentTime;
    chord.forEach((freq, i) => {
      playNote(freq, now + i * 0.35, 2.4);
    });
  }

  function startSynth() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    stopSynth();
    playChordArpeggio();
    synthInterval = setInterval(playChordArpeggio, 2600);
  }

  function stopSynth() {
    if (synthInterval) {
      clearInterval(synthInterval);
      synthInterval = null;
    }
  }

  async function play() {
    init();
    playing = true;
    updateButtonUI();

    if (!useSynthFallback && audioEl && audioEl.src) {
      try {
        await audioEl.play();
        return;
      } catch (err) {
        // Si no existe el archivo aún o bloqueó el navegador, usar synth
        useSynthFallback = true;
      }
    }
    startSynth();
  }

  function pause() {
    playing = false;
    updateButtonUI();
    if (audioEl) {
      audioEl.pause();
    }
    stopSynth();
  }

  function toggle() {
    if (playing) {
      pause();
    } else {
      play();
    }
  }

  function updateButtonUI() {
    const btn = document.getElementById("music-toggle-btn");
    if (!btn) return;
    btn.classList.toggle("playing", playing);
    const label = btn.querySelector(".music-label");
    if (label) {
      label.textContent = playing ? "Música: ON" : "Música: OFF";
    }
  }

  return {
    play,
    pause,
    toggle,
    isPlaying: () => playing
  };
})();
