// ============================================================================
// GALAXIA 3D DE AMOR (THREE.JS r128) — GALY & ESTEBAN
// API pública global:
//   window.GalaxyScene = {
//     init({ containerId, dailyReason, dailyPromise, onSelectNode }),
//     setPaused(paused),
//     resize()
//   }
// ============================================================================

(function (global) {
  "use strict";

  const STATE = {
    container: null,
    scene: null,
    camera: null,
    renderer: null,
    controls: null,
    raycaster: null,
    rafId: null,
    isPaused: false,
    isFallback: false,
    lastTime: 0,
    elapsed: 0,
    starField: null,
    spiralGalaxy: null,
    ambientDust: null,
    accretionGroup: null,
    heartGroup: null,
    shaderMaterials: [],
    orbitingPhrases: [],
    orbitingNodes: [],
    couponComet: null,
    memorialStars: [],
    interactiveSprites: [],
    visibleSpritesScratch: [],
    hoveredSprite: null,
    pointerDownPos: null,
    pointerVec: null,
    isOrbitDragging: false,
    hoverRafId: null,
    pendingPointer: null,
    onSelectNode: null,
    disposables: {
      geometries: [],
      materials: [],
      textures: []
    },
    listenersBound: false,
    fallbackNodeEl: null,
    introAnim: null,
    teAmoSprites: [],
    spinTracker: {
      lastAzimuth: null,
      samples: []
    },
    teAmoMode: {
      active: false,
      elapsed: 0,
      duration: 7.0,
      cooldownUntil: 0
    }
  };

  const ROMANTIC_PHRASES = [
    "FELIZ CUMPLEAÑOS GALY",
    "MI AMOR ETERNO ∞",
    "MI PRINCESA FAVORITA",
    "20 DE ENERO",
    "AMOR DE MI VIDA",
    "GALY & ESTEBAN",
    "PARA SIEMPRE",
    "TE AMO INFINITO"
  ];

  const COMET_PALETTES = [
    { name: "Dorado Solar", core: "#fffbeb", glow: "#fbbf24", tail: "#f59e0b", text: "#fef3c7", hex: 0xfbbf24, tailHex: 0xf59e0b },
    { name: "Rosa Neón", core: "#fff1f7", glow: "#ff5ca8", tail: "#ec4899", text: "#fce7f3", hex: 0xff5ca8, tailHex: 0xec4899 },
    { name: "Cian Estelar", core: "#ecfeff", glow: "#22d3ee", tail: "#06b6d4", text: "#cffafe", hex: 0x22d3ee, tailHex: 0x06b6d4 },
    { name: "Violeta Cósmico", core: "#faf5ff", glow: "#c084fc", tail: "#9333ea", text: "#f3e8ff", hex: 0xc084fc, tailHex: 0x9333ea },
    { name: "Esmeralda Aurora", core: "#ecfdf5", glow: "#34d399", tail: "#10b981", text: "#d1fae5", hex: 0x34d399, tailHex: 0x10b981 },
    { name: "Coral Fuego", core: "#fff7ed", glow: "#fb923c", tail: "#f97316", text: "#ffedd5", hex: 0xfb923c, tailHex: 0xf97316 },
    { name: "Azul Zafiro", core: "#eff6ff", glow: "#60a5fa", tail: "#3b82f6", text: "#dbeafe", hex: 0x60a5fa, tailHex: 0x3b82f6 },
    { name: "Rubí Carmesí", core: "#fff1f2", glow: "#fb7185", tail: "#e11d48", text: "#ffe4e6", hex: 0xfb7185, tailHex: 0xe11d48 }
  ];

  function getCometPalette(weekIndex) {
    let idx = Number(weekIndex);
    if (!Number.isFinite(idx)) {
      const now = new Date();
      const tzOffsetMs = now.getTimezoneOffset() * 60000;
      const localMs = now.getTime() - tzOffsetMs;
      idx = Math.floor((localMs + 3 * 86400000) / (7 * 86400000));
    }
    const len = COMET_PALETTES.length;
    return COMET_PALETTES[((idx % len) + len) % len];
  }

  const SPECIAL_CARDS = [
    {
      icon: "💖",
      title: "Amor de mi Vida",
      subtitle: "Dedicatoria especial",
      text: "Cuanto más tiempo pasamos juntos, más crece todo lo que siento por ti. Eres mi lugar favorito en todo el universo, Galy.",
      theme: "phrase-rose"
    },
    {
      icon: "🌹",
      title: "Para Ti, Galy",
      subtitle: "Dedicatoria especial",
      text: "Para ti, que haces latir mi corazón de una forma única. En cada recuerdo y en cada latido, siempre estás tú.",
      theme: "phrase-pink"
    },
    {
      icon: "♾️",
      title: "Para Siempre",
      subtitle: "Dedicatoria especial",
      text: "No importa cuántas estrellas existan en el cielo, en cada vida y en cada galaxia te elegiría a ti hoy, mañana y siempre.",
      theme: "phrase-violet"
    }
  ];

  // --------------------------------------------------------------------------
  // Utilidades de dibujo en Canvas 2D
  // --------------------------------------------------------------------------
  function drawRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function wrapLines(ctx, text, maxWidth, maxLines) {
    const clean = String(text || "").trim().replace(/\s+/g, " ");
    if (!clean) return [];
    const words = clean.split(" ");
    const lines = [];
    let current = "";
    let truncated = false;

    for (let i = 0; i < words.length; i++) {
      const candidate = current ? current + " " + words[i] : words[i];
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) {
          lines.push(current);
          current = words[i];
        } else {
          lines.push(words[i]);
          current = "";
        }
        if (lines.length >= maxLines) {
          if (current || i < words.length - 1) {
            truncated = true;
          }
          current = "";
          break;
        }
      }
    }

    if (current && lines.length < maxLines) {
      lines.push(current);
    }

    if (truncated && lines.length === maxLines) {
      let last = lines[maxLines - 1];
      while (last.length > 3 && ctx.measureText(last + "...").width > maxWidth) {
        last = last.slice(0, -1).trim();
      }
      lines[maxLines - 1] = last + "...";
    }

    return lines;
  }

  function createParticleTexture() {
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    const half = size * 0.5;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0.0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.28, "rgba(255, 240, 250, 0.94)");
    grad.addColorStop(0.54, "rgba(255, 145, 220, 0.36)");
    grad.addColorStop(1.0, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    STATE.disposables.textures.push(tex);
    return tex;
  }

  function createHaloRingTexture() {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    const half = size * 0.5;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0.0, "rgba(0, 0, 0, 0)");
    grad.addColorStop(0.32, "rgba(0, 0, 0, 0)");
    grad.addColorStop(0.41, "rgba(255, 240, 250, 0.92)");
    grad.addColorStop(0.50, "rgba(255, 72, 165, 0.72)");
    grad.addColorStop(0.66, "rgba(168, 85, 247, 0.28)");
    grad.addColorStop(1.0, "rgba(7, 2, 18, 0)");

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    STATE.disposables.textures.push(tex);
    return tex;
  }

  function createPhraseTexture(text) {
    const width = 640;
    const height = 144;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, width, height);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    let fontSize = 42;
    ctx.font = "700 " + fontSize + "px 'Poppins', 'Segoe UI', sans-serif";
    while (ctx.measureText(text).width > width - 64 && fontSize > 24) {
      fontSize -= 2;
      ctx.font = "700 " + fontSize + "px 'Poppins', 'Segoe UI', sans-serif";
    }

    // Resplandor neón rosa/magenta
    ctx.save();
    ctx.shadowColor = "rgba(255, 56, 160, 0.95)";
    ctx.shadowBlur = 22;
    ctx.fillStyle = "#ff9fd4";
    ctx.fillText(text, width * 0.5, height * 0.5);
    ctx.restore();

    // Núcleo blanco luminoso
    ctx.save();
    ctx.shadowColor = "rgba(255, 255, 255, 0.85)";
    ctx.shadowBlur = 8;
    ctx.fillStyle = "#fff6fc";
    ctx.fillText(text, width * 0.5, height * 0.5);
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    STATE.disposables.textures.push(tex);
    return { texture: tex, aspect: width / height };
  }

  function getCardThemePalette(theme) {
    const palettes = {
      "modal-letter": {
        bgTop: "rgba(38, 12, 48, 0.92)",
        bgBot: "rgba(18, 6, 30, 0.94)",
        borderA: "#ff6aa9",
        borderB: "#fda4af",
        glow: "rgba(255, 92, 162, 0.55)",
        pillBg: "rgba(255, 106, 169, 0.22)",
        pillText: "#ffd1e6"
      },
      "modal-gallery": {
        bgTop: "rgba(42, 14, 62, 0.92)",
        bgBot: "rgba(17, 7, 34, 0.94)",
        borderA: "#e879f9",
        borderB: "#f472b6",
        glow: "rgba(232, 121, 249, 0.52)",
        pillBg: "rgba(232, 121, 249, 0.22)",
        pillText: "#fae8ff"
      },
      "modal-reasons": {
        bgTop: "rgba(48, 15, 46, 0.92)",
        bgBot: "rgba(20, 6, 28, 0.94)",
        borderA: "#fb7185",
        borderB: "#fbbf24",
        glow: "rgba(251, 113, 133, 0.52)",
        pillBg: "rgba(251, 113, 133, 0.22)",
        pillText: "#ffe4e6"
      },
      "modal-promises": {
        bgTop: "rgba(30, 18, 64, 0.92)",
        bgBot: "rgba(13, 7, 34, 0.94)",
        borderA: "#c084fc",
        borderB: "#f0abfc",
        glow: "rgba(192, 132, 252, 0.52)",
        pillBg: "rgba(192, 132, 252, 0.22)",
        pillText: "#f3e8ff"
      },
      "modal-coupons": {
        bgTop: "rgba(52, 22, 42, 0.92)",
        bgBot: "rgba(20, 8, 28, 0.94)",
        borderA: "#fbbf24",
        borderB: "#f472b6",
        glow: "rgba(251, 191, 36, 0.52)",
        pillBg: "rgba(251, 191, 36, 0.20)",
        pillText: "#fef3c7"
      },
      "daily-reason": {
        bgTop: "rgba(62, 24, 38, 0.94)",
        bgBot: "rgba(24, 8, 24, 0.96)",
        borderA: "#fbbf24",
        borderB: "#fb7185",
        glow: "rgba(251, 191, 36, 0.60)",
        pillBg: "rgba(251, 191, 36, 0.22)",
        pillText: "#fde68a"
      },
      "daily-promise": {
        bgTop: "rgba(16, 30, 62, 0.94)",
        bgBot: "rgba(14, 8, 36, 0.96)",
        borderA: "#22d3ee",
        borderB: "#a855f7",
        glow: "rgba(34, 211, 238, 0.58)",
        pillBg: "rgba(34, 211, 238, 0.20)",
        pillText: "#cffafe"
      },
      "phrase-rose": {
        bgTop: "rgba(52, 14, 42, 0.93)",
        bgBot: "rgba(19, 6, 28, 0.95)",
        borderA: "#fb7185",
        borderB: "#f472b6",
        glow: "rgba(251, 113, 133, 0.55)",
        pillBg: "rgba(251, 113, 133, 0.22)",
        pillText: "#ffe4e6"
      },
      "phrase-pink": {
        bgTop: "rgba(46, 12, 52, 0.93)",
        bgBot: "rgba(18, 6, 32, 0.95)",
        borderA: "#f472b6",
        borderB: "#e879f9",
        glow: "rgba(244, 114, 182, 0.55)",
        pillBg: "rgba(244, 114, 182, 0.22)",
        pillText: "#fce7f3"
      },
      "phrase-violet": {
        bgTop: "rgba(34, 14, 58, 0.93)",
        bgBot: "rgba(14, 6, 30, 0.95)",
        borderA: "#a78bfa",
        borderB: "#f472b6",
        glow: "rgba(167, 139, 250, 0.55)",
        pillBg: "rgba(167, 139, 250, 0.22)",
        pillText: "#ede9fe"
      }
    };
    return palettes[theme] || palettes["modal-letter"];
  }

  function createNodeCardTexture(cardConfig) {
    const width = 620;
    const height = 350;
    const pad = 22;
    const cardW = width - pad * 2;
    const cardH = height - pad * 2;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    const pal = getCardThemePalette(cardConfig.theme);

    ctx.clearRect(0, 0, width, height);

    // Fondo vidrio oscuro + resplandor exterior
    ctx.save();
    ctx.shadowColor = pal.glow;
    ctx.shadowBlur = 24;
    const bgGrad = ctx.createLinearGradient(pad, pad, pad, pad + cardH);
    bgGrad.addColorStop(0, pal.bgTop);
    bgGrad.addColorStop(1, pal.bgBot);
    drawRoundedRect(ctx, pad, pad, cardW, cardH, 32);
    ctx.fillStyle = bgGrad;
    ctx.fill();
    ctx.restore();

    // Brillo sutil superior
    ctx.save();
    drawRoundedRect(ctx, pad + 2, pad + 2, cardW - 4, cardH * 0.45, 30);
    const sheen = ctx.createLinearGradient(0, pad, 0, pad + cardH * 0.45);
    sheen.addColorStop(0, "rgba(255, 255, 255, 0.14)");
    sheen.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = sheen;
    ctx.fill();
    ctx.restore();

    // Borde luminoso en degradado
    const borderGrad = ctx.createLinearGradient(pad, pad, pad + cardW, pad + cardH);
    borderGrad.addColorStop(0, pal.borderA);
    borderGrad.addColorStop(1, pal.borderB);
    drawRoundedRect(ctx, pad, pad, cardW, cardH, 32);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = borderGrad;
    ctx.stroke();

    // Estrellitas decorativas discretas en esquinas
    ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    ctx.beginPath();
    ctx.arc(pad + cardW - 36, pad + 34, 2.5, 0, Math.PI * 2);
    ctx.arc(pad + cardW - 52, pad + 48, 1.5, 0, Math.PI * 2);
    ctx.arc(pad + 38, pad + cardH - 36, 2.0, 0, Math.PI * 2);
    ctx.fill();

    // Emblema circular con ícono
    const cx = width * 0.5;
    const iconY = pad + 68;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, iconY, 42, 0, Math.PI * 2);
    ctx.fillStyle = pal.pillBg;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = borderGrad;
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "48px 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif";
    ctx.fillText(cardConfig.icon, cx, iconY + 3);

    // Título principal
    ctx.fillStyle = "#ffffff";
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.6)";
    ctx.shadowBlur = 8;
    let titleFontSize = 34;
    ctx.font = "700 " + titleFontSize + "px 'Poppins', 'Segoe UI', sans-serif";
    while (ctx.measureText(cardConfig.title).width > cardW - 56 && titleFontSize > 22) {
      titleFontSize -= 2;
      ctx.font = "700 " + titleFontSize + "px 'Poppins', 'Segoe UI', sans-serif";
    }
    ctx.fillText(cardConfig.title, cx, pad + 148);
    ctx.restore();

    // Snippet (para Razón/Promesa del día) o Subtítulo + badge de acción
    if (cardConfig.snippet) {
      ctx.font = "400 22px 'Poppins', 'Segoe UI', sans-serif";
      ctx.fillStyle = "rgba(255, 244, 250, 0.9)";
      const lines = wrapLines(ctx, cardConfig.snippet, cardW - 70, 2);
      const lineStartY = pad + 196;
      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], cx, lineStartY + i * 29);
      }

      // Pastilla inferior discreta
      const pillW = 190;
      const pillH = 30;
      drawRoundedRect(ctx, cx - pillW * 0.5, pad + cardH - 46, pillW, pillH, 15);
      ctx.fillStyle = pal.pillBg;
      ctx.fill();
      ctx.font = "600 15px 'Poppins', 'Segoe UI', sans-serif";
      ctx.fillStyle = pal.pillText;
      ctx.fillText("TOCAR PARA LEER ✨", cx, pad + cardH - 31);
    } else {
      ctx.font = "400 22px 'Poppins', 'Segoe UI', sans-serif";
      ctx.fillStyle = "rgba(255, 232, 246, 0.85)";
      ctx.fillText(cardConfig.subtitle || "Toca para abrir", cx, pad + 198);

      const pillW = 200;
      const pillH = 34;
      drawRoundedRect(ctx, cx - pillW * 0.5, pad + cardH - 54, pillW, pillH, 17);
      ctx.fillStyle = pal.pillBg;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = borderGrad;
      ctx.stroke();

      ctx.font = "600 16px 'Poppins', 'Segoe UI', sans-serif";
      ctx.fillStyle = pal.pillText;
      ctx.fillText("ABRIR RECUERDO ❤️", cx, pad + cardH - 37);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    STATE.disposables.textures.push(tex);
    return { texture: tex, aspect: width / height };
  }

  // --------------------------------------------------------------------------
  // Shader GPU de Partículas Estelares (tamaño variable, titileo y destellos)
  // --------------------------------------------------------------------------
  const PARTICLE_VERTEX_SHADER = [
    "uniform float uTime;",
    "uniform float uPixelRatio;",
    "uniform float uSizeFactor;",
    "uniform float uMaxSize;",
    "uniform float uWaveAmp;",
    "attribute float aScale;",
    "attribute float aPhase;",
    "attribute float aSpeed;",
    "attribute float aSparkle;",
    "attribute vec3 aColor;",
    "varying vec3 vColor;",
    "varying float vAlpha;",
    "varying float vSparkle;",
    "void main() {",
    "  vec3 pos = position;",
    "  if (uWaveAmp > 0.0) {",
    "    pos.y += sin(uTime * aSpeed * 0.65 + aPhase) * uWaveAmp;",
    "  }",
    "  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);",
    "  float dist = max(1.0, -mvPosition.z);",
    "  float twinkle = 0.60 + 0.40 * sin(uTime * aSpeed + aPhase);",
    "  float sizePulse = 0.88 + 0.24 * twinkle;",
    "  gl_PointSize = clamp(aScale * uPixelRatio * uSizeFactor * sizePulse / dist, 1.2, uMaxSize);",
    "  gl_Position = projectionMatrix * mvPosition;",
    "  vColor = aColor;",
    "  vAlpha = 0.45 + 0.55 * twinkle;",
    "  vSparkle = aSparkle;",
    "}"
  ].join("\n");

  const PARTICLE_FRAGMENT_SHADER = [
    "uniform float uOpacity;",
    "uniform float uCoreSharpness;",
    "uniform float uCoreBoost;",
    "varying vec3 vColor;",
    "varying float vAlpha;",
    "varying float vSparkle;",
    "void main() {",
    "  vec2 uv = gl_PointCoord - vec2(0.5);",
    "  float d = length(uv);",
    "  if (d > 0.5) discard;",
    "  float halo = pow(max(0.0001, 1.0 - d * 2.0), uCoreSharpness);",
    "  float core = smoothstep(0.24, 0.0, d) * uCoreBoost;",
    "  float ax = abs(uv.x);",
    "  float ay = abs(uv.y);",
    "  float crossH = exp(-ay * 26.0) * max(0.0, 1.0 - ax * 2.1);",
    "  float crossV = exp(-ax * 26.0) * max(0.0, 1.0 - ay * 2.1);",
    "  float glint = (crossH + crossV) * 0.58 * vSparkle;",
    "  float intensity = clamp(halo + core * 0.65 + glint, 0.0, 1.0);",
    "  vec3 finalColor = mix(vColor, vec3(1.0, 0.98, 1.0), clamp(core * 0.7 + glint * 0.55, 0.0, 1.0));",
    "  gl_FragColor = vec4(finalColor, intensity * vAlpha * uOpacity);",
    "}"
  ].join("\n");

  function createSparkleParticleMaterial(options) {
    const opts = options || {};
    const pixelRatio = STATE.renderer
      ? STATE.renderer.getPixelRatio()
      : Math.min(global.devicePixelRatio || 1, 2);

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uSizeFactor: { value: opts.sizeFactor != null ? opts.sizeFactor : 100.0 },
        uMaxSize: { value: opts.maxSize != null ? opts.maxSize : 24.0 },
        uWaveAmp: { value: opts.waveAmp != null ? opts.waveAmp : 0.0 },
        uOpacity: { value: opts.opacity != null ? opts.opacity : 0.96 },
        uCoreSharpness: { value: opts.coreSharpness != null ? opts.coreSharpness : 2.5 },
        uCoreBoost: { value: opts.coreBoost != null ? opts.coreBoost : 1.0 }
      },
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    STATE.disposables.materials.push(mat);
    STATE.shaderMaterials.push(mat);
    return mat;
  }

  // --------------------------------------------------------------------------
  // Construcción de Elementos 3D
  // --------------------------------------------------------------------------
  function buildStarfield() {
    const count = 3200;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);
    const sparkles = new Float32Array(count);

    const palette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0xc7e2ff),
      new THREE.Color(0xfbcfe8),
      new THREE.Color(0xf9a8d4),
      new THREE.Color(0xe9d5ff),
      new THREE.Color(0xfef08a)
    ];

    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const radius = 64 + Math.random() * 160;

      const idx = i * 3;
      positions[idx] = radius * Math.sin(phi) * Math.cos(theta);
      positions[idx + 1] = radius * Math.cos(phi);
      positions[idx + 2] = radius * Math.sin(phi) * Math.sin(theta);

      const isJewel = Math.random() < 0.11;
      const col = palette[Math.floor(Math.random() * palette.length)];
      const brightness = isJewel
        ? 0.92 + Math.random() * 0.08
        : 0.62 + Math.random() * 0.36;
      colors[idx] = col.r * brightness;
      colors[idx + 1] = col.g * brightness;
      colors[idx + 2] = col.b * brightness;

      scales[i] = isJewel
        ? 1.9 + Math.random() * 1.4
        : 0.55 + Math.pow(Math.random(), 1.8) * 1.15;
      phases[i] = Math.random() * Math.PI * 2;
      speeds[i] = 0.9 + Math.random() * 2.4;
      sparkles[i] = isJewel ? 1.0 : 0.0;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute("aSparkle", new THREE.BufferAttribute(sparkles, 1));

    const material = createSparkleParticleMaterial({
      sizeFactor: 185.0,
      maxSize: 18.0,
      opacity: 0.96,
      coreSharpness: 2.8,
      coreBoost: 1.0
    });

    STATE.disposables.geometries.push(geometry);

    const points = new THREE.Points(geometry, material);
    STATE.scene.add(points);
    STATE.starField = points;
  }

  function buildBlackHoleAndHalo() {
    const group = new THREE.Group();

    // Núcleo oscuro del agujero negro
    const coreGeo = new THREE.SphereGeometry(1.52, 32, 32);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x030108 });
    STATE.disposables.geometries.push(coreGeo);
    STATE.disposables.materials.push(coreMat);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);

    // Anillos de acreción brillantes en rosa-blanco-magenta-violeta
    const ringConfigs = [
      { r: 1.75, tube: 0.08, color: 0xffe6f7, opacity: 0.92 },
      { r: 2.10, tube: 0.14, color: 0xff3b9a, opacity: 0.72 },
      { r: 2.58, tube: 0.22, color: 0xa855f7, opacity: 0.44 }
    ];

    ringConfigs.forEach((cfg) => {
      const ringGeo = new THREE.TorusGeometry(cfg.r, cfg.tube, 16, 96);
      const ringMat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      STATE.disposables.geometries.push(ringGeo);
      STATE.disposables.materials.push(ringMat);
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI * 0.5;
      group.add(ringMesh);
    });

    // Halo difuso tipo lente gravitacional que respeta el centro negro
    const haloTex = createHaloRingTexture();
    const haloMat = new THREE.SpriteMaterial({
      map: haloTex,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    STATE.disposables.materials.push(haloMat);
    const haloSprite = new THREE.Sprite(haloMat);
    haloSprite.scale.set(7.4, 7.4, 1);
    group.add(haloSprite);

    STATE.scene.add(group);
    STATE.accretionGroup = group;
  }

  function buildSpiralGalaxy() {
    const galaxyGroup = new THREE.Group();
    const count = 12000;
    const branches = 4;
    const minRadius = 1.72;
    const maxRadius = 22.0;

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);
    const sparkles = new Float32Array(count);

    const cWhitePink = new THREE.Color(0xfff0fa);
    const cHotPink = new THREE.Color(0xff3d9a);
    const cMagenta = new THREE.Color(0xd946ef);
    const cViolet = new THREE.Color(0x6d28d9);
    const cGoldSpark = new THREE.Color(0xfde68a);
    const cCyanSpark = new THREE.Color(0xbae6fd);
    const tmpColor = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const t = Math.pow(Math.random(), 1.62);
      const radius = minRadius + t * (maxRadius - minRadius);
      const branchAngle = ((i % branches) / branches) * Math.PI * 2;
      const spinAngle = Math.log(1 + radius * 1.15) * 2.38 + radius * 0.16;

      const angularSpread =
        Math.pow(Math.random(), 2.35) *
        (Math.random() < 0.5 ? 1 : -1) *
        (0.52 + t * 1.38);

      const angle = branchAngle + spinAngle + angularSpread;
      const radialJitter = (Math.random() - 0.5) * (0.20 + t * 1.15);
      const finalR = Math.max(minRadius, radius + radialJitter);

      const yJitter =
        (0.14 + t * 0.92) *
        Math.pow(Math.random(), 2) *
        (Math.random() < 0.5 ? 1 : -1);

      const idx = i * 3;
      positions[idx] = Math.cos(angle) * finalR;
      positions[idx + 1] = yJitter;
      positions[idx + 2] = Math.sin(angle) * finalR;

      const isSpark = Math.random() < 0.085;
      if (t < 0.14) {
        tmpColor.copy(cWhitePink).lerp(cHotPink, t / 0.14);
      } else if (t < 0.48) {
        tmpColor.copy(cHotPink).lerp(cMagenta, (t - 0.14) / 0.34);
      } else {
        tmpColor.copy(cMagenta).lerp(cViolet, (t - 0.48) / 0.52);
      }

      if (isSpark) {
        tmpColor.lerp(Math.random() < 0.65 ? cGoldSpark : cCyanSpark, 0.72);
      }

      colors[idx] = tmpColor.r;
      colors[idx + 1] = tmpColor.g;
      colors[idx + 2] = tmpColor.b;

      scales[i] = isSpark
        ? 1.7 + Math.random() * 1.15
        : 0.45 + Math.pow(Math.random(), 1.9) * 1.35;
      phases[i] = Math.random() * Math.PI * 2;
      speeds[i] = 1.0 + Math.random() * 2.2;
      sparkles[i] = isSpark ? 0.9 : 0.0;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute("aSparkle", new THREE.BufferAttribute(sparkles, 1));

    const material = createSparkleParticleMaterial({
      sizeFactor: 95.0,
      maxSize: 22.0,
      waveAmp: 0.035,
      opacity: 0.95,
      coreSharpness: 2.55,
      coreBoost: 0.95
    });

    STATE.disposables.geometries.push(geometry);
    galaxyGroup.add(new THREE.Points(geometry, material));

    // Capa sutil de nebulosa difusa a lo largo de los brazos espirales
    const dustCount = 750;
    const dustPos = new Float32Array(dustCount * 3);
    const dustCol = new Float32Array(dustCount * 3);
    const dustScale = new Float32Array(dustCount);
    const dustPhase = new Float32Array(dustCount);
    const dustSpeed = new Float32Array(dustCount);
    const dustSparkle = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i++) {
      const t = Math.pow(Math.random(), 1.3);
      const radius = 2.4 + t * (maxRadius - 3.0);
      const branchAngle = ((i % branches) / branches) * Math.PI * 2;
      const spinAngle = Math.log(1 + radius * 1.15) * 2.38 + radius * 0.16;
      const spread = (Math.random() - 0.5) * (0.65 + t * 0.95);
      const angle = branchAngle + spinAngle + spread;

      const idx = i * 3;
      dustPos[idx] = Math.cos(angle) * radius;
      dustPos[idx + 1] = (Math.random() - 0.5) * (0.45 + t * 0.85);
      dustPos[idx + 2] = Math.sin(angle) * radius;

      tmpColor.copy(t < 0.45 ? cHotPink : cMagenta).lerp(cViolet, t * 0.85);
      dustCol[idx] = tmpColor.r;
      dustCol[idx + 1] = tmpColor.g;
      dustCol[idx + 2] = tmpColor.b;

      dustScale[i] = 4.2 + Math.random() * 5.2;
      dustPhase[i] = Math.random() * Math.PI * 2;
      dustSpeed[i] = 0.4 + Math.random() * 0.6;
      dustSparkle[i] = 0.0;
    }

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    dustGeo.setAttribute("aColor", new THREE.BufferAttribute(dustCol, 3));
    dustGeo.setAttribute("aScale", new THREE.BufferAttribute(dustScale, 1));
    dustGeo.setAttribute("aPhase", new THREE.BufferAttribute(dustPhase, 1));
    dustGeo.setAttribute("aSpeed", new THREE.BufferAttribute(dustSpeed, 1));
    dustGeo.setAttribute("aSparkle", new THREE.BufferAttribute(dustSparkle, 1));

    const dustMat = createSparkleParticleMaterial({
      sizeFactor: 120.0,
      maxSize: 64.0,
      waveAmp: 0.0,
      opacity: 0.11,
      coreSharpness: 1.75,
      coreBoost: 0.0
    });

    STATE.disposables.geometries.push(dustGeo);
    galaxyGroup.add(new THREE.Points(dustGeo, dustMat));

    STATE.scene.add(galaxyGroup);
    STATE.spiralGalaxy = galaxyGroup;
  }

  function buildAmbientDust() {
    const count = 420;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);
    const sparkles = new Float32Array(count);

    const palette = [
      new THREE.Color(0xfde68a),
      new THREE.Color(0xf9a8d4),
      new THREE.Color(0xe9d5ff),
      new THREE.Color(0xfff1f7)
    ];

    for (let i = 0; i < count; i++) {
      const r = 7.5 + Math.random() * 22.5;
      const angle = Math.random() * Math.PI * 2;
      const y = -4.0 + Math.random() * 17.5;

      const idx = i * 3;
      positions[idx] = Math.cos(angle) * r;
      positions[idx + 1] = y;
      positions[idx + 2] = Math.sin(angle) * r;

      const col = palette[Math.floor(Math.random() * palette.length)];
      colors[idx] = col.r;
      colors[idx + 1] = col.g;
      colors[idx + 2] = col.b;

      const isBright = Math.random() < 0.25;
      scales[i] = isBright ? 1.45 + Math.random() * 0.9 : 0.65 + Math.random() * 0.8;
      phases[i] = Math.random() * Math.PI * 2;
      speeds[i] = 0.7 + Math.random() * 1.4;
      sparkles[i] = isBright ? 0.75 : 0.0;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute("aSparkle", new THREE.BufferAttribute(sparkles, 1));

    const material = createSparkleParticleMaterial({
      sizeFactor: 85.0,
      maxSize: 16.0,
      waveAmp: 0.42,
      opacity: 0.72,
      coreSharpness: 2.3,
      coreBoost: 0.8
    });

    STATE.disposables.geometries.push(geometry);

    const dustPoints = new THREE.Points(geometry, material);
    STATE.scene.add(dustPoints);
    STATE.ambientDust = dustPoints;
  }

  function buildParticleHeart() {
    const count = 3200;
    const scale = 0.215;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);
    const sparkles = new Float32Array(count);

    const cHighlight = new THREE.Color(0xffe4f3);
    const cPink = new THREE.Color(0xff4da6);
    const cCrimson = new THREE.Color(0xe11d48);
    const cGold = new THREE.Color(0xfde68a);
    const tmpColor = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const t = Math.random() * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy =
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t);

      const isRim = Math.random() < 0.6;
      const shell = isRim
        ? 0.88 + Math.random() * 0.14
        : 0.15 + Math.pow(Math.random(), 0.55) * 0.74;

      const zEnvelope = Math.sqrt(Math.max(0.05, 1 - Math.min(1, shell) * Math.min(1, shell) * 0.76));
      const zRange = isRim ? 1.15 : 3.4 * zEnvelope;
      const hz = (Math.random() - 0.5) * 2 * zRange;

      const idx = i * 3;
      positions[idx] = hx * shell * scale + (Math.random() - 0.5) * 0.08;
      positions[idx + 1] = (hy * shell + 2.5) * scale + (Math.random() - 0.5) * 0.08;
      positions[idx + 2] = hz * scale;

      const mix = Math.random();
      const isGlint = isRim && mix > 0.84;
      if (isGlint) {
        tmpColor.copy(Math.random() < 0.35 ? cGold : cHighlight);
      } else if (isRim && mix > 0.65) {
        tmpColor.copy(cHighlight);
      } else if (mix > 0.35) {
        tmpColor.copy(cPink).lerp(cCrimson, Math.random() * 0.55);
      } else {
        tmpColor.copy(cCrimson).lerp(cPink, Math.random() * 0.5);
      }

      colors[idx] = tmpColor.r;
      colors[idx + 1] = tmpColor.g;
      colors[idx + 2] = tmpColor.b;

      scales[i] = isGlint
        ? 1.75 + Math.random() * 0.9
        : 0.65 + Math.random() * 1.1;
      phases[i] = Math.random() * Math.PI * 2;
      speeds[i] = 1.4 + Math.random() * 2.4;
      sparkles[i] = isGlint ? 0.95 : 0.0;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute("aSparkle", new THREE.BufferAttribute(sparkles, 1));

    const material = createSparkleParticleMaterial({
      sizeFactor: 92.0,
      maxSize: 20.0,
      waveAmp: 0.03,
      opacity: 0.98,
      coreSharpness: 2.5,
      coreBoost: 0.92
    });

    STATE.disposables.geometries.push(geometry);

    const heartGroup = new THREE.Group();
    heartGroup.position.set(0, 6.5, 0);
    heartGroup.add(new THREE.Points(geometry, material));

    // Aura sutil de destellos flotando alrededor del corazón
    const auraCount = 160;
    const auraPos = new Float32Array(auraCount * 3);
    const auraCol = new Float32Array(auraCount * 3);
    const auraScale = new Float32Array(auraCount);
    const auraPhase = new Float32Array(auraCount);
    const auraSpeed = new Float32Array(auraCount);
    const auraSparkle = new Float32Array(auraCount);

    for (let i = 0; i < auraCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 3.2 + Math.random() * 2.4;
      const y = (Math.random() - 0.45) * 5.2;

      const idx = i * 3;
      auraPos[idx] = Math.cos(a) * r;
      auraPos[idx + 1] = y;
      auraPos[idx + 2] = Math.sin(a) * r;

      tmpColor.copy(Math.random() < 0.55 ? cHighlight : cGold);
      auraCol[idx] = tmpColor.r;
      auraCol[idx + 1] = tmpColor.g;
      auraCol[idx + 2] = tmpColor.b;

      auraScale[i] = 0.75 + Math.random() * 1.15;
      auraPhase[i] = Math.random() * Math.PI * 2;
      auraSpeed[i] = 1.1 + Math.random() * 2.0;
      auraSparkle[i] = Math.random() < 0.35 ? 0.85 : 0.0;
    }

    const auraGeo = new THREE.BufferGeometry();
    auraGeo.setAttribute("position", new THREE.BufferAttribute(auraPos, 3));
    auraGeo.setAttribute("aColor", new THREE.BufferAttribute(auraCol, 3));
    auraGeo.setAttribute("aScale", new THREE.BufferAttribute(auraScale, 1));
    auraGeo.setAttribute("aPhase", new THREE.BufferAttribute(auraPhase, 1));
    auraGeo.setAttribute("aSpeed", new THREE.BufferAttribute(auraSpeed, 1));
    auraGeo.setAttribute("aSparkle", new THREE.BufferAttribute(auraSparkle, 1));

    const auraMat = createSparkleParticleMaterial({
      sizeFactor: 82.0,
      maxSize: 16.0,
      waveAmp: 0.22,
      opacity: 0.75,
      coreSharpness: 2.6,
      coreBoost: 0.85
    });

    STATE.disposables.geometries.push(auraGeo);
    heartGroup.add(new THREE.Points(auraGeo, auraMat));

    STATE.scene.add(heartGroup);
    STATE.heartGroup = heartGroup;
  }

  function buildOrbitingPhrases() {
    const total = ROMANTIC_PHRASES.length;
    for (let i = 0; i < total; i++) {
      const text = ROMANTIC_PHRASES[i];
      const { texture, aspect } = createPhraseTexture(text);

      const mat = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        opacity: 0.92,
        depthWrite: false
      });
      STATE.disposables.materials.push(mat);

      const sprite = new THREE.Sprite(mat);
      const spriteH = 1.05;
      const spriteW = spriteH * aspect;
      sprite.scale.set(spriteW, spriteH, 1);

      const radius = 7.4 + (i % 4) * 3.4 + Math.random() * 1.1;
      const angle = (i / total) * Math.PI * 2 + 0.35;
      const yBase = 0.45 + (i % 3) * 0.65;
      const speed = 0.085 + (i % 3) * 0.025;

      sprite.position.set(
        Math.cos(angle) * radius,
        yBase,
        Math.sin(angle) * radius
      );

      STATE.scene.add(sprite);
      STATE.orbitingPhrases.push({
        sprite: sprite,
        radius: radius,
        angle: angle,
        yBase: yBase,
        speed: speed,
        phase: i * 0.9,
        baseW: spriteW,
        baseH: spriteH
      });
    }
  }

  function buildNodeDefinitions(dailyReason, dailyPromise) {
    return [
      {
        icon: "💌",
        title: "Carta para Galy",
        subtitle: "Tu carta especial",
        theme: "modal-letter",
        action: { type: "modal", modalId: "modal-letter" }
      },
      {
        icon: "🌟",
        title: "Razón Hoy #" + dailyReason.number,
        snippet: dailyReason.text,
        theme: "daily-reason",
        action: { type: "daily-reason" }
      },
      {
        icon: "📸",
        title: "Nuestra Galería",
        subtitle: "Fotos y video",
        theme: "modal-gallery",
        action: { type: "modal", modalId: "modal-gallery" }
      },
      {
        icon: SPECIAL_CARDS[0].icon,
        title: SPECIAL_CARDS[0].title,
        subtitle: SPECIAL_CARDS[0].subtitle,
        theme: SPECIAL_CARDS[0].theme,
        action: {
          type: "phrase",
          title: SPECIAL_CARDS[0].title,
          text: SPECIAL_CARDS[0].text
        }
      },
      {
        icon: "✨",
        title: "101 Razones",
        subtitle: "Por las que te amo",
        theme: "modal-reasons",
        action: { type: "modal", modalId: "modal-reasons" }
      },
      {
        icon: "💫",
        title: "Promesa Hoy #" + dailyPromise.number,
        snippet: dailyPromise.text,
        theme: "daily-promise",
        action: { type: "daily-promise" }
      },
      {
        icon: "💍",
        title: "101 Promesas",
        subtitle: "Mi pacto contigo",
        theme: "modal-promises",
        action: { type: "modal", modalId: "modal-promises" }
      },
      {
        icon: SPECIAL_CARDS[1].icon,
        title: SPECIAL_CARDS[1].title,
        subtitle: SPECIAL_CARDS[1].subtitle,
        theme: SPECIAL_CARDS[1].theme,
        action: {
          type: "phrase",
          title: SPECIAL_CARDS[1].title,
          text: SPECIAL_CARDS[1].text
        }
      },
      {
        icon: SPECIAL_CARDS[2].icon,
        title: SPECIAL_CARDS[2].title,
        subtitle: SPECIAL_CARDS[2].subtitle,
        theme: SPECIAL_CARDS[2].theme,
        action: {
          type: "phrase",
          title: SPECIAL_CARDS[2].title,
          text: SPECIAL_CARDS[2].text
        }
      }
    ];
  }

  function createCometHeadTexture(pal) {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const cx = size * 0.5;
    const cy = size * 0.5;

    // Halo exterior muy suave y etéreo
    ctx.save();
    ctx.globalAlpha = 0.55;
    const outerGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx * 0.92);
    outerGlow.addColorStop(0.0, pal.glow);
    outerGlow.addColorStop(0.32, pal.tail);
    outerGlow.addColorStop(1.0, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = outerGlow;
    ctx.fillRect(0, 0, size, size);
    ctx.restore();

    // Núcleo delicado del cometa
    const coreGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx * 0.42);
    coreGlow.addColorStop(0.0, "rgba(255, 255, 255, 0.98)");
    coreGlow.addColorStop(0.24, pal.core);
    coreGlow.addColorStop(0.62, pal.glow);
    coreGlow.addColorStop(1.0, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = coreGlow;
    ctx.fillRect(0, 0, size, size);

    // Destello fino en cruz de 4 puntas (estrella titilante sutil)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = 0.78;
    for (let arm = 0; arm < 2; arm++) {
      ctx.save();
      if (arm === 1) ctx.rotate(Math.PI * 0.5);
      const flare = ctx.createLinearGradient(-cx * 0.7, 0, cx * 0.7, 0);
      flare.addColorStop(0, "rgba(255,255,255,0)");
      flare.addColorStop(0.4, pal.glow);
      flare.addColorStop(0.5, "#ffffff");
      flare.addColorStop(0.6, pal.glow);
      flare.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.ellipse(0, 0, cx * 0.68, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    STATE.disposables.textures.push(tex);
    return tex;
  }

  function createCometLabelTexture(text, pal) {
    const width = 420;
    const height = 84;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, width, height);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "400 20px 'Poppins', 'Segoe UI', sans-serif";

    ctx.save();
    ctx.shadowColor = pal.glow;
    ctx.shadowBlur = 10;
    ctx.fillStyle = pal.text;
    ctx.globalAlpha = 0.82;
    ctx.fillText(text, width * 0.5, height * 0.5);
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    STATE.disposables.textures.push(tex);
    return { texture: tex, aspect: width / height };
  }

  function buildCouponComet(particleTex, weekIndex) {
    const pal = getCometPalette(weekIndex);
    const action = { type: "coupon-comet" };

    const headTex = createCometHeadTexture(pal);
    const headMat = new THREE.SpriteMaterial({
      map: headTex,
      transparent: true,
      opacity: 0.86,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    STATE.disposables.materials.push(headMat);

    const headSprite = new THREE.Sprite(headMat);
    headSprite.scale.set(2.0, 2.0, 1);
    headSprite.userData.action = action;

    // Área táctil sutil más amplia para facilitar el clic
    const hitMat = new THREE.SpriteMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    STATE.disposables.materials.push(hitMat);
    const hitSprite = new THREE.Sprite(hitMat);
    hitSprite.scale.set(3.4, 3.4, 1);
    hitSprite.userData.action = action;

    // Etiqueta sutil arriba del cometa: "cupón semanal"
    const labelData = createCometLabelTexture("cupón semanal", pal);
    const labelMat = new THREE.SpriteMaterial({
      map: labelData.texture,
      transparent: true,
      opacity: 0.62,
      depthWrite: false
    });
    STATE.disposables.materials.push(labelMat);
    const labelSprite = new THREE.Sprite(labelMat);
    const labelH = 0.60;
    labelSprite.scale.set(labelH * labelData.aspect, labelH, 1);
    labelSprite.userData.action = action;

    // Estela fina y sutil de polvo estelar detrás del cometa
    const tailCount = 90;
    const tailPositions = new Float32Array(tailCount * 3);
    const tailColors = new Float32Array(tailCount * 3);
    const tailOffsets = new Float32Array(tailCount * 3);
    const cHead = new THREE.Color(pal.hex);
    const cTail = new THREE.Color(pal.tailHex);
    const tmp = new THREE.Color();

    for (let i = 0; i < tailCount; i++) {
      const f = i / (tailCount - 1);
      tailOffsets[i * 3] = (Math.random() - 0.5) * (0.05 + f * 0.36);
      tailOffsets[i * 3 + 1] = (Math.random() - 0.5) * (0.05 + f * 0.30);
      tailOffsets[i * 3 + 2] = (Math.random() - 0.5) * (0.05 + f * 0.36);

      tmp.copy(cHead).lerp(cTail, f);
      const fade = Math.pow(1 - f, 1.85);
      tailColors[i * 3] = tmp.r * fade;
      tailColors[i * 3 + 1] = tmp.g * fade;
      tailColors[i * 3 + 2] = tmp.b * fade;
    }

    const tailGeo = new THREE.BufferGeometry();
    tailGeo.setAttribute("position", new THREE.BufferAttribute(tailPositions, 3));
    tailGeo.setAttribute("color", new THREE.BufferAttribute(tailColors, 3));

    const tailMat = new THREE.PointsMaterial({
      size: 0.28,
      map: particleTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    });

    STATE.disposables.geometries.push(tailGeo);
    STATE.disposables.materials.push(tailMat);

    const tailPoints = new THREE.Points(tailGeo, tailMat);

    STATE.scene.add(tailPoints);
    STATE.scene.add(headSprite);
    STATE.scene.add(hitSprite);
    STATE.scene.add(labelSprite);

    STATE.interactiveSprites.push(headSprite, hitSprite, labelSprite);
    STATE.couponComet = {
      headSprite: headSprite,
      hitSprite: hitSprite,
      labelSprite: labelSprite,
      tailPoints: tailPoints,
      tailGeo: tailGeo,
      tailOffsets: tailOffsets,
      tailCount: tailCount,
      angle: 0.65,
      rx: 21.5,
      rz: 18.8,
      yBase: 5.8,
      speed: 0.135,
      currentZoom: 1
    };
  }

  function createMemorialStarTexture(colorCfg) {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const cx = size * 0.5;
    const cy = size * 0.5;

    const core = (colorCfg && colorCfg.core) || "#ffffff";
    const glow = (colorCfg && colorCfg.glow) || "#f9a8d4";
    const outer = (colorCfg && colorCfg.outer) || glow;

    // Halo difuso sutil del color característico de la estrella
    ctx.save();
    ctx.globalAlpha = 0.54;
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx * 0.86);
    halo.addColorStop(0.0, core);
    halo.addColorStop(0.16, glow);
    halo.addColorStop(0.42, outer);
    halo.addColorStop(1.0, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);
    ctx.restore();

    // Destello fino en cruz (4 puntas) + destello diagonal muy sutil
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 4; i++) {
      const isDiag = i >= 2;
      ctx.save();
      ctx.rotate(isDiag ? (i - 2) * Math.PI * 0.5 + Math.PI * 0.25 : i * Math.PI * 0.5);
      ctx.globalAlpha = isDiag ? 0.20 : 0.68;
      const len = isDiag ? cx * 0.34 : cx * 0.62;
      const thick = isDiag ? 1.4 : 2.0;
      const lin = ctx.createLinearGradient(-len, 0, len, 0);
      lin.addColorStop(0.0, "rgba(255,255,255,0)");
      lin.addColorStop(0.38, glow);
      lin.addColorStop(0.5, core);
      lin.addColorStop(0.62, glow);
      lin.addColorStop(1.0, "rgba(255,255,255,0)");
      ctx.fillStyle = lin;
      ctx.beginPath();
      ctx.ellipse(0, 0, len, thick, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Punto central delicado
    const centerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx * 0.13);
    centerGrad.addColorStop(0.0, "#ffffff");
    centerGrad.addColorStop(0.5, core);
    centerGrad.addColorStop(1.0, "rgba(255,255,255,0)");
    ctx.fillStyle = centerGrad;
    ctx.fillRect(0, 0, size, size);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    STATE.disposables.textures.push(tex);
    return tex;
  }

  function buildMemorialStars(starsList) {
    const list = Array.isArray(starsList) && starsList.length
      ? starsList
      : (typeof global.MEMORIAL_STARS !== "undefined" && Array.isArray(global.MEMORIAL_STARS)
        ? global.MEMORIAL_STARS
        : []);

    for (let i = 0; i < list.length; i++) {
      const star = list[i];
      if (!star) continue;
      const pos = star.position || { x: -24 + i * 24, y: 16 + i * 2, z: -22 };
      const action = { type: "memorial-star", star: star };

      const starTex = createMemorialStarTexture(star.color);
      const starMat = new THREE.SpriteMaterial({
        map: starTex,
        transparent: true,
        opacity: 0.74,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      STATE.disposables.materials.push(starMat);

      const baseScale = 2.1;
      const sprite = new THREE.Sprite(starMat);
      sprite.position.set(pos.x, pos.y, pos.z);
      sprite.scale.set(baseScale, baseScale, 1);
      sprite.userData.action = action;

      // Área táctil generosa para facilitar el clic en una estrella lejana
      const hitMat = new THREE.SpriteMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false
      });
      STATE.disposables.materials.push(hitMat);
      const hitSprite = new THREE.Sprite(hitMat);
      hitSprite.position.set(pos.x, pos.y, pos.z);
      hitSprite.scale.set(4.0, 4.0, 1);
      hitSprite.userData.action = action;

      STATE.scene.add(sprite);
      STATE.scene.add(hitSprite);
      STATE.interactiveSprites.push(sprite, hitSprite);

      STATE.memorialStars.push({
        sprite: sprite,
        hitSprite: hitSprite,
        baseScale: baseScale,
        phase: i * 2.1,
        currentZoom: 1
      });
    }
  }

  function createTeAmoVariantTexture(text, glowColor, fillColor) {
    const width = 512;
    const height = 128;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, width, height);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    let fontSize = 44;
    ctx.font = "700 " + fontSize + "px 'Poppins', 'Segoe UI', sans-serif";
    while (ctx.measureText(text).width > width - 48 && fontSize > 22) {
      fontSize -= 2;
      ctx.font = "700 " + fontSize + "px 'Poppins', 'Segoe UI', sans-serif";
    }

    ctx.save();
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 24;
    ctx.fillStyle = fillColor;
    ctx.fillText(text, width * 0.5, height * 0.5);
    ctx.restore();

    ctx.save();
    ctx.shadowColor = "rgba(255, 255, 255, 0.9)";
    ctx.shadowBlur = 8;
    ctx.fillStyle = "#fff8fc";
    ctx.fillText(text, width * 0.5, height * 0.5);
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    STATE.disposables.textures.push(tex);
    return { texture: tex, aspect: width / height };
  }

  function ensureTeAmoSprites() {
    if (STATE.teAmoSprites.length || !STATE.scene) return;

    const variants = [
      createTeAmoVariantTexture("TE AMO MI PRINCESA 💖", "rgba(255, 56, 160, 0.95)", "#ffd1ea"),
      createTeAmoVariantTexture("TE AMO MI VIDA ❤️", "rgba(255, 77, 148, 0.95)", "#fff0f7"),
      createTeAmoVariantTexture("TE AMO MI CHIQUITA 💕", "rgba(232, 121, 249, 0.92)", "#f5d0fe"),
      createTeAmoVariantTexture("TE AMO MI CIELO ✨", "rgba(56, 189, 248, 0.90)", "#e0f2fe"),
      createTeAmoVariantTexture("TE AMO MI ESTRELLITA ⭐", "rgba(251, 191, 36, 0.94)", "#fef3c7"),
      createTeAmoVariantTexture("TE AMO", "rgba(244, 114, 182, 0.94)", "#fce7f3"),
      createTeAmoVariantTexture("TE AMO MUCHÍSIMO ♾️", "rgba(168, 85, 247, 0.92)", "#ede9fe")
    ];

    const count = 42;
    for (let i = 0; i < count; i++) {
      const v = variants[i % variants.length];
      const mat = new THREE.SpriteMaterial({
        map: v.texture,
        transparent: true,
        opacity: 0,
        depthWrite: false
      });
      STATE.disposables.materials.push(mat);

      const sprite = new THREE.Sprite(mat);
      const baseH = 0.95 + (i % 4) * 0.28;
      const baseW = baseH * v.aspect;
      sprite.scale.set(baseW, baseH, 1);
      sprite.visible = false;

      const radius = 5.5 + ((i * 7) % 18) * 0.95 + Math.random() * 1.1;
      const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.35;
      const yBase = -1.2 + ((i * 5) % 13) * 0.95;
      const speed = 0.12 + (i % 5) * 0.05;

      sprite.position.set(
        Math.cos(angle) * radius,
        yBase,
        Math.sin(angle) * radius
      );

      STATE.scene.add(sprite);
      STATE.teAmoSprites.push({
        sprite: sprite,
        radius: radius,
        angle: angle,
        yBase: yBase,
        speed: speed,
        phase: i * 0.65,
        delay: (i % 7) * 0.05,
        baseW: baseW,
        baseH: baseH
      });
    }
  }

  function triggerTeAmoEasterEgg() {
    ensureTeAmoSprites();
    STATE.teAmoMode.active = true;
    STATE.teAmoMode.elapsed = 0;
    STATE.spinTracker.samples = [];
    STATE.hoveredSprite = null;

    if (STATE.container) {
      STATE.container.style.cursor = "grab";
    }

    for (let i = 0; i < STATE.teAmoSprites.length; i++) {
      const t = STATE.teAmoSprites[i];
      t.sprite.visible = true;
      t.sprite.material.opacity = 0;
    }
  }

  function buildInteractiveNodes(dailyReason, dailyPromise) {
    const defs = buildNodeDefinitions(dailyReason, dailyPromise);
    const total = defs.length;

    for (let i = 0; i < total; i++) {
      const cfg = defs[i];
      const { texture, aspect } = createNodeCardTexture(cfg);

      const mat = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthWrite: false
      });
      STATE.disposables.materials.push(mat);

      const sprite = new THREE.Sprite(mat);
      const baseH = 2.85;
      const baseW = baseH * aspect;
      sprite.scale.set(baseW, baseH, 1);
      sprite.userData.action = cfg.action;

      const isOuter = i % 2 === 1;
      const radius = isOuter ? 14.2 + (i % 3) * 0.9 : 10.2 + (i % 3) * 0.8;
      const angle = (i / total) * Math.PI * 2;
      const yBase = isOuter ? 2.0 + (i % 3) * 1.15 : 2.9 + (i % 2) * 1.3;
      const speed = isOuter ? 0.045 : 0.062;

      sprite.position.set(
        Math.cos(angle) * radius,
        yBase,
        Math.sin(angle) * radius
      );

      STATE.scene.add(sprite);
      STATE.interactiveSprites.push(sprite);
      STATE.orbitingNodes.push({
        sprite: sprite,
        radius: radius,
        angle: angle,
        yBase: yBase,
        speed: speed,
        phase: i * 0.75,
        baseW: baseW,
        baseH: baseH,
        currentZoom: 1
      });
    }
  }

  // --------------------------------------------------------------------------
  // Interacción (Raycaster sin falsos clics al arrastrar, 1 raycast/frame máx.)
  // --------------------------------------------------------------------------
  function getPointerNDC(coords) {
    const targetEl = STATE.renderer ? STATE.renderer.domElement : STATE.container;
    const rect = targetEl.getBoundingClientRect();
    const width = rect.width || 1;
    const height = rect.height || 1;
    if (!STATE.pointerVec) {
      STATE.pointerVec = new THREE.Vector2();
    }
    STATE.pointerVec.set(
      ((coords.clientX - rect.left) / width) * 2 - 1,
      -((coords.clientY - rect.top) / height) * 2 + 1
    );
    return STATE.pointerVec;
  }

  function raycastNodes(coords) {
    if (!STATE.raycaster || !STATE.camera || !STATE.interactiveSprites.length || !coords) {
      return null;
    }

    const visibleSprites = STATE.visibleSpritesScratch;
    visibleSprites.length = 0;
    for (let i = 0; i < STATE.interactiveSprites.length; i++) {
      const s = STATE.interactiveSprites[i];
      if (s && s.visible) visibleSprites.push(s);
    }

    if (!visibleSprites.length) return null;
    const ndc = getPointerNDC(coords);
    STATE.raycaster.setFromCamera(ndc, STATE.camera);
    const hits = STATE.raycaster.intersectObjects(visibleSprites, false);
    return hits.length > 0 ? hits[0] : null;
  }

  function cancelPendingHoverRaycast() {
    if (STATE.hoverRafId !== null) {
      global.cancelAnimationFrame(STATE.hoverRafId);
      STATE.hoverRafId = null;
    }
    STATE.pendingPointer = null;
  }

  function flushHoverRaycast() {
    STATE.hoverRafId = null;
    const coords = STATE.pendingPointer;
    STATE.pendingPointer = null;

    if (!STATE.container || !coords || STATE.isOrbitDragging || STATE.isPaused) {
      return;
    }

    const hit = raycastNodes(coords);
    if (hit) {
      STATE.hoveredSprite = hit.object;
      STATE.container.style.cursor = "pointer";
    } else {
      STATE.hoveredSprite = null;
      STATE.container.style.cursor = "grab";
    }
  }

  function onPointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    STATE.pointerDownPos = { x: event.clientX, y: event.clientY };
    STATE.isOrbitDragging = false;
  }

  function onPointerMove(event) {
    if (!STATE.container || event.pointerType === "touch") return;

    if (STATE.pointerDownPos) {
      const dx = event.clientX - STATE.pointerDownPos.x;
      const dy = event.clientY - STATE.pointerDownPos.y;
      if (Math.hypot(dx, dy) >= 7) {
        STATE.isOrbitDragging = true;
        cancelPendingHoverRaycast();
        STATE.hoveredSprite = null;
        STATE.container.style.cursor = "grabbing";
        return;
      }
    }

    if (STATE.isOrbitDragging) return;

    STATE.pendingPointer = { clientX: event.clientX, clientY: event.clientY };
    if (STATE.hoverRafId === null) {
      STATE.hoverRafId = global.requestAnimationFrame(flushHoverRaycast);
    }
  }

  function onPointerUp(event) {
    const downPos = STATE.pointerDownPos;
    const wasDragging = STATE.isOrbitDragging;
    STATE.pointerDownPos = null;
    STATE.isOrbitDragging = false;
    cancelPendingHoverRaycast();

    if (!downPos) return;
    const dx = event.clientX - downPos.x;
    const dy = event.clientY - downPos.y;
    const distance = Math.hypot(dx, dy);

    if (!wasDragging && distance < 7) {
      const hit = raycastNodes(event);
      if (hit && hit.object && hit.object.userData && hit.object.userData.action) {
        if (typeof STATE.onSelectNode === "function") {
          STATE.onSelectNode(hit.object.userData.action);
        }
      }
    }

    if (STATE.container) {
      STATE.container.style.cursor = STATE.hoveredSprite ? "pointer" : "grab";
    }
  }

  function onPointerCancel() {
    STATE.pointerDownPos = null;
    STATE.isOrbitDragging = false;
    cancelPendingHoverRaycast();
    STATE.hoveredSprite = null;
    if (STATE.container) {
      STATE.container.style.cursor = "";
    }
  }

  function bindEvents() {
    if (STATE.listenersBound) return;
    global.addEventListener("resize", resize);
    if (STATE.renderer && STATE.renderer.domElement) {
      const el = STATE.renderer.domElement;
      el.addEventListener("pointerdown", onPointerDown);
      el.addEventListener("pointermove", onPointerMove);
      el.addEventListener("pointerup", onPointerUp);
      el.addEventListener("pointercancel", onPointerCancel);
    }
    STATE.listenersBound = true;
  }

  function unbindEvents() {
    if (!STATE.listenersBound) return;
    global.removeEventListener("resize", resize);
    if (STATE.renderer && STATE.renderer.domElement) {
      const el = STATE.renderer.domElement;
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointercancel", onPointerCancel);
    }
    STATE.listenersBound = false;
  }

  // --------------------------------------------------------------------------
  // Loop de Animación
  // --------------------------------------------------------------------------
  function animate(now) {
    if (STATE.isPaused || STATE.isFallback) {
      STATE.rafId = null;
      return;
    }

    STATE.rafId = global.requestAnimationFrame(animate);

    const timeMs = typeof now === "number" ? now : performance.now();
    const rawDt = (timeMs - STATE.lastTime) * 0.001;
    const dt = Math.min(Math.max(rawDt, 0), 0.1);
    STATE.lastTime = timeMs;
    STATE.elapsed += dt;

    // Detectar 3 giros rápidos alrededor de la galaxia para activar el easter egg
    if (STATE.camera) {
      const tx = STATE.controls ? STATE.controls.target.x : 0;
      const tz = STATE.controls ? STATE.controls.target.z : 0;
      const azimuth = Math.atan2(STATE.camera.position.x - tx, STATE.camera.position.z - tz);

      if (STATE.spinTracker.lastAzimuth !== null && dt > 0) {
        let dAngle = azimuth - STATE.spinTracker.lastAzimuth;
        if (dAngle > Math.PI) dAngle -= Math.PI * 2;
        if (dAngle < -Math.PI) dAngle += Math.PI * 2;

        if (!STATE.teAmoMode.active && STATE.elapsed >= STATE.teAmoMode.cooldownUntil) {
          const angVel = Math.abs(dAngle) / dt;
          if (angVel > 1.35) {
            STATE.spinTracker.samples.push({ t: STATE.elapsed, delta: dAngle });
          }
          const windowSec = 4.8;
          while (
            STATE.spinTracker.samples.length &&
            STATE.elapsed - STATE.spinTracker.samples[0].t > windowSec
          ) {
            STATE.spinTracker.samples.shift();
          }

          let netSpin = 0;
          for (let i = 0; i < STATE.spinTracker.samples.length; i++) {
            netSpin += STATE.spinTracker.samples[i].delta;
          }
          if (Math.abs(netSpin) >= Math.PI * 2 * 2.85) {
            triggerTeAmoEasterEgg();
          }
        }
      }
      STATE.spinTracker.lastAzimuth = azimuth;
    }

    // Factor de mezcla suave (0 -> normal, 1 -> lluvia de "TE AMO" por 7s)
    let teAmoBlend = 0;
    if (STATE.teAmoMode.active) {
      STATE.teAmoMode.elapsed += dt;
      const e = STATE.teAmoMode.elapsed;
      const dur = STATE.teAmoMode.duration;

      if (e >= dur) {
        STATE.teAmoMode.active = false;
        STATE.teAmoMode.cooldownUntil = STATE.elapsed + 1.5;
        teAmoBlend = 0;
        for (let i = 0; i < STATE.teAmoSprites.length; i++) {
          STATE.teAmoSprites[i].sprite.visible = false;
          STATE.teAmoSprites[i].sprite.material.opacity = 0;
        }
      } else if (e < 0.55) {
        teAmoBlend = e / 0.55;
      } else if (e > dur - 0.85) {
        teAmoBlend = Math.max(0, (dur - e) / 0.85);
      } else {
        teAmoBlend = 1;
      }
    }

    const nodeFactor = 1 - teAmoBlend;

    if (STATE.starField) {
      STATE.starField.rotation.y += dt * 0.014;
    }

    if (STATE.spiralGalaxy) {
      STATE.spiralGalaxy.rotation.y += dt * (0.16 + 0.22 * teAmoBlend);
    }

    if (STATE.ambientDust) {
      STATE.ambientDust.rotation.y -= dt * 0.045;
    }

    for (let i = 0; i < STATE.shaderMaterials.length; i++) {
      const mat = STATE.shaderMaterials[i];
      if (mat && mat.uniforms && mat.uniforms.uTime) {
        mat.uniforms.uTime.value = STATE.elapsed;
      }
    }

    if (STATE.accretionGroup) {
      STATE.accretionGroup.rotation.y -= dt * 0.42;
    }

    if (STATE.heartGroup) {
      const pulseAmp = 1 + 0.45 * teAmoBlend;
      const beat =
        1 +
        0.055 * pulseAmp * Math.sin(STATE.elapsed * 2.6) +
        0.02 * pulseAmp * Math.sin(STATE.elapsed * 5.2);
      STATE.heartGroup.scale.setScalar(beat);
      STATE.heartGroup.position.y = 6.5 + Math.sin(STATE.elapsed * 1.35) * 0.28;
      STATE.heartGroup.rotation.y += dt * (0.26 + 0.3 * teAmoBlend);
    }

    for (let i = 0; i < STATE.orbitingPhrases.length; i++) {
      const p = STATE.orbitingPhrases[i];
      p.angle += dt * p.speed;
      p.sprite.position.x = Math.cos(p.angle) * p.radius;
      p.sprite.position.z = Math.sin(p.angle) * p.radius;
      p.sprite.position.y = p.yBase + Math.sin(STATE.elapsed * 1.1 + p.phase) * 0.22;

      p.sprite.visible = nodeFactor > 0.02;
      if (p.sprite.visible) {
        const sScale = 0.4 + 0.6 * nodeFactor;
        p.sprite.scale.set(p.baseW * sScale, p.baseH * sScale, 1);
        p.sprite.material.opacity = 0.92 * nodeFactor;
      }
    }

    for (let i = 0; i < STATE.orbitingNodes.length; i++) {
      const n = STATE.orbitingNodes[i];
      n.angle += dt * n.speed;
      n.sprite.position.x = Math.cos(n.angle) * n.radius;
      n.sprite.position.z = Math.sin(n.angle) * n.radius;
      n.sprite.position.y = n.yBase + Math.sin(STATE.elapsed * 1.25 + n.phase) * 0.28;

      const targetZoom = STATE.hoveredSprite === n.sprite ? 1.1 : 1.0;
      n.currentZoom += (targetZoom - n.currentZoom) * Math.min(1, dt * 10);

      n.sprite.visible = nodeFactor > 0.02;
      if (n.sprite.visible) {
        const nScale = n.currentZoom * (0.35 + 0.65 * nodeFactor);
        n.sprite.scale.set(n.baseW * nScale, n.baseH * nScale, 1);
        n.sprite.material.opacity = nodeFactor;
      }
    }

    if (STATE.teAmoMode.active || teAmoBlend > 0.01) {
      const modeElapsed = STATE.teAmoMode.elapsed;
      for (let i = 0; i < STATE.teAmoSprites.length; i++) {
        const t = STATE.teAmoSprites[i];
        t.angle += dt * t.speed;
        t.sprite.position.x = Math.cos(t.angle) * t.radius;
        t.sprite.position.z = Math.sin(t.angle) * t.radius;
        t.sprite.position.y = t.yBase + Math.sin(STATE.elapsed * 1.6 + t.phase) * 0.36;

        const appear = Math.min(1, Math.max(0, (modeElapsed - t.delay) / 0.45));
        const localBlend = Math.min(teAmoBlend, appear);
        t.sprite.visible = localBlend > 0.01;
        if (t.sprite.visible) {
          const pulse = 0.94 + 0.08 * Math.sin(STATE.elapsed * 3.0 + t.phase);
          const scaleFactor = (0.45 + 0.55 * localBlend) * pulse;
          t.sprite.scale.set(t.baseW * scaleFactor, t.baseH * scaleFactor, 1);
          t.sprite.material.opacity = 0.95 * localBlend;
        }
      }
    }

    if (STATE.couponComet) {
      const c = STATE.couponComet;
      c.angle += dt * c.speed;

      const cx = Math.cos(c.angle) * c.rx;
      const cz = Math.sin(c.angle) * c.rz;
      const cy = c.yBase + Math.sin(c.angle * 2) * 1.15;

      c.headSprite.position.set(cx, cy, cz);
      c.hitSprite.position.set(cx, cy, cz);
      c.labelSprite.position.set(cx, cy + 1.05, cz);

      const isCometHovered =
        STATE.hoveredSprite === c.headSprite ||
        STATE.hoveredSprite === c.hitSprite ||
        STATE.hoveredSprite === c.labelSprite;
      const targetCometZoom = isCometHovered ? 1.2 : 1.0;
      c.currentZoom += (targetCometZoom - c.currentZoom) * Math.min(1, dt * 10);

      // Titileo suave y sutil del cometa
      const twinkle =
        0.78 +
        0.22 * Math.sin(STATE.elapsed * 5.8) * Math.cos(STATE.elapsed * 2.6);
      const headScale = 2.0 * c.currentZoom * (0.93 + 0.12 * twinkle);
      c.headSprite.scale.set(headScale, headScale, 1);
      c.headSprite.material.opacity = isCometHovered
        ? 0.96
        : Math.min(0.92, 0.58 + 0.30 * twinkle);
      c.labelSprite.material.opacity = isCometHovered ? 0.90 : 0.50 + 0.14 * twinkle;

      // Actualizar estela siguiendo la órbita hacia atrás
      const posAttr = c.tailGeo.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < c.tailCount; i++) {
        const f = i / (c.tailCount - 1);
        const trailAngle = c.angle - f * 0.46;
        const idx3 = i * 3;
        arr[idx3] = Math.cos(trailAngle) * c.rx + c.tailOffsets[idx3];
        arr[idx3 + 1] = c.yBase + Math.sin(trailAngle * 2) * 1.15 + c.tailOffsets[idx3 + 1];
        arr[idx3 + 2] = Math.sin(trailAngle) * c.rz + c.tailOffsets[idx3 + 2];
      }
      posAttr.needsUpdate = true;
    }

    for (let i = 0; i < STATE.memorialStars.length; i++) {
      const m = STATE.memorialStars[i];
      const isHovered =
        STATE.hoveredSprite === m.sprite || STATE.hoveredSprite === m.hitSprite;
      const targetZoom = isHovered ? 1.35 : 1.0;
      m.currentZoom += (targetZoom - m.currentZoom) * Math.min(1, dt * 8);

      const twinkle = 0.78 + 0.22 * Math.sin(STATE.elapsed * 2.2 + m.phase);
      const s = m.baseScale * m.currentZoom * (0.95 + 0.10 * twinkle);
      m.sprite.scale.set(s, s, 1);
      m.sprite.material.opacity = isHovered ? 0.96 : 0.52 + 0.24 * twinkle;
    }

    if (STATE.introAnim && STATE.introAnim.active && STATE.camera) {
      STATE.introAnim.elapsed += dt;
      const t = Math.min(1, STATE.introAnim.elapsed / STATE.introAnim.duration);
      const eased = 1 - Math.pow(1 - t, 3);
      STATE.camera.position.lerpVectors(
        STATE.introAnim.startPos,
        STATE.introAnim.endPos,
        eased
      );
      if (t >= 1) {
        STATE.introAnim.active = false;
      }
    }

    if (STATE.controls) {
      STATE.controls.update();
    } else if (STATE.camera) {
      const camAngle = STATE.elapsed * 0.08;
      STATE.camera.position.x = Math.sin(camAngle) * 34;
      STATE.camera.position.z = Math.cos(camAngle) * 34;
      STATE.camera.lookAt(0, 1.5, 0);
    }

    if (STATE.renderer && STATE.scene && STATE.camera) {
      STATE.renderer.render(STATE.scene, STATE.camera);
    }
  }

  function startLoop() {
    if (STATE.isPaused || STATE.isFallback || STATE.rafId !== null) return;
    STATE.lastTime = performance.now();
    STATE.rafId = global.requestAnimationFrame(animate);
  }

  function stopLoop() {
    cancelPendingHoverRaycast();
    if (STATE.rafId !== null) {
      global.cancelAnimationFrame(STATE.rafId);
      STATE.rafId = null;
    }
  }

  // --------------------------------------------------------------------------
  // Fallback CSS Interactivo (si falta THREE o falla WebGLRenderer)
  // --------------------------------------------------------------------------
  function ensureFallbackStyles() {
    if (document.getElementById("galaxy-fallback-styles")) return;
    const style = document.createElement("style");
    style.id = "galaxy-fallback-styles";
    style.textContent = [
      ".galaxy-css-fallback{position:relative;width:100%;height:100%;min-height:100vh;overflow-y:auto;overflow-x:hidden;background:radial-gradient(circle at 50% 35%,rgba(190,24,93,.28),rgba(88,28,135,.22) 38%,#070212 78%);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:125px 20px 110px;box-sizing:border-box;color:#fff;font-family:'Poppins',sans-serif}",
      ".galaxy-css-fallback.is-paused *{animation-play-state:paused !important}",
      ".gcf-center{position:relative;display:flex;flex-direction:column;align-items:center;margin-bottom:26px;text-align:center}",
      ".gcf-heart{font-size:64px;line-height:1;filter:drop-shadow(0 0 24px rgba(255,61,154,.85));animation:gcfBeat 1.8s ease-in-out infinite}",
      ".gcf-vortex{width:190px;height:46px;margin-top:-6px;border-radius:50%;border:2px solid rgba(255,106,179,.55);box-shadow:0 0 30px rgba(236,72,153,.45),inset 0 0 24px rgba(168,85,247,.5);background:radial-gradient(circle,#04010a 26%,rgba(236,72,153,.38) 58%,transparent 75%);animation:gcfSpin 10s linear infinite}",
      ".gcf-phrases{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;max-width:780px;margin-bottom:22px}",
      ".gcf-phrase{font-size:12px;letter-spacing:.08em;padding:5px 12px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,130,205,.32);color:#ffd6ec;text-shadow:0 0 10px rgba(255,61,154,.8)}",
      ".gcf-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;width:100%;max-width:960px}",
      ".gcf-card{appearance:none;cursor:pointer;text-align:left;padding:16px;border-radius:18px;border:1px solid rgba(255,140,210,.38);background:linear-gradient(155deg,rgba(42,14,62,.86),rgba(16,7,32,.92));color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.35);transition:transform .2s ease,border-color .2s ease}",
      ".gcf-card:hover{transform:translateY(-3px);border-color:#ff7ac3}",
      ".gcf-card-icon{font-size:26px;display:block;margin-bottom:6px}",
      ".gcf-card-title{font-size:15px;font-weight:600;display:block;margin-bottom:4px}",
      ".gcf-card-sub{font-size:12px;color:rgba(255,226,244,.8);display:block;line-height:1.4}",
      "@keyframes gcfBeat{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}",
      "@keyframes gcfSpin{from{transform:rotateX(65deg) rotateZ(0deg)}to{transform:rotateX(65deg) rotateZ(360deg)}}"
    ].join("");
    document.head.appendChild(style);
  }

  function renderCssFallback(container, dailyReason, dailyPromise, weekIndex) {
    ensureFallbackStyles();
    STATE.isFallback = true;
    container.innerHTML = "";

    const wrapper = document.createElement("div");
    wrapper.className = "galaxy-css-fallback" + (STATE.isPaused ? " is-paused" : "");

    const center = document.createElement("div");
    center.className = "gcf-center";
    center.innerHTML =
      '<div class="gcf-heart">💖</div><div class="gcf-vortex" aria-hidden="true"></div>';
    wrapper.appendChild(center);

    const phrasesBar = document.createElement("div");
    phrasesBar.className = "gcf-phrases";
    ROMANTIC_PHRASES.forEach((phrase) => {
      const tag = document.createElement("span");
      tag.className = "gcf-phrase";
      tag.textContent = phrase;
      phrasesBar.appendChild(tag);
    });
    wrapper.appendChild(phrasesBar);

    const grid = document.createElement("div");
    grid.className = "gcf-grid";
    const defs = buildNodeDefinitions(dailyReason, dailyPromise);
    const cometPal = getCometPalette(weekIndex);
    defs.push({
      icon: "☄️",
      title: "cupón semanal",
      subtitle: "Toca el cometa para obtener tu cupón",
      borderColor: cometPal.glow,
      action: { type: "coupon-comet" }
    });

    defs.forEach((cfg) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gcf-card";
      if (cfg.borderColor) {
        btn.style.borderColor = cfg.borderColor;
        btn.style.boxShadow = "0 0 20px " + cfg.borderColor + "44";
      }

      const iconEl = document.createElement("span");
      iconEl.className = "gcf-card-icon";
      iconEl.textContent = cfg.icon;

      const titleEl = document.createElement("span");
      titleEl.className = "gcf-card-title";
      titleEl.textContent = cfg.title;

      const subEl = document.createElement("span");
      subEl.className = "gcf-card-sub";
      const subText = cfg.snippet || cfg.subtitle || "Toca para abrir";
      subEl.textContent = subText.length > 78 ? subText.slice(0, 75).trim() + "..." : subText;

      btn.appendChild(iconEl);
      btn.appendChild(titleEl);
      btn.appendChild(subEl);

      btn.addEventListener("click", function () {
        if (typeof STATE.onSelectNode === "function") {
          STATE.onSelectNode(cfg.action);
        }
      });

      grid.appendChild(btn);
    });

    wrapper.appendChild(grid);
    container.appendChild(wrapper);
    STATE.fallbackNodeEl = wrapper;
    global.addEventListener("resize", resize);
    STATE.listenersBound = true;
  }

  // --------------------------------------------------------------------------
  // Limpieza Segura de Instancia Previa
  // --------------------------------------------------------------------------
  function cleanup() {
    stopLoop();
    unbindEvents();

    if (STATE.controls && typeof STATE.controls.dispose === "function") {
      STATE.controls.dispose();
    }

    STATE.disposables.geometries.forEach((g) => {
      if (g && typeof g.dispose === "function") g.dispose();
    });
    STATE.disposables.materials.forEach((m) => {
      if (m && typeof m.dispose === "function") m.dispose();
    });
    STATE.disposables.textures.forEach((t) => {
      if (t && typeof t.dispose === "function") t.dispose();
    });

    if (STATE.renderer) {
      if (typeof STATE.renderer.dispose === "function") {
        STATE.renderer.dispose();
      }
      if (STATE.renderer.domElement && STATE.renderer.domElement.parentNode) {
        STATE.renderer.domElement.parentNode.removeChild(STATE.renderer.domElement);
      }
    }

    if (STATE.fallbackNodeEl && STATE.fallbackNodeEl.parentNode) {
      STATE.fallbackNodeEl.parentNode.removeChild(STATE.fallbackNodeEl);
    }

    if (STATE.container) {
      STATE.container.style.cursor = "";
      STATE.container.innerHTML = "";
    }

    STATE.scene = null;
    STATE.camera = null;
    STATE.renderer = null;
    STATE.controls = null;
    STATE.raycaster = null;
    STATE.starField = null;
    STATE.spiralGalaxy = null;
    STATE.ambientDust = null;
    STATE.accretionGroup = null;
    STATE.heartGroup = null;
    STATE.shaderMaterials = [];
    STATE.orbitingPhrases = [];
    STATE.orbitingNodes = [];
    STATE.couponComet = null;
    STATE.memorialStars = [];
    STATE.interactiveSprites = [];
    STATE.visibleSpritesScratch = [];
    STATE.hoveredSprite = null;
    STATE.pointerDownPos = null;
    STATE.pointerVec = null;
    STATE.isOrbitDragging = false;
    STATE.hoverRafId = null;
    STATE.pendingPointer = null;
    STATE.isFallback = false;
    STATE.fallbackNodeEl = null;
    STATE.introAnim = null;
    STATE.teAmoSprites = [];
    STATE.spinTracker = { lastAzimuth: null, samples: [] };
    STATE.teAmoMode = { active: false, elapsed: 0, duration: 7.0, cooldownUntil: 0 };
    STATE.elapsed = 0;
    STATE.disposables = { geometries: [], materials: [], textures: [] };
  }

  // --------------------------------------------------------------------------
  // Normalización de Datos de Entrada
  // --------------------------------------------------------------------------
  function normalizeDailyReason(dailyReason) {
    if (dailyReason && typeof dailyReason === "object") {
      return {
        number: dailyReason.number != null ? dailyReason.number : 1,
        text: dailyReason.text || ""
      };
    }
    const fallbackText =
      typeof REASONS_101 !== "undefined" && Array.isArray(REASONS_101) && REASONS_101[0]
        ? REASONS_101[0]
        : "Porque tu sonrisa ilumina cada uno de mis días.";
    return { number: 1, text: fallbackText };
  }

  function normalizeDailyPromise(dailyPromise) {
    if (dailyPromise && typeof dailyPromise === "object") {
      return {
        number: dailyPromise.number != null ? dailyPromise.number : 1,
        text: dailyPromise.text || ""
      };
    }
    const fallbackText =
      typeof PROMISES_101 !== "undefined" && Array.isArray(PROMISES_101) && PROMISES_101[0]
        ? PROMISES_101[0]
        : "Prometo amarte hoy, mañana y siempre.";
    return { number: 1, text: fallbackText };
  }

  // --------------------------------------------------------------------------
  // API Pública
  // --------------------------------------------------------------------------
  function init(options) {
    const opts = options || {};
    const containerId = opts.containerId || "galaxy-canvas-container";
    const container = document.getElementById(containerId);
    if (!container) {
      return;
    }

    cleanup();

    STATE.container = container;
    STATE.onSelectNode = typeof opts.onSelectNode === "function" ? opts.onSelectNode : null;

    const dailyReason = normalizeDailyReason(opts.dailyReason);
    const dailyPromise = normalizeDailyPromise(opts.dailyPromise);

    if (typeof THREE === "undefined") {
      renderCssFallback(container, dailyReason, dailyPromise, opts.weekIndex);
      return;
    }

    try {
      const width = container.clientWidth || global.innerWidth || 800;
      const height = container.clientHeight || global.innerHeight || 600;

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x030108, 0.0062);
      STATE.scene = scene;

      const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 600);
      const startPos = new THREE.Vector3(0, 23, 56);
      const endPos = new THREE.Vector3(0, 14, 34);
      camera.position.copy(startPos);
      STATE.camera = camera;
      STATE.introAnim = {
        active: true,
        elapsed: 0,
        duration: 1.85,
        startPos: startPos,
        endPos: endPos
      };

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      if (!renderer || !renderer.getContext()) {
        throw new Error("WebGL context unavailable");
      }
      renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      container.appendChild(renderer.domElement);
      STATE.renderer = renderer;

      if (typeof THREE.OrbitControls === "function") {
        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.55;
        controls.minDistance = 12;
        controls.maxDistance = 58;
        controls.maxPolarAngle = Math.PI * 0.72;
        controls.target.set(0, 1.5, 0);
        controls.addEventListener("start", function () {
          if (STATE.introAnim) {
            STATE.introAnim.active = false;
          }
        });
        controls.update();
        STATE.controls = controls;
      } else {
        camera.lookAt(0, 1.5, 0);
      }

      STATE.raycaster = new THREE.Raycaster();
      STATE.pointerVec = new THREE.Vector2();

      const particleTex = createParticleTexture();
      buildStarfield();
      buildBlackHoleAndHalo();
      buildSpiralGalaxy();
      buildAmbientDust();
      buildParticleHeart();
      buildOrbitingPhrases();
      buildInteractiveNodes(dailyReason, dailyPromise);
      buildCouponComet(particleTex, opts.weekIndex);
      buildMemorialStars(opts.memorialStars);

      scene.updateMatrixWorld(true);
      camera.updateMatrixWorld();

      bindEvents();
      startLoop();

      if (!container.clientWidth || !container.clientHeight) {
        global.requestAnimationFrame(resize);
      }
    } catch (err) {
      cleanup();
      STATE.container = container;
      STATE.onSelectNode = typeof opts.onSelectNode === "function" ? opts.onSelectNode : null;
      renderCssFallback(container, dailyReason, dailyPromise, opts.weekIndex);
    }
  }

  function setPaused(paused) {
    STATE.isPaused = Boolean(paused);

    if (STATE.isFallback) {
      if (STATE.fallbackNodeEl) {
        STATE.fallbackNodeEl.classList.toggle("is-paused", STATE.isPaused);
      }
      return;
    }

    if (STATE.isPaused) {
      stopLoop();
    } else if (STATE.renderer && STATE.scene && STATE.camera) {
      startLoop();
    }
  }

  function resize() {
    if (!STATE.container) return;
    if (STATE.isFallback || !STATE.renderer || !STATE.camera) return;

    const width = STATE.container.clientWidth || global.innerWidth || 800;
    const height = STATE.container.clientHeight || global.innerHeight || 600;

    const pixelRatio = Math.min(global.devicePixelRatio || 1, 2);
    STATE.camera.aspect = width / height;
    STATE.camera.updateProjectionMatrix();
    STATE.renderer.setPixelRatio(pixelRatio);
    STATE.renderer.setSize(width, height);

    for (let i = 0; i < STATE.shaderMaterials.length; i++) {
      const mat = STATE.shaderMaterials[i];
      if (mat && mat.uniforms && mat.uniforms.uPixelRatio) {
        mat.uniforms.uPixelRatio.value = pixelRatio;
      }
    }
  }

  global.GalaxyScene = {
    init: init,
    setPaused: setPaused,
    resize: resize
  };
})(window);
