(() => {
  const canvas = document.getElementById("wallpaper");
  const ctx = canvas.getContext("2d", { alpha: false });
  const cfg = window.PORTRAIT_CONFIG;
  const image = new Image();
  image.src = cfg.image;

  let width = 0, height = 0, cols = 0, rows = 0;
  let sourceCanvas, sourceCtx, pixels;
  let frame = 0, lastDraw = 0;
  let pointerX = 0, pointerY = 0, targetX = 0, targetY = 0;
  let pointerPower = 0, pointerInside = false, pointerLastMove = 0;
  let hasPointer = false;
  let motes = [], sparks = [], rings = [];
  let lastFrameTime = 0, nextShootingStar = 5000, shootingStar = null;
  const chars = cfg.characters;

  function getCanvasPoint(event) {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - bounds.left) * width / bounds.width,
      y: (event.clientY - bounds.top) * height / bounds.height
    };
  }

  function movePointer(event) {
    const point = getCanvasPoint(event);
    targetX = point.x;
    targetY = point.y;
    if (!hasPointer) {
      pointerX = targetX;
      pointerY = targetY;
    }
    pointerInside = true;
    pointerLastMove = performance.now();
    hasPointer = true;
  }

  function castSpell(event) {
    const { x, y } = getCanvasPoint(event);
    const dpr = canvas._layout ? canvas._layout.dpr : 1;
    rings.push({ x, y, age: 0, maxAge: .8 });
    for (let i = 0; i < 22; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (35 + Math.random() * 110) * dpr;
      sparks.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: .65 + Math.random() * .65,
        age: 0,
        size: (1 + Math.random() * 2) * dpr,
        hue: Math.random() < .55 ? 145 : 48
      });
    }
    if (sparks.length > 180) sparks.splice(0, sparks.length - 180);
    if (rings.length > 4) rings.shift();
  }

  canvas.addEventListener("pointermove", movePointer);
  canvas.addEventListener("pointerdown", (event) => {
    movePointer(event);
    castSpell(event);
  });
  canvas.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "touch") {
      pointerInside = false;
      pointerLastMove = performance.now();
    }
  });
  canvas.addEventListener("pointerup", (event) => {
    if (event.pointerType === "touch") {
      pointerInside = false;
      pointerLastMove = performance.now();
    }
  });
  canvas.addEventListener("pointercancel", () => {
    pointerInside = false;
    pointerLastMove = performance.now();
  });

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    width = Math.floor(innerWidth * dpr);
    height = Math.floor(innerHeight * dpr);
    canvas.width = width;
    canvas.height = height;

    const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
    const drawW = Math.round(image.naturalWidth * scale);
    const drawH = Math.round(image.naturalHeight * scale);
    const cellW = Math.max(5, Math.round(cfg.cellWidth * dpr));
    const cellH = Math.max(8, Math.round(cfg.cellHeight * dpr));
    cols = Math.max(1, Math.floor(drawW / cellW));
    rows = Math.max(1, Math.floor(drawH / cellH));

    sourceCanvas = document.createElement("canvas");
    sourceCanvas.width = cols;
    sourceCanvas.height = rows;
    sourceCtx = sourceCanvas.getContext("2d", { willReadFrequently: true });
    sourceCtx.drawImage(image, 0, 0, cols, rows);
    pixels = sourceCtx.getImageData(0, 0, cols, rows).data;

    canvas._layout = { dpr, drawW, drawH, cellW, cellH };
    if (!motes.length) {
      const count = Math.min(42, Math.max(20, Math.floor(width * height / 26000)));
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        phase: Math.random() * Math.PI * 2,
        speed: (5 + Math.random() * 12) * dpr,
        size: (.7 + Math.random() * 1.4) * dpr
      }));
    } else {
      motes.forEach((mote) => {
        mote.x = Math.min(width, mote.x);
        mote.y = Math.min(height, mote.y);
      });
    }
  }

  function render(timestamp) {
    if (!pixels) return;
    if (timestamp - lastDraw < 32) {
      requestAnimationFrame(render);
      return;
    }
    lastDraw = timestamp;
    frame += 0.018;
    const delta = lastFrameTime ? Math.min((timestamp - lastFrameTime) / 1000, .05) : 0;
    lastFrameTime = timestamp;

    const { dpr, drawW, drawH, cellW, cellH } = canvas._layout;
    pointerX += (targetX - pointerX) * .15;
    pointerY += (targetY - pointerY) * .15;
    const pointerAge = timestamp - pointerLastMove;
    const fade = Math.max(0, 1 - Math.max(0, pointerAge - 260) / 1200);
    const targetPower = !hasPointer ? 0 : pointerInside ? Math.max(.16, fade) : fade;
    pointerPower += (targetPower - pointerPower) * .08;
    const interactionActive = hasPointer && pointerPower > .005;

    ctx.fillStyle = "#050608";
    ctx.fillRect(0, 0, width, height);

    const originX = (width - cols * cellW) / 2;
    const originY = (height - rows * cellH) / 2;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `${Math.max(7, Math.floor(cellH * .86))}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

    // Soft background aura behind the character field.
    const glow = ctx.createRadialGradient(width * .5, height * .48, 0, width * .5, height * .48, Math.max(width, height) * .62);
    glow.addColorStop(0, "rgba(41, 75, 49, .16)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    const slimeRadius = 140 * dpr;
    if (interactionActive) {
      const slimeGlow = ctx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, slimeRadius);
      slimeGlow.addColorStop(0, `rgba(111, 255, 190, ${.11 * pointerPower})`);
      slimeGlow.addColorStop(.48, `rgba(67, 220, 150, ${.045 * pointerPower})`);
      slimeGlow.addColorStop(1, "rgba(67, 220, 150, 0)");
      ctx.fillStyle = slimeGlow;
      ctx.fillRect(0, 0, width, height);
    }

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4;
        let r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
        const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const adjusted = Math.max(0, Math.min(1, (lum - .5) * cfg.contrast + .5));
        const index = Math.min(chars.length - 1, Math.floor(adjusted * (chars.length - 1)));
        const ch = chars[index];

        // A slow luminous wave passes through the ASCII surface.
        const wave = Math.sin(y * .115 - frame * 2.1 + x * .018);
        const pulse = .88 + .12 * Math.sin(frame + x * .045 + y * .025);
        const shimmer = Math.max(0, wave) * .12;
        r = Math.min(255, r * cfg.brightness + 12 * shimmer);
        g = Math.min(255, g * cfg.brightness + 22 * shimmer);
        b = Math.min(255, b * cfg.brightness + 13 * shimmer);

        const charX = originX + x * cellW + cellW / 2;
        const charY = originY + y * cellH + cellH / 2;
        const dx = interactionActive ? charX - pointerX : 0;
        const dy = interactionActive ? charY - pointerY : 0;
        const distance = interactionActive ? Math.sqrt(dx * dx + dy * dy) : 0;
        const influence = interactionActive ? Math.exp(-(distance * distance) / (2 * slimeRadius * slimeRadius)) * pointerPower : 0;
        const ripple = Math.sin(distance * .045 - frame * 2.5) * influence;
        const push = (5 * influence + 2 * ripple) * dpr;
        const offsetX = distance ? (dx / distance) * push : 0;
        const offsetY = distance ? (dy / distance) * push : 0;

        r = Math.min(255, r + 28 * influence);
        g = Math.min(255, g + 46 * influence);
        b = Math.min(255, b + 36 * influence);
        const alpha = Math.min(.98, .52 + adjusted * .48 + .1 * influence) * pulse;
        if (cfg.colorize) {
          ctx.fillStyle = `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${alpha})`;
        } else {
          const v = Math.round(100 + adjusted * 155);
          ctx.fillStyle = `rgba(${v},${v},${v},${alpha})`;
        }
        ctx.fillText(ch, charX + offsetX, charY + offsetY);
      }
    }

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const mote of motes) {
      mote.phase += delta * 1.4;
      mote.y -= mote.speed * delta;
      mote.x += Math.sin(mote.phase) * 5 * dpr * delta;
      if (mote.y < -8 * dpr) {
        mote.y = height + 8 * dpr;
        mote.x = Math.random() * width;
      }
      const twinkle = .3 + (Math.sin(mote.phase * 1.7) + 1) * .2;
      ctx.fillStyle = `rgba(157, 255, 202, ${twinkle})`;
      ctx.shadowColor = "rgba(102, 255, 178, .8)";
      ctx.shadowBlur = 9 * dpr;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.size * (.75 + twinkle * .5), 0, Math.PI * 2);
      ctx.fill();
    }

    if (timestamp >= nextShootingStar && !shootingStar) {
      shootingStar = {
        x: Math.random() * width * .8,
        y: Math.random() * height * .38,
        age: 0,
        length: (55 + Math.random() * 55) * dpr
      };
      nextShootingStar = timestamp + 6500 + Math.random() * 7000;
    }
    if (shootingStar) {
      shootingStar.age += delta;
      if (shootingStar.age > .9) {
        shootingStar = null;
      } else {
        const progress = shootingStar.age / .9;
        const x = shootingStar.x + progress * width * .45;
        const y = shootingStar.y + progress * height * .35;
        const tail = ctx.createLinearGradient(x, y, x - shootingStar.length, y - shootingStar.length * .45);
        tail.addColorStop(0, "rgba(255,255,220,0)");
        tail.addColorStop(1, `rgba(205,255,228,${Math.sin(progress * Math.PI) * .8})`);
        ctx.strokeStyle = tail;
        ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - shootingStar.length, y - shootingStar.length * .45);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,225,.9)";
        ctx.shadowColor = "rgba(184,255,211,.9)";
        ctx.shadowBlur = 12 * dpr;
        ctx.beginPath();
        ctx.arc(x, y, 1.4 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    sparks = sparks.filter((spark) => {
      spark.age += delta;
      if (spark.age >= spark.life) return false;
      spark.x += spark.vx * delta;
      spark.y += spark.vy * delta;
      spark.vx *= .985;
      spark.vy = spark.vy * .985 + 12 * dpr * delta;
      const alpha = 1 - spark.age / spark.life;
      ctx.fillStyle = spark.hue === 145
        ? `rgba(155,255,196,${alpha})`
        : `rgba(255,225,137,${alpha})`;
      ctx.shadowColor = spark.hue === 145 ? "#83ffbd" : "#ffd46e";
      ctx.shadowBlur = 10 * dpr;
      ctx.beginPath();
      ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
      ctx.fill();
      return true;
    });

    rings = rings.filter((ring) => {
      ring.age += delta;
      if (ring.age >= ring.maxAge) return false;
      const progress = ring.age / ring.maxAge;
      ctx.strokeStyle = `rgba(178,255,213,${(1 - progress) * .6})`;
      ctx.lineWidth = (2 - progress) * dpr;
      ctx.shadowColor = "rgba(125,255,188,.9)";
      ctx.shadowBlur = 12 * dpr;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, (12 + progress * 70) * dpr, 0, Math.PI * 2);
      ctx.stroke();
      return true;
    });
    ctx.restore();
    requestAnimationFrame(render);
  }

  image.onload = () => {
    resize();
    requestAnimationFrame(render);
  };
  image.onerror = () => {
    ctx.fillStyle = "#f2f2f2";
    ctx.font = "16px monospace";
    ctx.fillText("Could not load portrait.png", 24, 40);
  };
  window.addEventListener("resize", () => {
    if (image.complete && image.naturalWidth) resize();
  });
})();
