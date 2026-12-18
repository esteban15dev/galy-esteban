// ============================================================================
// LÓGICA PRINCIPAL — PARA GALY: UNA GALAXIA DE AMOR | ESTEBAN
// Script clásico (sin ES modules) compatible con http:// y file://
// ============================================================================

(() => {
  "use strict";

  const STORAGE_SEEN_COUPON_WEEK = "eg_seen_coupon_week";
  const STORAGE_REDEEMED_COUPONS = "eg_redeemed_coupons";

  // --------------------------------------------------------------------------
  // UTILIDADES GENERALES
  // --------------------------------------------------------------------------

  function safeGetStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      // Ignorar si localStorage no está disponible (p. ej. modo privado estricto)
    }
  }

  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  function hashString(str) {
    let hash = 2166136261;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    hash ^= hash >>> 16;
    hash = Math.imul(hash, 0x85ebca6b);
    hash ^= hash >>> 13;
    hash = Math.imul(hash, 0xc2b2ae35);
    hash ^= hash >>> 16;
    return hash >>> 0;
  }

  function getLocalDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function getWeeklyInfo(date = new Date()) {
    const tzOffsetMs = date.getTimezoneOffset() * 60000;
    const localMs = date.getTime() - tzOffsetMs;
    // Alineado a lunes 00:00 hora local (1970-01-01 fue jueves)
    const weekIndex = Math.floor((localMs + 3 * 86400000) / (7 * 86400000));

    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const dayNum = d.getDay() || 7;
    d.setDate(d.getDate() + 4 - dayNum);
    const yearStart = new Date(d.getFullYear(), 0, 1);
    const isoWeekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
    const weekKey = `${d.getFullYear()}-W${String(isoWeekNo).padStart(2, "0")}`;

    return { weekIndex, weekKey };
  }

  function addActivationListener(element, handler) {
    if (!element) return;
    element.addEventListener("click", handler);
    element.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        handler(event);
      }
    });
  }

  function createEl(tag, className, textContent) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (textContent !== undefined) el.textContent = textContent;
    return el;
  }

  // --------------------------------------------------------------------------
  // 1. PARTÍCULAS AMBIENTALES 2D (#intro-particles)
  // --------------------------------------------------------------------------

  function createIntroParticles() {
    const canvas = document.getElementById("intro-particles");
    if (!canvas) {
      return { start: () => {}, pause: () => {} };
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { start: () => {}, pause: () => {} };
    }

    const COLORS = [
      "255, 174, 217", // Rosa suave
      "255, 110, 185", // Rosa brillante
      "255, 224, 140", // Dorado cálido
      "210, 185, 255", // Lavanda cósmico
      "255, 246, 252"  // Estrella blanco-rosada
    ];

    // Pre-renderizar sprites luminosos en canvas offscreen para mejor calidad y 60fps
    const spriteSize = 64;
    const halfSprite = spriteSize * 0.5;
    const glowSprites = COLORS.map((rgb) => {
      const c = document.createElement("canvas");
      c.width = spriteSize;
      c.height = spriteSize;
      const g = c.getContext("2d");
      const rad = g.createRadialGradient(halfSprite, halfSprite, 0, halfSprite, halfSprite, halfSprite);
      rad.addColorStop(0.0, "rgba(255, 255, 255, 1)");
      rad.addColorStop(0.22, `rgba(${rgb}, 0.92)`);
      rad.addColorStop(0.55, `rgba(${rgb}, 0.25)`);
      rad.addColorStop(1.0, `rgba(${rgb}, 0)`);
      g.fillStyle = rad;
      g.fillRect(0, 0, spriteSize, spriteSize);
      return c;
    });

    const sparkleSprites = COLORS.map((rgb) => {
      const c = document.createElement("canvas");
      c.width = spriteSize;
      c.height = spriteSize;
      const g = c.getContext("2d");

      const rad = g.createRadialGradient(halfSprite, halfSprite, 0, halfSprite, halfSprite, halfSprite * 0.65);
      rad.addColorStop(0.0, "rgba(255, 255, 255, 1)");
      rad.addColorStop(0.3, `rgba(${rgb}, 0.78)`);
      rad.addColorStop(1.0, `rgba(${rgb}, 0)`);
      g.fillStyle = rad;
      g.fillRect(0, 0, spriteSize, spriteSize);

      g.save();
      g.translate(halfSprite, halfSprite);
      for (let arm = 0; arm < 2; arm++) {
        g.save();
        if (arm === 1) g.rotate(Math.PI * 0.5);
        const lin = g.createLinearGradient(-halfSprite * 0.9, 0, halfSprite * 0.9, 0);
        lin.addColorStop(0.0, `rgba(${rgb}, 0)`);
        lin.addColorStop(0.42, `rgba(${rgb}, 0.85)`);
        lin.addColorStop(0.5, "rgba(255, 255, 255, 1)");
        lin.addColorStop(0.58, `rgba(${rgb}, 0.85)`);
        lin.addColorStop(1.0, `rgba(${rgb}, 0)`);
        g.fillStyle = lin;
        g.beginPath();
        g.ellipse(0, 0, halfSprite * 0.88, 1.8, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      g.restore();
      return c;
    });

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles = [];
    let rafId = null;
    let paused = false;
    let suspended = false;
    let parallaxTargetX = 0;
    let parallaxTargetY = 0;
    let parallaxX = 0;
    let parallaxY = 0;

    function createParticle(randomY = true) {
      const depth = 0.35 + Math.random() * 0.65; // Capas de profundidad
      const isSparkle = Math.random() < 0.26;
      const colorIdx = Math.floor(Math.random() * COLORS.length);
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 16 + Math.random() * 30,
        depth,
        size: (isSparkle ? 7.5 + Math.random() * 7.5 : 3.4 + Math.random() * 6.2) * depth,
        vx: (Math.random() - 0.5) * 0.14 * depth,
        vy: -(0.12 + Math.random() * 0.34) * depth,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.014,
        swayAmp: (0.12 + Math.random() * 0.25) * depth,
        baseAlpha: (0.38 + Math.random() * 0.56) * (0.55 + depth * 0.45),
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.018 + Math.random() * 0.036,
        colorIdx,
        sparkle: isSparkle
      };
    }

    function populateParticles() {
      const targetCount = Math.max(70, Math.min(135, Math.floor((width * height) / 12000)));
      particles = [];
      for (let i = 0; i < targetCount; i++) {
        particles.push(createParticle(true));
      }
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particles.length === 0) {
        populateParticles();
      } else {
        particles.forEach((p) => {
          if (p.x > width) p.x = Math.random() * width;
          if (p.y > height) p.y = Math.random() * height;
        });
      }
    }

    window.addEventListener(
      "pointermove",
      (event) => {
        if (paused || !width || !height) return;
        parallaxTargetX = (event.clientX / width - 0.5) * 26;
        parallaxTargetY = (event.clientY / height - 0.5) * 18;
      },
      { passive: true }
    );

    function tick() {
      if (paused || suspended) {
        rafId = null;
        return;
      }

      parallaxX += (parallaxTargetX - parallaxX) * 0.04;
      parallaxY += (parallaxTargetY - parallaxY) * 0.04;

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.swayPhase += p.swaySpeed;
        p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp;
        p.y += p.vy;
        p.twinklePhase += p.twinkleSpeed;

        if (p.y < -28) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }
        if (p.x < -28) p.x = width + 20;
        if (p.x > width + 28) p.x = -20;

        const pulse = 0.48 + 0.52 * Math.sin(p.twinklePhase);
        const alpha = Math.min(1, p.baseAlpha * pulse);
        const drawSize = p.size * (0.86 + 0.24 * pulse);
        const drawX = p.x + parallaxX * p.depth;
        const drawY = p.y + parallaxY * p.depth;
        const sprite = p.sparkle ? sparkleSprites[p.colorIdx] : glowSprites[p.colorIdx];

        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, drawX - drawSize, drawY - drawSize, drawSize * 2, drawSize * 2);
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener("resize", resize);
    resize();

    return {
      start() {
        paused = false;
        suspended = false;
        canvas.style.opacity = "1";
        if (!rafId) {
          rafId = window.requestAnimationFrame(tick);
        }
      },
      pause() {
        paused = true;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        ctx.clearRect(0, 0, width, height);
        canvas.style.opacity = "0";
      },
      suspend() {
        suspended = true;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      resume() {
        if (!suspended) return;
        suspended = false;
        if (!paused && !rafId) {
          rafId = window.requestAnimationFrame(tick);
        }
      }
    };
  }

  // --------------------------------------------------------------------------
  // INICIALIZACIÓN DE LA APLICACIÓN
  // --------------------------------------------------------------------------

  function initApp() {
    const appBootTime = performance.now();
    const introParticles = createIntroParticles();
    introParticles.start();

    let musicAutoStarted = false;
    let userManuallyPaused = false;
    let galaxyInitialized = false;

    const openModalStack = [];

    // ------------------------------------------------------------------------
    // 1A. PRELOADER CÓSMICO INICIAL Y MODAL DE CARGA FLOTANTE
    // ------------------------------------------------------------------------

    const appPreloaderEl = document.getElementById("app-preloader");
    const cosmicLoadingModalEl = document.getElementById("cosmic-loading-modal");
    const cosmicLoadingTextEl = document.getElementById("cosmic-loading-text");
    let preloaderDismissed = false;

    function finishHidePreloader() {
      if (preloaderDismissed || !appPreloaderEl) return;
      preloaderDismissed = true;
      appPreloaderEl.classList.add("is-hidden");
      appPreloaderEl.setAttribute("aria-hidden", "true");
      window.setTimeout(() => {
        appPreloaderEl.classList.add("hidden");
      }, 700);
    }

    function initAppPreloader() {
      if (!appPreloaderEl) return;
      const fontsReadyPromise =
        document.fonts && document.fonts.ready
          ? document.fonts.ready.catch(() => {})
          : Promise.resolve();

      Promise.race([
        fontsReadyPromise,
        new Promise((resolve) => window.setTimeout(resolve, 950))
      ]).then(() => {
        const elapsed = performance.now() - appBootTime;
        const minDisplayDelay = Math.max(0, 360 - elapsed);
        window.setTimeout(finishHidePreloader, minDisplayDelay);
      });

      // Seguro anti-bloqueo (offline o conexión lenta)
      window.setTimeout(finishHidePreloader, 1800);
    }

    function showCosmicLoader(message = "Encendiendo las estrellas...") {
      if (!cosmicLoadingModalEl) return;
      if (cosmicLoadingTextEl) cosmicLoadingTextEl.textContent = message;
      cosmicLoadingModalEl.setAttribute("aria-hidden", "false");
      cosmicLoadingModalEl.classList.add("is-visible");
    }

    function hideCosmicLoader() {
      if (!cosmicLoadingModalEl) return;
      cosmicLoadingModalEl.classList.remove("is-visible");
      cosmicLoadingModalEl.setAttribute("aria-hidden", "true");
    }

    initAppPreloader();

    // ------------------------------------------------------------------------
    // 1B. PWA — SERVICE WORKER Y BOTÓN SUTIL DE INSTALACIÓN
    // ------------------------------------------------------------------------

    if (
      "serviceWorker" in navigator &&
      (window.location.protocol === "http:" || window.location.protocol === "https:")
    ) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {
          // Ignorar fallos de registro en entornos sin soporte SW
        });
      });
    }

    const pwaInstallBtn = document.getElementById("pwa-install-btn");
    const pwaInstallHint = document.getElementById("pwa-install-hint");
    let deferredInstallPrompt = null;

    function isStandaloneApp() {
      return (
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true
      );
    }

    if (pwaInstallBtn && isStandaloneApp()) {
      pwaInstallBtn.classList.add("hidden");
    }

    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      deferredInstallPrompt = event;
      if (pwaInstallBtn && !isStandaloneApp()) {
        pwaInstallBtn.classList.remove("hidden");
      }
    });

    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      if (pwaInstallBtn) pwaInstallBtn.classList.add("hidden");
      if (pwaInstallHint) pwaInstallHint.classList.add("hidden");
    });

    if (pwaInstallBtn) {
      pwaInstallBtn.addEventListener("click", async () => {
        if (deferredInstallPrompt) {
          deferredInstallPrompt.prompt();
          try {
            const choice = await deferredInstallPrompt.userChoice;
            if (choice && choice.outcome === "accepted") {
              pwaInstallBtn.classList.add("hidden");
              if (pwaInstallHint) pwaInstallHint.classList.add("hidden");
            }
          } catch (_) {
            // Ignorar si el navegador cancela la promesa
          }
          deferredInstallPrompt = null;
          return;
        }

        if (pwaInstallHint) {
          const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
          pwaInstallHint.textContent = isIOS
            ? "En iPhone/iPad: toca Compartir y luego «Agregar a pantalla de inicio» ✨"
            : "Usa el menú de tu navegador y elige «Instalar aplicación» o «Agregar a inicio» ✨";
          pwaInstallHint.classList.remove("hidden");
        }
      });
    }

    // ------------------------------------------------------------------------
    // 2. CONTROL DE AUDIO
    // ------------------------------------------------------------------------

    const musicToggleBtn = document.getElementById("music-toggle-btn");
    if (musicToggleBtn) {
      musicToggleBtn.addEventListener("click", () => {
        if (typeof AudioManager === "undefined") return;
        AudioManager.toggle();
        userManuallyPaused = !AudioManager.isPlaying();
      });
    }

    function ensureMusicStarted(forceIfOff = false) {
      if (typeof AudioManager === "undefined") return;
      if (AudioManager.isPlaying()) {
        musicAutoStarted = true;
        return;
      }
      if (!musicAutoStarted || (forceIfOff && !userManuallyPaused)) {
        musicAutoStarted = true;
        if (!userManuallyPaused) {
          AudioManager.play();
        }
      }
    }

    // ------------------------------------------------------------------------
    // TRANSICIÓN DE ETAPAS
    // ------------------------------------------------------------------------

    const stages = Array.from(document.querySelectorAll(".stage"));

    function goToStage(stageId) {
      const targetStage = document.getElementById(stageId);
      if (!targetStage) return;

      stages.forEach((stage) => {
        if (stage === targetStage) {
          stage.classList.remove("leaving");
          stage.classList.add("active");
        } else if (stage.classList.contains("active")) {
          stage.classList.remove("active");
          stage.classList.add("leaving");
          window.setTimeout(() => {
            stage.classList.remove("leaving");
          }, 920);
        } else {
          stage.classList.remove("active", "leaving");
        }
      });

      if (stageId === "stage-galaxy") {
        introParticles.pause();
      }
    }

    // ------------------------------------------------------------------------
    // TRANSICIÓN DE PARTÍCULAS WARP AL ENTRAR A LA GALAXIA
    // ------------------------------------------------------------------------

    function playGalaxyWarpTransition({ onMidpoint, onComplete }) {
      const canvas = document.getElementById("galaxy-warp-canvas");
      if (!canvas) {
        if (typeof onMidpoint === "function") onMidpoint();
        if (typeof onComplete === "function") onComplete();
        return;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        if (typeof onMidpoint === "function") onMidpoint();
        if (typeof onComplete === "function") onComplete();
        return;
      }

      const width = window.innerWidth;
      const height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const maxDim = Math.max(width, height);
      const count = width < 700 ? 175 : 270;
      const COLORS = [
        "255, 110, 185", // Rosa neón
        "255, 224, 140", // Dorado cálido
        "208, 165, 255", // Violeta suave
        "186, 230, 253", // Azul estelar
        "255, 248, 252"  // Blanco estrella
      ];

      const stars = [];
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 0.04 + Math.pow(Math.random(), 0.72) * 0.96;
        stars.push({
          angle,
          radius: dist,
          z: 0.15 + Math.random() * 1.15,
          spin: (Math.random() - 0.5) * 0.012,
          size: 0.9 + Math.random() * 2.1,
          color: COLORS[Math.floor(Math.random() * COLORS.length)]
        });
      }

      const totalDuration = 2150;
      const midpointMs = 1040;
      const startTime = performance.now();
      let midpointFired = false;

      canvas.classList.add("active");

      function frame(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / totalDuration);

        if (!midpointFired && elapsed >= midpointMs) {
          midpointFired = true;
          if (typeof onMidpoint === "function") onMidpoint();
        }

        // Velocidad warp: acelera hasta el pico (48%) y desacelera suavemente al revelar la galaxia
        let speed;
        let masterAlpha;
        let flashAlpha = 0;

        if (progress < 0.48) {
          const p = progress / 0.48;
          const easeIn = p * p;
          speed = 0.012 + easeIn * 0.092;
          masterAlpha = Math.min(1, p * 2.2);
          flashAlpha = Math.pow(Math.max(0, (p - 0.55) / 0.45), 2) * 0.55;
        } else {
          const p = (progress - 0.48) / 0.52;
          const easeOut = 1 - Math.pow(1 - p, 2.4);
          speed = 0.104 * (1 - easeOut * 0.88);
          masterAlpha = Math.max(0, 1 - Math.pow(p, 1.55));
          flashAlpha = Math.max(0, 1 - p * 2.6) * 0.55;
        }

        // Fondo semi-oscuro con estela suave durante la aceleración
        ctx.clearRect(0, 0, width, height);
        if (progress < 0.62) {
          const veilAlpha = progress < 0.48
            ? (progress / 0.48) * 0.72
            : (1 - (progress - 0.48) / 0.14) * 0.72;
          ctx.fillStyle = `rgba(4, 1, 14, ${Math.max(0, veilAlpha)})`;
          ctx.fillRect(0, 0, width, height);
        }

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          const prevZ = s.z;
          s.z -= speed;
          s.angle += s.spin * (1 + speed * 14);

          if (s.z <= 0.04) {
            s.z = 1.05 + Math.random() * 0.35;
            s.angle = Math.random() * Math.PI * 2;
            s.radius = 0.05 + Math.random() * 0.9;
            continue;
          }

          const spread = maxDim * 0.62 * s.radius;
          const x1 = cx + (Math.cos(s.angle) * spread) / s.z;
          const y1 = cy + (Math.sin(s.angle) * spread) / s.z;
          const x0 = cx + (Math.cos(s.angle) * spread) / Math.min(1.5, prevZ + speed * 2.4);
          const y0 = cy + (Math.sin(s.angle) * spread) / Math.min(1.5, prevZ + speed * 2.4);

          if (x1 < -80 || x1 > width + 80 || y1 < -80 || y1 > height + 80) {
            continue;
          }

          const depthAlpha = Math.min(1, (1.25 - s.z) * 1.15) * masterAlpha;
          if (depthAlpha <= 0.01) continue;

          const lineW = Math.max(0.9, (s.size / s.z) * 0.85);
          ctx.strokeStyle = `rgba(${s.color}, ${depthAlpha * 0.85})`;
          ctx.lineWidth = lineW;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();

          ctx.fillStyle = `rgba(255, 255, 255, ${depthAlpha})`;
          ctx.beginPath();
          ctx.arc(x1, y1, lineW * 0.72, 0, Math.PI * 2);
          ctx.fill();
        }

        // Destello suave de nebulosa cósmica en el cruce al universo 3D
        if (flashAlpha > 0.005) {
          const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxDim * 0.65);
          glow.addColorStop(0.0, `rgba(255, 245, 252, ${flashAlpha})`);
          glow.addColorStop(0.32, `rgba(255, 110, 185, ${flashAlpha * 0.65})`);
          glow.addColorStop(0.68, `rgba(147, 51, 234, ${flashAlpha * 0.35})`);
          glow.addColorStop(1.0, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, width, height);
        }

        ctx.restore();

        if (progress < 1) {
          window.requestAnimationFrame(frame);
        } else {
          canvas.classList.remove("active");
          ctx.clearRect(0, 0, width, height);
          if (typeof onComplete === "function") onComplete();
        }
      }

      window.requestAnimationFrame(frame);
    }

    // ------------------------------------------------------------------------
    // 6. RAZÓN Y PROMESA ALEATORIA POR DÍA (DETERMINISTA POR FECHA)
    // ------------------------------------------------------------------------

    const dateKey = getLocalDateKey();
    const reasonsList = Array.isArray(REASONS_101) ? REASONS_101 : [];
    const promisesList = Array.isArray(PROMISES_101) ? PROMISES_101 : [];

    const reasonIndex = reasonsList.length
      ? hashString(`galy-reason-${dateKey}`) % reasonsList.length
      : 0;
    const promiseIndex = promisesList.length
      ? hashString(`galy-promise-${dateKey}`) % promisesList.length
      : 0;

    const dailyReason = {
      index: reasonIndex,
      number: reasonIndex + 1,
      text: reasonsList[reasonIndex] || ""
    };

    const dailyPromise = {
      index: promiseIndex,
      number: promiseIndex + 1,
      text: promisesList[promiseIndex] || ""
    };

    const dailyReasonPreview = document.getElementById("daily-reason-preview");
    const dailyPromisePreview = document.getElementById("daily-promise-preview");
    if (dailyReasonPreview) {
      dailyReasonPreview.textContent = `#${dailyReason.number}: ${dailyReason.text}`;
    }
    if (dailyPromisePreview) {
      dailyPromisePreview.textContent = `#${dailyPromise.number}: ${dailyPromise.text}`;
    }

    function showHighlightModal(badgeText, titleText, bodyText) {
      const badgeEl = document.getElementById("highlight-badge");
      const titleEl = document.getElementById("highlight-title");
      const textEl = document.getElementById("highlight-text");

      if (badgeEl) badgeEl.textContent = badgeText;
      if (titleEl) titleEl.textContent = titleText;
      if (textEl) textEl.textContent = bodyText;

      openModal("modal-highlight");
    }

    const dailyReasonChip = document.getElementById("daily-reason-chip");
    const dailyPromiseChip = document.getElementById("daily-promise-chip");

    if (dailyReasonChip) {
      dailyReasonChip.addEventListener("click", () => {
        showHighlightModal(
          "✨ Razón del Día • Hoy en nuestra galaxia",
          `Razón #${dailyReason.number}`,
          dailyReason.text
        );
      });
    }

    if (dailyPromiseChip) {
      dailyPromiseChip.addEventListener("click", () => {
        showHighlightModal(
          "💍 Promesa del Día • Hoy en nuestra galaxia",
          `Promesa #${dailyPromise.number}`,
          dailyPromise.text
        );
      });
    }

    function showMemorialModal(star) {
      if (!star) return;
      const cardEl = document.getElementById("memorial-card");
      const relationEl = document.getElementById("memorial-relation");
      const nameEl = document.getElementById("memorial-name");
      const datesEl = document.getElementById("memorial-dates");
      const mediaEl = document.getElementById("memorial-media");
      const messageEl = document.getElementById("memorial-message");

      if (cardEl && star.color) {
        cardEl.style.setProperty("--star-accent", star.color.accent || "#fbcfe8");
        cardEl.style.setProperty("--star-glow", star.color.glow || "#f9a8d4");
        cardEl.style.setProperty("--star-border", star.color.border || "rgba(249, 168, 212, 0.55)");
      }

      if (relationEl) {
        relationEl.textContent = star.relation || "Estrella en el cielo";
      }
      if (nameEl) {
        nameEl.textContent = star.name || "";
      }

      if (datesEl) {
        const birth = (star.birthDate || "").trim();
        const death = (star.deathDate || "").trim();
        if (birth && death) {
          datesEl.textContent = `✨ ${birth}  —  🕊️ ${death}`;
          datesEl.classList.remove("hidden");
        } else if (death) {
          datesEl.textContent = `🕊️ En memoria • ${death}`;
          datesEl.classList.remove("hidden");
        } else if (birth) {
          datesEl.textContent = `✨ ${birth}`;
          datesEl.classList.remove("hidden");
        } else {
          datesEl.classList.add("hidden");
        }
      }

      if (mediaEl) {
        mediaEl.innerHTML = "";
        const photoSrc = (star.photo || "").trim();
        if (photoSrc) {
          const btn = createEl("button", "memorial-photo-btn");
          btn.type = "button";
          const img = document.createElement("img");
          setupProgressiveImage(btn, img, photoSrc, star.name || "Recuerdo especial", true);
          btn.appendChild(img);

          btn.addEventListener("click", () => {
            openLightbox({
              src: photoSrc,
              alt: star.name || "",
              caption: star.name ? `${star.name} 🕊️` : "",
              galleryIndex: -1
            });
          });

          mediaEl.appendChild(btn);
          mediaEl.classList.remove("hidden");
        } else if (star.showPhotoMold) {
          const mold = createEl("div", "memorial-photo-mold");
          mold.appendChild(createEl("span", "memorial-photo-mold-icon", "🕊️"));
          mold.appendChild(
            createEl(
              "span",
              "memorial-photo-mold-text",
              `Espacio reservado para la foto de ${star.name || "este recuerdo"}`
            )
          );
          mediaEl.appendChild(mold);
          mediaEl.classList.remove("hidden");
        } else {
          mediaEl.classList.add("hidden");
        }
      }

      if (messageEl) {
        messageEl.textContent = star.message || "";
      }

      openModal("modal-memorial");
    }

    function handleGalaxyNodeSelect(payload) {
      if (!payload || typeof payload !== "object") return;

      if (payload.type === "daily-reason") {
        showHighlightModal(
          "✨ Razón del Día • Hoy en nuestra galaxia",
          `Razón #${dailyReason.number}`,
          dailyReason.text
        );
      } else if (payload.type === "daily-promise") {
        showHighlightModal(
          "💍 Promesa del Día • Hoy en nuestra galaxia",
          `Promesa #${dailyPromise.number}`,
          dailyPromise.text
        );
      } else if (payload.type === "phrase") {
        showHighlightModal(
          "🌌 Estrella de Amor",
          payload.title || "Estrella de Amor",
          payload.text || ""
        );
      } else if (payload.type === "memorial-star") {
        showMemorialModal(payload.star);
      } else if (payload.type === "coupon-comet") {
        renderCouponsUI(true);
        showWeeklyAlertToast("🎟️ ¡Has obtenido un cupón!");
        openModal("modal-coupons");
      } else if (payload.type === "modal" && payload.modalId) {
        openModal(payload.modalId);
      }
    }

    // ------------------------------------------------------------------------
    // 7. ALERTA SEMANAL DE CUPÓN + HISTORIAL DE CUPONES
    // ------------------------------------------------------------------------

    const couponsListData = Array.isArray(COUPONS_WEEKLY) ? COUPONS_WEEKLY : [];
    const { weekIndex, weekKey } = getWeeklyInfo();
    const currentCoupon = couponsListData.length
      ? couponsListData[((weekIndex % couponsListData.length) + couponsListData.length) % couponsListData.length]
      : null;

    let activeSpotlightCoupon = currentCoupon;

    const spotlightEl = document.getElementById("weekly-coupon-spotlight");
    const redeemBtn = document.getElementById("redeem-weekly-coupon-btn");
    const couponsListEl = document.getElementById("coupons-list");

    function getRedeemedMap() {
      const raw = safeGetStorage(STORAGE_REDEEMED_COUPONS);
      if (!raw) return {};
      try {
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" ? parsed : {};
      } catch (_) {
        return {};
      }
    }

    function saveRedeemedMap(map) {
      try {
        safeSetStorage(STORAGE_REDEEMED_COUPONS, JSON.stringify(map));
      } catch (_) {
        // Ignorar errores de serialización
      }
    }

    function getCouponStorageKey(coupon) {
      return `${coupon.id}_${weekKey}`;
    }

    function isCouponRedeemed(coupon, redeemedMap = getRedeemedMap()) {
      if (!coupon) return false;
      return Boolean(redeemedMap[getCouponStorageKey(coupon)]);
    }

    function renderCouponSpotlight() {
      if (!spotlightEl || !activeSpotlightCoupon) return;

      const redeemedMap = getRedeemedMap();
      const redeemed = isCouponRedeemed(activeSpotlightCoupon, redeemedMap);
      const isCurrent = currentCoupon && activeSpotlightCoupon.id === currentCoupon.id;

      spotlightEl.innerHTML = "";

      const inner = createEl("div", "coupon-inner");
      const tagText = isCurrent
        ? `${activeSpotlightCoupon.tag} • Cupón de esta semana`
        : activeSpotlightCoupon.tag;

      const tagEl = createEl("span", "coupon-tag", tagText);
      const emojiEl = createEl("div", "coupon-emoji", activeSpotlightCoupon.emoji || "🎟️");
      const titleEl = createEl("h3", "coupon-title", activeSpotlightCoupon.title);
      const descEl = createEl("p", "coupon-desc", activeSpotlightCoupon.description);
      const statusBadge = createEl(
        "span",
        `coupon-status-badge ${redeemed ? "redeemed" : "available"}`,
        redeemed ? "✅ Canjeado" : "✨ Disponible"
      );

      inner.appendChild(tagEl);
      inner.appendChild(emojiEl);
      inner.appendChild(titleEl);
      inner.appendChild(descEl);
      inner.appendChild(statusBadge);
      spotlightEl.appendChild(inner);

      if (redeemBtn) {
        redeemBtn.classList.toggle("is-redeemed", redeemed);
        redeemBtn.textContent = redeemed
          ? "✅ Cupón Canjeado — Muéstrale esto a Esteban ❤️"
          : "💝 CANJEAR ESTE CUPÓN";
      }
    }

    function renderCouponsList() {
      if (!couponsListEl) return;
      const redeemedMap = getRedeemedMap();
      couponsListEl.innerHTML = "";

      couponsListData.forEach((coupon) => {
        const isCurrent = currentCoupon && coupon.id === currentCoupon.id;
        const isRedeemed = isCouponRedeemed(coupon, redeemedMap);
        const isSelected = activeSpotlightCoupon && coupon.id === activeSpotlightCoupon.id;

        const card = createEl("div", "coupon-mini-card");
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");
        if (isCurrent) card.classList.add("is-current");
        if (isRedeemed) card.classList.add("is-redeemed");
        if (isSelected) card.classList.add("is-selected");

        const emoji = createEl("span", "mini-coupon-emoji", coupon.emoji || "🎟️");
        const title = createEl("span", "mini-coupon-title", coupon.tag || coupon.title);

        card.appendChild(emoji);
        card.appendChild(title);

        if (isRedeemed) {
          card.appendChild(createEl("span", "mini-coupon-status", "✅ Canjeado"));
        } else if (isCurrent) {
          card.appendChild(createEl("span", "mini-coupon-status", "⭐ Esta semana"));
        }

        addActivationListener(card, () => {
          activeSpotlightCoupon = coupon;
          renderCouponSpotlight();
          renderCouponsList();
        });

        couponsListEl.appendChild(card);
      });
    }

    function renderCouponsUI(resetToCurrent = false) {
      if (resetToCurrent && currentCoupon) {
        activeSpotlightCoupon = currentCoupon;
      }
      renderCouponSpotlight();
      renderCouponsList();
    }

    if (redeemBtn) {
      redeemBtn.addEventListener("click", () => {
        if (!activeSpotlightCoupon) return;
        const redeemedMap = getRedeemedMap();
        const key = getCouponStorageKey(activeSpotlightCoupon);
        if (redeemedMap[key]) return;

        redeemedMap[key] = Date.now();
        saveRedeemedMap(redeemedMap);
        renderCouponsUI(false);
      });
    }

    renderCouponsUI(true);

    function showWeeklyAlertToast(message = "🎟️ ¡Nuevo Cupón Semanal Desbloqueado!") {
      const existingToast = document.querySelector(".weekly-alert-toast");
      if (existingToast) existingToast.remove();

      const toast = createEl(
        "div",
        "weekly-alert-toast",
        message
      );
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);

      window.requestAnimationFrame(() => {
        toast.classList.add("show");
      });

      window.setTimeout(() => {
        toast.classList.remove("show");
        window.setTimeout(() => {
          if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 450);
      }, 4500);
    }

    function triggerWeeklyCouponCheck() {
      if (!currentCoupon) return;
      const seenWeek = safeGetStorage(STORAGE_SEEN_COUPON_WEEK);
      if (seenWeek === String(weekKey)) return;

      window.setTimeout(() => {
        renderCouponsUI(true);
        showWeeklyAlertToast();
        openModal("modal-coupons");
        safeSetStorage(STORAGE_SEEN_COUPON_WEEK, String(weekKey));
      }, 1200);
    }

    // ------------------------------------------------------------------------
    // 8. IMÁGENES PROGRESIVAS, LIGHTBOX, GALERÍA + VIDEO, 101 RAZONES Y PROMESAS
    // ------------------------------------------------------------------------

    function setupProgressiveImage(wrapperEl, imgEl, src, alt, eager = false) {
      if (!imgEl) return;
      imgEl.decoding = "async";
      imgEl.loading = eager ? "eager" : "lazy";
      imgEl.alt = alt || "";

      if (!src) {
        if (wrapperEl) wrapperEl.classList.add("is-loaded");
        return;
      }

      if (wrapperEl) {
        wrapperEl.classList.remove("is-loaded", "is-error");
        wrapperEl.classList.add("is-loading");
      }

      function markLoaded() {
        if (!wrapperEl) return;
        wrapperEl.classList.remove("is-loading");
        wrapperEl.classList.add("is-loaded");
      }

      function markError() {
        if (!wrapperEl) return;
        wrapperEl.classList.remove("is-loading");
        wrapperEl.classList.add("is-loaded", "is-error");
      }

      imgEl.addEventListener("load", markLoaded, { once: true });
      imgEl.addEventListener("error", markError, { once: true });
      imgEl.src = src;

      if (imgEl.complete && imgEl.naturalWidth > 0) {
        window.requestAnimationFrame(markLoaded);
      }
    }

    const lightboxStageEl = document.getElementById("lightbox-stage");
    const lightboxImgEl = document.getElementById("lightbox-img");
    const lightboxCaptionEl = document.getElementById("lightbox-caption");
    const lightboxCounterEl = document.getElementById("lightbox-counter");
    const lightboxPrevBtn = document.getElementById("lightbox-prev");
    const lightboxNextBtn = document.getElementById("lightbox-next");
    const lightboxState = { galleryIndex: -1, loadToken: 0 };

    function preloadLightboxNeighbor(index) {
      if (typeof GALLERY_ITEMS === "undefined" || !Array.isArray(GALLERY_ITEMS)) return;
      const item = GALLERY_ITEMS[index];
      if (!item || !item.src) return;
      const pre = new Image();
      pre.decoding = "async";
      pre.src = item.src;
    }

    function loadLightboxMedia({ src, alt, caption, galleryIndex = -1 }) {
      const token = ++lightboxState.loadToken;
      const hasGallery =
        typeof GALLERY_ITEMS !== "undefined" &&
        Array.isArray(GALLERY_ITEMS) &&
        GALLERY_ITEMS.length > 1;
      const hasGalleryNav =
        hasGallery &&
        Number.isInteger(galleryIndex) &&
        galleryIndex >= 0 &&
        galleryIndex < GALLERY_ITEMS.length;

      lightboxState.galleryIndex = hasGalleryNav ? galleryIndex : -1;

      if (lightboxCounterEl) {
        lightboxCounterEl.classList.toggle("hidden", !hasGalleryNav);
        if (hasGalleryNav) {
          lightboxCounterEl.textContent = `${galleryIndex + 1} / ${GALLERY_ITEMS.length}`;
        }
      }
      if (lightboxPrevBtn) lightboxPrevBtn.classList.toggle("hidden", !hasGalleryNav);
      if (lightboxNextBtn) lightboxNextBtn.classList.toggle("hidden", !hasGalleryNav);
      if (lightboxCaptionEl) lightboxCaptionEl.textContent = caption || "";

      if (lightboxStageEl) {
        lightboxStageEl.classList.remove("is-loaded");
        lightboxStageEl.classList.add("is-loading");
      }

      if (!src || !lightboxImgEl) {
        if (lightboxStageEl) lightboxStageEl.classList.remove("is-loading");
        return;
      }

      const targetAlt = alt || caption || "";
      const probe = new Image();
      probe.decoding = "async";

      probe.onload = () => {
        if (token !== lightboxState.loadToken) return;
        lightboxImgEl.src = src;
        lightboxImgEl.alt = targetAlt;

        const reveal = () => {
          if (token !== lightboxState.loadToken) return;
          if (lightboxStageEl) {
            lightboxStageEl.classList.remove("is-loading");
            lightboxStageEl.classList.add("is-loaded");
          }
          if (hasGalleryNav) {
            const len = GALLERY_ITEMS.length;
            preloadLightboxNeighbor((galleryIndex + 1) % len);
            preloadLightboxNeighbor((galleryIndex - 1 + len) % len);
          }
        };

        if (typeof lightboxImgEl.decode === "function") {
          lightboxImgEl.decode().then(reveal, reveal);
        } else {
          reveal();
        }
      };

      probe.onerror = () => {
        if (token !== lightboxState.loadToken) return;
        lightboxImgEl.src = src;
        lightboxImgEl.alt = targetAlt;
        if (lightboxStageEl) lightboxStageEl.classList.remove("is-loading");
      };

      probe.src = src;
    }

    function openLightbox(options) {
      loadLightboxMedia(options || {});
      openModal("modal-lightbox");
    }

    function stepLightbox(delta) {
      if (
        lightboxState.galleryIndex < 0 ||
        typeof GALLERY_ITEMS === "undefined" ||
        !Array.isArray(GALLERY_ITEMS) ||
        GALLERY_ITEMS.length < 2
      ) {
        return;
      }
      const len = GALLERY_ITEMS.length;
      const nextIdx = ((lightboxState.galleryIndex + delta) % len + len) % len;
      const item = GALLERY_ITEMS[nextIdx];
      if (!item) return;
      loadLightboxMedia({
        src: item.src || "",
        alt: item.caption || "",
        caption: item.date ? `${item.caption || ""} • ${item.date}` : item.caption || "",
        galleryIndex: nextIdx
      });
    }

    if (lightboxPrevBtn) {
      lightboxPrevBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        stepLightbox(-1);
      });
    }

    if (lightboxNextBtn) {
      lightboxNextBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        stepLightbox(1);
      });
    }

    if (lightboxStageEl) {
      let touchStartPos = null;
      lightboxStageEl.addEventListener(
        "touchstart",
        (event) => {
          if (event.touches.length !== 1) return;
          touchStartPos = {
            x: event.touches[0].clientX,
            y: event.touches[0].clientY
          };
        },
        { passive: true }
      );
      lightboxStageEl.addEventListener(
        "touchend",
        (event) => {
          if (!touchStartPos || event.changedTouches.length !== 1) {
            touchStartPos = null;
            return;
          }
          const dx = event.changedTouches[0].clientX - touchStartPos.x;
          const dy = event.changedTouches[0].clientY - touchStartPos.y;
          touchStartPos = null;
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            stepLightbox(dx < 0 ? 1 : -1);
          }
        },
        { passive: true }
      );
    }

    let galleryBuilt = false;

    function ensureGalleryBuilt() {
      if (galleryBuilt) return;
      galleryBuilt = true;

      const galleryGrid = document.getElementById("gallery-grid");
      if (!galleryGrid || typeof GALLERY_ITEMS === "undefined" || !Array.isArray(GALLERY_ITEMS)) return;

      const fragment = document.createDocumentFragment();

      GALLERY_ITEMS.forEach((item, idx) => {
        const card = createEl("figure", item.featured ? "polaroid-card is-featured" : "polaroid-card");
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");

        if (item.featured) {
          card.appendChild(
            createEl("span", "polaroid-special-badge", item.badge || "✨ Especial")
          );
        }

        const mediaWrap = createEl("div", "polaroid-media");
        const img = document.createElement("img");
        setupProgressiveImage(
          mediaWrap,
          img,
          item.src || "",
          item.caption || "Recuerdo de Galy y Esteban",
          idx < 6
        );
        mediaWrap.appendChild(img);

        const caption = createEl("figcaption", "polaroid-caption", item.caption || "");
        const date = createEl("span", "polaroid-date", item.date || "");

        card.appendChild(mediaWrap);
        card.appendChild(caption);
        card.appendChild(date);

        addActivationListener(card, () => {
          openLightbox({
            src: item.src || "",
            alt: item.caption || "",
            caption: item.date ? `${item.caption || ""} • ${item.date}` : item.caption || "",
            galleryIndex: idx
          });
        });

        fragment.appendChild(card);
      });

      galleryGrid.innerHTML = "";
      galleryGrid.appendChild(fragment);
    }

    function initSpecialVideo() {
      const section = document.getElementById("special-video-section");
      const titleEl = document.getElementById("special-video-title");
      const subtitleEl = document.getElementById("special-video-subtitle");
      const container = document.getElementById("special-video-container");

      if (!section || !container || typeof SPECIAL_VIDEO === "undefined") return;

      if (SPECIAL_VIDEO.enabled === false) {
        section.classList.add("hidden");
        return;
      }

      section.classList.remove("hidden");
      if (titleEl) titleEl.textContent = SPECIAL_VIDEO.title || "Un Momento Para Ti";
      if (subtitleEl) subtitleEl.textContent = SPECIAL_VIDEO.subtitle || "";

      container.innerHTML = "";
      const videoSrc = (SPECIAL_VIDEO.src || "").trim();

      if (videoSrc) {
        const video = createEl("video", "special-video-player");
        video.src = videoSrc;
        video.controls = true;
        video.playsInline = true;
        video.setAttribute("playsinline", "");

        video.addEventListener("play", () => {
          if (typeof AudioManager !== "undefined" && AudioManager.isPlaying()) {
            AudioManager.pause();
          }
        });

        container.appendChild(video);
      } else {
        const placeholder = createEl(
          "div",
          "video-placeholder-card",
          SPECIAL_VIDEO.placeholderText || "Video especial pendiente de agregar 🎥"
        );
        container.appendChild(placeholder);
      }
    }

    function create101CollectionController({
      items,
      gridId,
      searchInputId,
      searchMetaId,
      labelPrefix,
      todayIndex,
      specialMediaMap
    }) {
      const gridEl = document.getElementById(gridId);
      const searchInput = document.getElementById(searchInputId);
      const searchMetaEl = searchMetaId ? document.getElementById(searchMetaId) : null;
      let built = false;
      let listenersBound = false;
      let debounceTimer = null;

      if (!gridEl || !Array.isArray(items)) {
        return { ensureBuilt: () => {} };
      }

      const preparedItems = items.map((text, idx) => {
        const num = idx + 1;
        return {
          num,
          numStr: String(num),
          hashNum: `#${num}`,
          text,
          normText: normalizeText(text),
          normLabel: normalizeText(`${labelPrefix} #${num}`),
          isToday: idx === todayIndex,
          specialMedia: specialMediaMap && specialMediaMap[num]
        };
      });

      function render(query = "") {
        const normalizedQuery = normalizeText(query);
        const strippedHashQuery = normalizedQuery.replace(/^#/, "");
        const isNumericOnly = /^\d+$/.test(strippedHashQuery);

        const fragment = document.createDocumentFragment();
        let matchCount = 0;

        for (let i = 0; i < preparedItems.length; i++) {
          const entry = preparedItems[i];
          let matches = !normalizedQuery;

          if (!matches) {
            if (entry.normText.includes(normalizedQuery) || entry.normLabel.includes(normalizedQuery)) {
              matches = true;
            } else if (normalizedQuery.startsWith("#")) {
              matches = entry.hashNum.startsWith(normalizedQuery);
            } else if (isNumericOnly) {
              matches = entry.numStr.includes(strippedHashQuery);
            }
          }

          if (!matches) continue;
          matchCount++;

          const cardClasses = ["item-101-card"];
          if (entry.isToday) cardClasses.push("is-today");
          if (entry.specialMedia) cardClasses.push("is-special-tribute");

          const card = createEl("article", cardClasses.join(" "));
          const header = createEl("div", "item-101-header");
          header.appendChild(createEl("span", "item-101-num", `${labelPrefix} #${entry.num}`));

          if (entry.specialMedia && entry.specialMedia.badge) {
            header.appendChild(createEl("span", "tribute-pill", entry.specialMedia.badge));
          } else if (entry.isToday) {
            header.appendChild(createEl("span", "today-pill", "Hoy en la galaxia ✨"));
          }

          const textEl = createEl("p", "item-101-text", entry.text);
          card.appendChild(header);
          card.appendChild(textEl);

          if (entry.specialMedia && entry.specialMedia.src) {
            const mediaBtn = createEl("button", "item-101-photo-btn");
            mediaBtn.type = "button";
            const img = document.createElement("img");
            setupProgressiveImage(
              mediaBtn,
              img,
              entry.specialMedia.src,
              entry.specialMedia.caption || `${labelPrefix} #${entry.num}`,
              true
            );
            mediaBtn.appendChild(img);

            mediaBtn.addEventListener("click", () => {
              openLightbox({
                src: entry.specialMedia.src,
                alt: entry.specialMedia.caption || "",
                caption: entry.specialMedia.caption || "",
                galleryIndex: -1
              });
            });

            card.appendChild(mediaBtn);
          }

          fragment.appendChild(card);
        }

        if (matchCount === 0) {
          fragment.appendChild(
            createEl(
              "p",
              "empty-search-msg",
              "No se encontraron coincidencias para tu búsqueda 💫"
            )
          );
        }

        gridEl.innerHTML = "";
        gridEl.appendChild(fragment);

        if (searchMetaEl) {
          if (normalizedQuery) {
            searchMetaEl.textContent = `Mostrando ${matchCount} de ${preparedItems.length}`;
            searchMetaEl.classList.remove("hidden");
          } else {
            searchMetaEl.textContent = "";
            searchMetaEl.classList.add("hidden");
          }
        }
      }

      function bindSearch() {
        if (!searchInput || listenersBound) return;
        listenersBound = true;

        searchInput.addEventListener("input", (event) => {
          const val = event.target.value;
          window.clearTimeout(debounceTimer);
          debounceTimer = window.setTimeout(() => {
            built = true;
            render(val);
          }, 85);
        });

        searchInput.addEventListener("search", (event) => {
          window.clearTimeout(debounceTimer);
          built = true;
          render(event.target.value);
        });
      }

      function ensureBuilt() {
        bindSearch();
        if (built) return;
        built = true;
        render(searchInput ? searchInput.value : "");
      }

      return { ensureBuilt };
    }

    initSpecialVideo();

    const reasonsController = create101CollectionController({
      items: reasonsList,
      gridId: "reasons-grid",
      searchInputId: "search-reasons",
      searchMetaId: "search-reasons-meta",
      labelPrefix: "RAZÓN",
      todayIndex: dailyReason.index,
      specialMediaMap: typeof REASON_SPECIAL_MEDIA !== "undefined" ? REASON_SPECIAL_MEDIA : null
    });

    const promisesController = create101CollectionController({
      items: promisesList,
      gridId: "promises-grid",
      searchInputId: "search-promises",
      searchMetaId: "search-promises-meta",
      labelPrefix: "PROMESA",
      todayIndex: dailyPromise.index
    });

    // Construir los modales pesados en tiempo libre para mantener 60fps en la entrada
    function scheduleIdleWarmup(tasks) {
      let idx = 0;
      function runNext() {
        if (idx >= tasks.length) return;
        const task = tasks[idx++];
        task();
        if (idx < tasks.length) {
          if (typeof window.requestIdleCallback === "function") {
            window.requestIdleCallback(runNext, { timeout: 1400 });
          } else {
            window.setTimeout(runNext, 260);
          }
        }
      }

      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(runNext, { timeout: 1400 });
      } else {
        window.setTimeout(runNext, 420);
      }
    }

    scheduleIdleWarmup([
      ensureGalleryBuilt,
      reasonsController.ensureBuilt,
      promisesController.ensureBuilt
    ]);

    // ------------------------------------------------------------------------
    // 9. SISTEMA GENERAL DE MODALES Y CICLO DE VISIBILIDAD
    // ------------------------------------------------------------------------

    function syncGalaxyPauseState() {
      const stageGalaxy = document.getElementById("stage-galaxy");
      const inGalaxy = stageGalaxy && stageGalaxy.classList.contains("active");
      if (!inGalaxy) return;
      if (!window.GalaxyScene || typeof window.GalaxyScene.setPaused !== "function") return;

      const hasOpenXLModal = Boolean(document.querySelector(".modal-overlay.open .modal-xl"));
      window.GalaxyScene.setPaused(document.hidden || hasOpenXLModal);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        introParticles.suspend();
      } else {
        introParticles.resume();
      }
      syncGalaxyPauseState();
    });

    function openModal(modalId) {
      const modal = document.getElementById(modalId);
      if (!modal) return;

      if (modalId === "modal-gallery") {
        ensureGalleryBuilt();
      } else if (modalId === "modal-reasons") {
        reasonsController.ensureBuilt();
      } else if (modalId === "modal-promises") {
        promisesController.ensureBuilt();
      } else if (modalId === "modal-coupons" && !modal.classList.contains("open")) {
        renderCouponsUI(true);
      }

      if (!modal.classList.contains("open")) {
        const modalCard = modal.querySelector(".modal-card");
        if (modalCard) modalCard.scrollTop = 0;
      }

      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");

      const existingIdx = openModalStack.indexOf(modalId);
      if (existingIdx !== -1) {
        openModalStack.splice(existingIdx, 1);
      }
      openModalStack.push(modalId);

      syncGalaxyPauseState();
    }

    function closeModal(modalId) {
      const modal = document.getElementById(modalId);
      if (!modal) return;

      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");

      const idx = openModalStack.indexOf(modalId);
      if (idx !== -1) {
        openModalStack.splice(idx, 1);
      }

      if (modalId === "modal-gallery") {
        const video = modal.querySelector("video");
        if (video && !video.paused) {
          video.pause();
        }
      }

      syncGalaxyPauseState();
    }

    function closeTopModal() {
      const lightbox = document.getElementById("modal-lightbox");
      if (lightbox && lightbox.classList.contains("open")) {
        closeModal("modal-lightbox");
        return;
      }

      while (openModalStack.length > 0) {
        const topId = openModalStack[openModalStack.length - 1];
        const topEl = document.getElementById(topId);
        if (topEl && topEl.classList.contains("open")) {
          closeModal(topId);
          return;
        }
        openModalStack.pop();
      }

      const fallbackOpen = Array.from(document.querySelectorAll(".modal-overlay.open"));
      if (fallbackOpen.length > 0) {
        const last = fallbackOpen[fallbackOpen.length - 1];
        if (last && last.id) closeModal(last.id);
      }
    }

    document.querySelectorAll("[data-open-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const modalId = btn.getAttribute("data-open-modal");
        if (modalId) openModal(modalId);
      });
    });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lightbox = document.getElementById("modal-lightbox");
        if (lightbox && lightbox.classList.contains("open")) {
          closeModal("modal-lightbox");
          return;
        }
        const parentOverlay = btn.closest(".modal-overlay");
        if (parentOverlay && parentOverlay.id) {
          closeModal(parentOverlay.id);
        } else {
          closeTopModal();
        }
      });
    });

    document.querySelectorAll(".modal-overlay").forEach((overlay) => {
      overlay.addEventListener("click", (event) => {
        if (event.target !== overlay) return;
        const lightbox = document.getElementById("modal-lightbox");
        if (lightbox && lightbox.classList.contains("open") && overlay.id !== "modal-lightbox") {
          closeModal("modal-lightbox");
          return;
        }
        if (overlay.id) {
          closeModal(overlay.id);
        }
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeTopModal();
        return;
      }

      const lightbox = document.getElementById("modal-lightbox");
      if (lightbox && lightbox.classList.contains("open")) {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          stepLightbox(-1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          stepLightbox(1);
        }
      }
    });

    // ------------------------------------------------------------------------
    // 3. ETAPA 1 — CONTADOR REGRESIVO (20 DE ENERO DE 2027)
    // ------------------------------------------------------------------------

    const cdDaysEl = document.getElementById("cd-days");
    const cdHoursEl = document.getElementById("cd-hours");
    const cdMinutesEl = document.getElementById("cd-minutes");
    const cdSecondsEl = document.getElementById("cd-seconds");
    const cdStatusEl = document.getElementById("cd-status-text");
    const openGiftStageBtn = document.getElementById("open-gift-stage-btn");
    const secretUnlockBtn = document.getElementById("secret-unlock-btn");
    const secretUnlockForm = document.getElementById("secret-unlock-form");
    const secretPinInput = document.getElementById("secret-pin-input");
    const secretPinError = document.getElementById("secret-pin-error");

    const targetTimestamp =
      typeof CONFIG !== "undefined" && CONFIG.targetDateISO
        ? new Date(CONFIG.targetDateISO).getTime()
        : Date.now();

    let countdownIntervalId = null;

    function setCountdownDigit(el, value) {
      if (!el) return;
      const next = String(value).padStart(2, "0");
      if (el.textContent !== next) {
        el.textContent = next;
        el.classList.remove("tick");
        void el.offsetWidth;
        el.classList.add("tick");
      }
    }

    function updateCountdown() {
      const now = Date.now();
      const diff = targetTimestamp - now;

      if (diff <= 0 || Number.isNaN(targetTimestamp)) {
        setCountdownDigit(cdDaysEl, "00");
        setCountdownDigit(cdHoursEl, "00");
        setCountdownDigit(cdMinutesEl, "00");
        setCountdownDigit(cdSecondsEl, "00");

        if (openGiftStageBtn && openGiftStageBtn.classList.contains("hidden")) {
          openGiftStageBtn.classList.remove("hidden");
          openGiftStageBtn.classList.add("unlock-reveal");
        }
        if (cdStatusEl) cdStatusEl.textContent = "🎉 ¡Llegó tu día especial, Galy!";

        if (countdownIntervalId) {
          window.clearInterval(countdownIntervalId);
          countdownIntervalId = null;
        }
        return;
      }

      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      setCountdownDigit(cdDaysEl, days);
      setCountdownDigit(cdHoursEl, hours);
      setCountdownDigit(cdMinutesEl, minutes);
      setCountdownDigit(cdSecondsEl, seconds);
    }

    updateCountdown();
    if (targetTimestamp > Date.now()) {
      countdownIntervalId = window.setInterval(updateCountdown, 1000);
    }

    function unlockAndEnterGift() {
      ensureMusicStarted();
      if (countdownIntervalId) {
        window.clearInterval(countdownIntervalId);
        countdownIntervalId = null;
      }
      goToStage("stage-gift");
    }

    if (openGiftStageBtn) {
      openGiftStageBtn.addEventListener("click", unlockAndEnterGift);
    }

    if (secretUnlockBtn) {
      secretUnlockBtn.addEventListener("click", () => {
        if (secretPinInput) {
          secretPinInput.value = "";
          secretPinInput.classList.remove("shake");
        }
        if (secretPinError) {
          secretPinError.textContent = "";
          secretPinError.classList.add("hidden");
        }
        openModal("modal-secret-unlock");
        window.setTimeout(() => {
          if (secretPinInput) secretPinInput.focus();
        }, 120);
      });
    }

    if (secretUnlockForm) {
      secretUnlockForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const enteredPin = secretPinInput ? secretPinInput.value.trim() : "";
        const expectedPin = String(
          typeof CONFIG !== "undefined" && CONFIG.previewPin ? CONFIG.previewPin : "20067"
        );

        if (enteredPin === expectedPin) {
          closeModal("modal-secret-unlock");
          unlockAndEnterGift();
          return;
        }

        if (secretPinError) {
          secretPinError.textContent = "Contraseña incorrecta";
          secretPinError.classList.remove("hidden");
        }
        if (secretPinInput) {
          secretPinInput.classList.remove("shake");
          void secretPinInput.offsetWidth;
          secretPinInput.classList.add("shake");
          secretPinInput.value = "";
          secretPinInput.focus();
        }
      });
    }

    // ------------------------------------------------------------------------
    // 4. ETAPA 2 — CAJA DE REGALO ANIMADA (#gift-box)
    // ------------------------------------------------------------------------

    const giftBoxEl = document.getElementById("gift-box");
    let isGiftOpening = false;

    function spawnGiftBurstParticles(container) {
      const symbols = ["💖", "✨", "🤍", "💫", "💕", "🌸", "⭐", "❤️"];
      const dotColors = ["#fef08a", "#ff5ca8", "#f9a8d4", "#c084fc", "#ffffff"];

      container
        .querySelectorAll(".gift-burst-particle, .gift-spark-dot")
        .forEach((node) => node.remove());

      // Chispas luminosas en abanico ascendente
      const sparkCount = 24;
      for (let i = 0; i < sparkCount; i++) {
        const dot = createEl("span", "gift-spark-dot");
        dot.setAttribute("aria-hidden", "true");
        const angle = -Math.PI * 0.92 + (Math.PI * 0.84 * i) / (sparkCount - 1) + (Math.random() - 0.5) * 0.28;
        const distance = 110 + Math.random() * 170;
        const tx = Math.round(Math.cos(angle) * distance);
        const ty = Math.round(Math.sin(angle) * distance - 35);
        const size = (5 + Math.random() * 6).toFixed(1);
        const delay = (Math.random() * 0.16).toFixed(2);
        const dur = (0.85 + Math.random() * 0.45).toFixed(2);

        dot.style.setProperty("--tx", `${tx}px`);
        dot.style.setProperty("--ty", `${ty}px`);
        dot.style.setProperty("--dot-size", `${size}px`);
        dot.style.setProperty("--dot-color", dotColors[i % dotColors.length]);
        dot.style.setProperty("--p-delay", `${delay}s`);
        dot.style.setProperty("--p-dur", `${dur}s`);
        container.appendChild(dot);
      }

      // Símbolos románticos flotando hacia arriba
      const emojiCount = 18;
      for (let i = 0; i < emojiCount; i++) {
        const particle = createEl(
          "span",
          "gift-burst-particle",
          symbols[i % symbols.length]
        );
        particle.setAttribute("aria-hidden", "true");

        const angle = (Math.PI * 2 * i) / emojiCount + (Math.random() - 0.5) * 0.35;
        const distance = 95 + Math.random() * 155;
        const tx = Math.round(Math.cos(angle) * distance);
        const ty = Math.round(Math.sin(angle) * distance - 55);
        const rot = Math.round((Math.random() - 0.5) * 320);
        const pSize = (0.95 + Math.random() * 0.65).toFixed(2);
        const delay = (Math.random() * 0.14).toFixed(2);

        particle.style.setProperty("--tx", `${tx}px`);
        particle.style.setProperty("--ty", `${ty}px`);
        particle.style.setProperty("--rot", `${rot}deg`);
        particle.style.setProperty("--p-size", `${pSize}rem`);
        particle.style.setProperty("--p-delay", `${delay}s`);
        container.appendChild(particle);
      }
    }

    function activateGiftBox() {
      const stageGift = document.getElementById("stage-gift");
      if (stageGift && !stageGift.classList.contains("active")) return;
      if (!giftBoxEl || isGiftOpening) return;

      isGiftOpening = true;
      ensureMusicStarted(true);

      // Fase 1: anticipación y vibración mágica
      giftBoxEl.classList.add("shaking");

      // Fase 2: explosión de luz, tapa y partículas
      window.setTimeout(() => {
        giftBoxEl.classList.remove("shaking");
        giftBoxEl.classList.add("opening");
        spawnGiftBurstParticles(giftBoxEl);
      }, 420);

      // Fase 3: entrada fluida a la etapa de la carta
      window.setTimeout(() => {
        goToStage("stage-letter");
      }, 1580);
    }

    addActivationListener(giftBoxEl, activateGiftBox);

    // ------------------------------------------------------------------------
    // 5. ETAPA 3 — SOBRE Y CARTA (#stage-letter + #modal-letter)
    // ------------------------------------------------------------------------

    function renderLetterParagraphs(container, paragraphs) {
      if (!container) return;
      container.innerHTML = "";
      (paragraphs || []).forEach((paragraph) => {
        container.appendChild(createEl("p", "letter-p", paragraph));
      });
    }

    if (typeof LETTER_DATA !== "undefined") {
      const envToEl = document.getElementById("env-to-text");
      const envFromEl = document.getElementById("env-from-text");
      const letterTitleEl = document.getElementById("letter-title");
      const letterBodyEl = document.getElementById("letter-body");
      const letterSigEl = document.getElementById("letter-signature");

      const modalLetterTitleEl = document.getElementById("modal-letter-title");
      const modalLetterBodyEl = document.getElementById("modal-letter-body");
      const modalLetterSigEl = document.getElementById("modal-letter-signature");

      if (envToEl) envToEl.textContent = LETTER_DATA.envelopeTo || "";
      if (envFromEl) envFromEl.textContent = LETTER_DATA.envelopeFrom || "";

      if (letterTitleEl) letterTitleEl.textContent = LETTER_DATA.title || "";
      renderLetterParagraphs(letterBodyEl, LETTER_DATA.paragraphs);
      if (letterSigEl) letterSigEl.textContent = LETTER_DATA.signature || "";

      if (modalLetterTitleEl) modalLetterTitleEl.textContent = LETTER_DATA.title || "";
      renderLetterParagraphs(modalLetterBodyEl, LETTER_DATA.paragraphs);
      if (modalLetterSigEl) modalLetterSigEl.textContent = LETTER_DATA.signature || "";
    }

    const envelopeCardEl = document.getElementById("envelope-card");
    const envelopeViewEl = document.getElementById("envelope-view");
    const letterOpenViewEl = document.getElementById("letter-open-view");
    const enterGalaxyBtn = document.getElementById("enter-galaxy-btn");

    let isEnvelopeOpening = false;
    let isEnteringGalaxy = false;

    function activateEnvelope() {
      const stageLetter = document.getElementById("stage-letter");
      if (stageLetter && !stageLetter.classList.contains("active")) return;
      if (!envelopeCardEl || isEnvelopeOpening) return;

      isEnvelopeOpening = true;
      ensureMusicStarted();

      // Paso 1: el sello de cera se abre y la solapa se despliega
      envelopeCardEl.classList.add("opening");

      // Paso 2: la carta interior se desliza hacia arriba saliendo del sobre
      window.setTimeout(() => {
        envelopeCardEl.classList.add("letter-rising");
      }, 400);

      // Paso 3: el sobre se desvanece suavemente
      window.setTimeout(() => {
        if (envelopeViewEl) envelopeViewEl.classList.add("exiting");
      }, 980);

      // Paso 4: se despliega la carta completa con animación 3D
      window.setTimeout(() => {
        if (envelopeViewEl) {
          envelopeViewEl.classList.add("hidden");
          envelopeViewEl.classList.remove("exiting");
        }
        if (letterOpenViewEl) {
          letterOpenViewEl.classList.remove("hidden");
          letterOpenViewEl.classList.add("revealing");
        }
      }, 1440);
    }

    addActivationListener(envelopeCardEl, activateEnvelope);

    if (enterGalaxyBtn) {
      enterGalaxyBtn.addEventListener("click", () => {
        if (isEnteringGalaxy) return;
        isEnteringGalaxy = true;
        enterGalaxyBtn.disabled = true;

        if (!galaxyInitialized) {
          showCosmicLoader("Encendiendo nuestra galaxia...");
        }

        if (letterOpenViewEl) {
          letterOpenViewEl.classList.add("warping-out");
        }

        playGalaxyWarpTransition({
          onMidpoint() {
            try {
              if (!galaxyInitialized && window.GalaxyScene && typeof window.GalaxyScene.init === "function") {
                galaxyInitialized = true;
                window.GalaxyScene.init({
                  containerId: "galaxy-canvas-container",
                  dailyReason,
                  dailyPromise,
                  weekIndex,
                  memorialStars: typeof MEMORIAL_STARS !== "undefined" ? MEMORIAL_STARS : [],
                  onSelectNode: handleGalaxyNodeSelect
                });
              }
              goToStage("stage-galaxy");
            } finally {
              hideCosmicLoader();
            }
          },
          onComplete() {
            hideCosmicLoader();
            triggerWeeklyCouponCheck();
          }
        });
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
  } else {
    initApp();
  }
})();
