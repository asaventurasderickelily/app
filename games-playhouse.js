/* =========================================================
   BRINCADEIRAS DE FAZ DE CONTA - MUNDO DE RICK & LILY (PACOTE E)
   4 novos jogos calmos para 2-3 anos via window.RL.registerGame
   - Fogos Mágicos (fireworks)
   - Bolo de Festa (cake)
   - Piano dos Bichinhos (piano)
   - Lava-Jato Divertido (carwash)
========================================================= */
(function () {
  const RL = window.RL;
  if (!RL) return;

  /* -------------------------------------------------------
     1. FOGOS MAGICOS (fireworks)
  ------------------------------------------------------- */
  (function initFireworksModule() {
    const MODES = [
      { id: 'stars', label: '✨ Estrelas', speak: 'Fogos de estrelinhas!' },
      { id: 'hearts', label: '💖 Corações', speak: 'Fogos de corações!' },
      { id: 'rainbow', label: '🌈 Arco-íris', speak: 'Fogos de arco-íris!' }
    ];
    const PALETTES = {
      stars: ['#FEF08A', '#FDE047', '#F9A8D4', '#93C5FD', '#C4B5FD', '#FFFFFF'],
      hearts: ['#FF6B9D', '#FB7185', '#F472B6', '#FDA4AF', '#FBCFE8', '#FDE047'],
      rainbow: ['#FF6B6B', '#FFA94D', '#FFD43B', '#69DB7C', '#4DABF7', '#B197FC', '#F783AC']
    };
    const PRAISE_LINES = [
      'Que céu mais lindo!',
      'Uau! Quanta luz colorida!',
      'Viva! Fogos mágicos!'
    ];

    let canvas = null;
    let ctx = null;
    let raf = null;
    let mode = 'stars';
    let bursts = 0;
    let pointerDown = false;
    let lastTrailAt = 0;
    let skyStars = [];
    let particles = [];
    let rings = [];

    function initSky(w, h) {
      skyStars = [];
      const count = 42;
      for (let i = 0; i < count; i++) {
        skyStars.push({
          x: Math.random() * w,
          y: Math.random() * (h * 0.8),
          r: 1.2 + Math.random() * 2.2,
          phase: Math.random() * Math.PI * 2,
          speed: 0.002 + Math.random() * 0.003
        });
      }
    }

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10) return;
      canvas.width = Math.max(320, Math.floor(rect.width));
      canvas.height = Math.max(260, Math.floor(rect.height));
      initSky(canvas.width, canvas.height);
    }

    function drawStar(c, x, y, outerR, innerR, points, rot) {
      c.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = rot + (i * Math.PI) / points;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
      c.fill();
    }

    function drawHeart(c, x, y, size) {
      c.save();
      c.translate(x, y);
      c.beginPath();
      const s = size * 0.55;
      c.moveTo(0, s * 0.85);
      c.bezierCurveTo(-s * 1.45, -s * 0.1, -s * 0.9, -s * 1.35, 0, -s * 0.45);
      c.bezierCurveTo(s * 0.9, -s * 1.35, s * 1.45, -s * 0.1, 0, s * 0.85);
      c.closePath();
      c.fill();
      c.restore();
    }

    function spawnBurst(x, y, sec, countAsTap) {
      const calm = !!(RL.state && RL.state.calmMode);
      const colors = PALETTES[mode] || PALETTES.stars;
      const count = countAsTap ? (calm ? 14 : 24) : 4;
      const speedScale = calm ? 0.65 : 1;

      if (countAsTap) {
        rings.push({
          x,
          y,
          r: 8,
          maxR: calm ? 64 : 92,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 0.75
        });
        if (mode === 'rainbow') {
          rings.push({
            x,
            y,
            r: 4,
            maxR: calm ? 46 : 66,
            color: '#FFFFFF',
            alpha: 0.6
          });
        }
      }

      for (let i = 0; i < count; i++) {
        const angle = countAsTap
          ? (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.28
          : Math.random() * Math.PI * 2;
        const speed = (countAsTap ? 1.5 + Math.random() * 2.8 : 0.4 + Math.random() * 0.9) * speedScale;
        const color = colors[i % colors.length];
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (countAsTap ? 0.45 : 0.2),
          size: countAsTap ? (mode === 'hearts' ? 11 + Math.random() * 6 : 7 + Math.random() * 6) : 4 + Math.random() * 3,
          color,
          shape: mode,
          life: 1,
          decay: (countAsTap ? 0.012 + Math.random() * 0.008 : 0.03) * (calm ? 0.8 : 1),
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.08
        });
      }

      if (particles.length > 260) {
        particles.splice(0, particles.length - 260);
      }

      if (!countAsTap) return;

      bursts++;
      const scoreEl = sec && sec.querySelector('#fireworks-score');
      if (scoreEl) scoreEl.textContent = String(bursts);

      RL.playPop(bursts, mode === 'rainbow');
      if (mode === 'rainbow') {
        RL.playTone(523.25 + (bursts % 5) * 65, 0.2, 'sine', 0.08, 0.04);
      }

      if (bursts % 5 === 0) {
        const praise = PRAISE_LINES[(bursts / 5 - 1) % PRAISE_LINES.length | 0];
        if (typeof RL.addStar === 'function') RL.addStar(1);
        RL.launchConfetti();
        RL.playCelebrate();
        RL.bounceGuide('fireworks-guide', praise);
        if (bursts % 15 === 5) RL.speak('Que céu mais lindo!');
        else if (bursts % 15 === 10) RL.speak('Uau! Quanta luz colorida!');
        else RL.speak('Viva! Fogos mágicos!');
      } else if (bursts === 1) {
        RL.bounceGuide('fireworks-guide', 'Que bonito! Toque mais no céu!');
        RL.speak('Que bonito! Mais fogos!');
      }
    }

    function drawBackground(w, h, now) {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#090D24');
      grad.addColorStop(0.6, '#171C45');
      grad.addColorStop(1, '#2B215A');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Luazinha sorridente no canto
      const moonX = w - 62;
      const moonY = 52;
      ctx.save();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.16)';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F1534';
      ctx.beginPath();
      ctx.arc(moonX + 10, moonY - 5, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Estrelas piscando
      skyStars.forEach((s) => {
        const alpha = 0.35 + 0.65 * Math.abs(Math.sin(now * s.speed + s.phase));
        ctx.fillStyle = `rgba(255, 252, 224, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Morrinho calmo no horizonte
      ctx.fillStyle = '#111633';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h - 24);
      ctx.quadraticCurveTo(w * 0.28, h - 54, w * 0.56, h - 26);
      ctx.quadraticCurveTo(w * 0.82, h - 46, w, h - 20);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    }

    function tick() {
      if (!RL.state || RL.state.view !== 'fireworks') {
        raf = null;
        return;
      }
      if (!canvas || !ctx) {
        raf = null;
        return;
      }
      const w = canvas.width;
      const h = canvas.height;
      const now = performance.now();

      drawBackground(w, h, now);

      // Ondas de luz suaves
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        ring.r += 2.6;
        ring.alpha -= 0.024;
        if (ring.alpha <= 0 || ring.r >= ring.maxR) {
          rings.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, ring.alpha);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Partículas
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.032;
        p.rot += p.vrot;
        p.life -= p.decay;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        if (p.shape === 'hearts') {
          drawHeart(ctx, p.x, p.y, p.size * (0.65 + p.life * 0.45));
        } else if (p.shape === 'rainbow') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.5 + p.life * 0.5), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.6)';
          ctx.beginPath();
          ctx.arc(p.x - 1.5, p.y - 1.5, Math.max(1.5, p.size * 0.2), 0, Math.PI * 2);
          ctx.fill();
        } else {
          drawStar(ctx, p.x, p.y, p.size, p.size * 0.46, 5, p.rot);
        }
        ctx.restore();
      }

      raf = requestAnimationFrame(tick);
    }

    RL.registerGame({
      id: 'fireworks',
      cat: 'art',
      cardClass: 'fireworks',
      avatar: 'lily',
      emoji: '🎆',
      title: 'Fogos Mágicos',
      desc: 'Toque no céu estrelado para soltar fogos coloridos e musicais',
      openSpeak: 'Toque no céu para soltar fogos mágicos!',
      buildView(sec) {
        bursts = 0;
        particles = [];
        rings = [];
        mode = 'stars';
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="fireworks-guide" class="character-guide">
                <img src="${RL.lilyAvatarSrc}" alt="Lily">
                <span class="guide-text">Toque no céu estrelado para soltar fogos mágicos!</span>
              </div>
              <div class="stage-tools">
                <div class="score-pill">🎆 <span id="fireworks-score">0</span></div>
                <button class="adv-action-btn" id="fireworks-clear-btn">🌙 Nova Noite</button>
              </div>
            </div>
            <div class="adv-stage">
              <div class="adv-pill-row" role="group" aria-label="Formato dos fogos">
                ${MODES.map((m, idx) => `<button class="adv-action-btn${idx === 0 ? ' selected' : ''}" data-fwmode="${m.id}">${m.label}</button>`).join('')}
              </div>
              <div class="adv-canvas-wrap" style="background:#090D24;border-color:#818CF8;">
                <canvas class="adv-canvas" id="fireworks-canvas" aria-label="Céu estrelado dos fogos mágicos"></canvas>
              </div>
            </div>
          </div>
        `;

        canvas = sec.querySelector('#fireworks-canvas');
        ctx = canvas.getContext('2d');

        sec.querySelectorAll('[data-fwmode]').forEach((btn) => {
          btn.addEventListener('click', () => {
            sec.querySelectorAll('[data-fwmode]').forEach((b) => b.classList.remove('selected'));
            btn.classList.add('selected');
            mode = btn.getAttribute('data-fwmode') || 'stars';
            const def = MODES.find((m) => m.id === mode) || MODES[0];
            RL.playPop(2, mode === 'rainbow');
            RL.bounceGuide('fireworks-guide', def.speak);
            RL.speak(def.speak);
            if (canvas) {
              spawnBurst(canvas.width * 0.5, canvas.height * 0.42, sec, false);
            }
          });
        });

        sec.querySelector('#fireworks-clear-btn').addEventListener('click', () => {
          particles = [];
          rings = [];
          if (canvas) initSky(canvas.width, canvas.height);
          RL.playPop(1);
          RL.bounceGuide('fireworks-guide', 'Noite novinha pronta para seus fogos!');
          RL.speak('Nova noite estrelada!');
        });

        canvas.addEventListener('pointerdown', (e) => {
          pointerDown = true;
          const pt = RL.getCanvasPt(canvas, e);
          spawnBurst(pt.x, pt.y, sec, true);
        });

        canvas.addEventListener('pointermove', (e) => {
          if (!pointerDown) return;
          const now = performance.now();
          if (now - lastTrailAt < 95) return;
          lastTrailAt = now;
          const pt = RL.getCanvasPt(canvas, e);
          spawnBurst(pt.x, pt.y, sec, false);
        });

        const stopDrag = () => { pointerDown = false; };
        canvas.addEventListener('pointerup', stopDrag);
        canvas.addEventListener('pointercancel', stopDrag);
        canvas.addEventListener('pointerleave', stopDrag);
      },
      onOpen() {
        resize();
        if (!raf) raf = requestAnimationFrame(tick);
      },
      onResize: resize
    });
  })();

  /* -------------------------------------------------------
     2. BOLO DE FESTA (cake)
  ------------------------------------------------------- */
  (function initCakeModule() {
    const FLAVORS = [
      { id: 'vanilla', name: 'Baunilha', emoji: '🍦', baseColor: 'linear-gradient(180deg,#FDE68A 0%,#F5C16C 100%)', speak: 'Bolo de baunilha!' },
      { id: 'chocolate', name: 'Chocolate', emoji: '🍫', baseColor: 'linear-gradient(180deg,#92400E 0%,#6B2E0A 100%)', speak: 'Bolo de chocolate!' },
      { id: 'strawberry', name: 'Morango', emoji: '🍓', baseColor: 'linear-gradient(180deg,#FDA4AF 0%,#F472B6 100%)', speak: 'Bolo de morango!' }
    ];
    const FROSTINGS = [
      { id: 'pink', name: 'Rosa', swatch: '#F472B6', bg: 'linear-gradient(180deg,#FBCFE8 0%,#F472B6 100%)', speak: 'Cobertura rosa!' },
      { id: 'blue', name: 'Azul', swatch: '#60A5FA', bg: 'linear-gradient(180deg,#BAE6FD 0%,#38BDF8 100%)', speak: 'Cobertura azul!' },
      { id: 'yellow', name: 'Amarelo', swatch: '#FACC15', bg: 'linear-gradient(180deg,#FEF08A 0%,#FBBF24 100%)', speak: 'Cobertura amarela!' }
    ];
    const TOPPINGS = [
      { id: 'strawberry', emoji: '🍓', label: 'Morango', speak: 'Morango!' },
      { id: 'cherry', emoji: '🍒', label: 'Cereja', speak: 'Cereja!' },
      { id: 'star', emoji: '⭐', label: 'Estrelinha', speak: 'Estrelinha!' },
      { id: 'candy', emoji: '🍬', label: 'Confeito', speak: 'Confeito!' }
    ];

    let flavor = FLAVORS[0];
    let frosting = FROSTINGS[0];
    let toppings = [];
    let candlesLit = true;
    let celebratedCount = 0;

    function playBirthdayMelody() {
      const notes = [
        [261.63, 0.2, 0.0],
        [261.63, 0.16, 0.24],
        [293.66, 0.34, 0.44],
        [261.63, 0.34, 0.82],
        [349.23, 0.34, 1.2],
        [329.63, 0.56, 1.58],
        [261.63, 0.2, 2.26],
        [261.63, 0.16, 2.5],
        [293.66, 0.34, 2.7],
        [261.63, 0.34, 3.08],
        [392.0, 0.34, 3.46],
        [349.23, 0.62, 3.84]
      ];
      notes.forEach(([freq, dur, delay]) => {
        RL.playTone(freq, dur, 'triangle', 0.13, delay);
      });
    }

    function renderCake(sec) {
      const baseEl = sec.querySelector('#cake-base');
      const frostingEl = sec.querySelector('#cake-frosting');
      const toppingsEl = sec.querySelector('#cake-toppings');
      const candlesEl = sec.querySelector('#cake-candles');
      const scoreEl = sec.querySelector('#cake-score');
      const blowBtn = sec.querySelector('#cake-blow-btn');

      if (baseEl) {
        baseEl.style.background = flavor.baseColor;
        baseEl.setAttribute('data-flavor', flavor.id);
      }
      if (frostingEl) {
        frostingEl.style.background = frosting.bg;
        frostingEl.setAttribute('data-frosting', frosting.id);
      }
      if (candlesEl) {
        candlesEl.classList.toggle('is-blown', !candlesLit);
        candlesEl.querySelectorAll('.cake-candle-flame').forEach((f) => {
          f.style.opacity = candlesLit ? '1' : '0';
          f.style.transform = candlesLit ? 'scale(1)' : 'scale(0.1)';
        });
      }
      if (toppingsEl) {
        toppingsEl.innerHTML = '';
        toppings.forEach((item) => {
          const span = document.createElement('span');
          span.className = 'cake-topping-item';
          span.textContent = item.emoji;
          span.style.position = 'absolute';
          span.style.left = item.x + '%';
          span.style.top = item.y + '%';
          span.style.transform = 'translate(-50%, -50%)';
          span.style.fontSize = '26px';
          span.style.lineHeight = '1';
          span.style.pointerEvents = 'none';
          toppingsEl.appendChild(span);
        });
      }
      if (scoreEl) scoreEl.textContent = String(celebratedCount);
      if (blowBtn) {
        blowBtn.textContent = candlesLit ? '🌬️ Assoprar Velinhas!' : '✨ Parabéns!';
      }

      sec.querySelectorAll('[data-flavor-btn]').forEach((b) => {
        b.classList.toggle('selected', b.getAttribute('data-flavor-btn') === flavor.id);
      });
      sec.querySelectorAll('[data-frosting-btn]').forEach((b) => {
        b.classList.toggle('selected', b.getAttribute('data-frosting-btn') === frosting.id);
      });
    }

    function addCakeTopping(sec, top) {
      if (toppings.length >= 14) toppings.shift();
      const idx = toppings.length;
      const col = idx % 5;
      const x = 14 + col * 18 + Math.round((Math.random() - 0.5) * 6);
      const y = idx < 5 ? 30 + Math.round(Math.random() * 14) : 56 + Math.round(Math.random() * 18);
      toppings.push({ emoji: top.emoji, x, y });
      RL.playPop(toppings.length, true);
      RL.speak(top.speak);
      RL.bounceGuide('cake-guide', `Que lindo! Colocou ${top.label}!`);
      renderCake(sec);
    }

    function blowCandles(sec) {
      if (!candlesLit) {
        RL.playPop(2);
        RL.bounceGuide('cake-guide', 'As velinhas já apagaram! Faça um novo bolo!');
        RL.speak('Faça um novo bolo!');
        return;
      }
      candlesLit = false;
      celebratedCount++;
      renderCake(sec);

      const puff = sec.querySelector('#cake-puff');
      if (puff) {
        puff.style.opacity = '1';
        puff.style.transform = 'translateX(-50%) translateY(-10px) scale(1.15)';
        setTimeout(() => {
          if (puff) {
            puff.style.opacity = '0';
            puff.style.transform = 'translateX(-50%) translateY(0px) scale(0.8)';
          }
        }, 900);
      }

      if (typeof RL.addStar === 'function') RL.addStar(1);
      RL.launchConfetti();
      RL.playCelebrate();
      playBirthdayMelody();
      RL.bounceGuide('cake-guide', 'Parabéns! Que bolo lindo!');
      RL.speak('Parabéns! Que bolo lindo!');
    }

    function resetCake(sec) {
      candlesLit = true;
      toppings = [];
      RL.playPop(1);
      renderCake(sec);
      RL.bounceGuide('cake-guide', 'Bolinho novinho! Vamos decorar juntos!');
      RL.speak('Vamos decorar um novo bolo!');
    }

    RL.registerGame({
      id: 'cake',
      cat: 'art',
      cardClass: 'cake',
      avatar: 'lily',
      emoji: '🎂',
      title: 'Bolo de Festa',
      desc: 'Decore um bolo delicioso e assopre as velinhas de festa',
      openSpeak: 'Vamos decorar um bolo de festa!',
      buildView(sec) {
        flavor = FLAVORS[0];
        frosting = FROSTINGS[0];
        toppings = [];
        candlesLit = true;

        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="cake-guide" class="character-guide">
                <img src="${RL.lilyAvatarSrc}" alt="Lily">
                <span class="guide-text">Escolha o sabor, a cobertura e decore o bolo!</span>
              </div>
              <div class="stage-tools">
                <div class="score-pill">🎂 <span id="cake-score">${celebratedCount}</span></div>
                <button class="adv-action-btn" id="cake-reset-btn">🔄 Novo Bolo</button>
              </div>
            </div>
            <div class="adv-stage">
              <div class="cake-stage">
                <div class="cake-visual" style="position:relative;" aria-label="Bolo de festa decorado">
                  <div class="cake-puff" id="cake-puff" style="position:absolute;top:0;left:50%;transform:translateX(-50%);font-size:34px;opacity:0;transition:all 0.5s ease;pointer-events:none;z-index:5;">💨</div>
                  <div class="cake-candles" id="cake-candles" style="pointer-events:none;">
                    <div class="cake-candle" style="display:flex;flex-direction:column;align-items:center;"><span class="cake-candle-flame" style="font-size:20px;line-height:1;transition:opacity 0.25s ease,transform 0.25s ease;">🔥</span><span class="cake-candle-body" style="display:block;width:12px;height:30px;border-radius:6px 6px 2px 2px;background:#60A5FA;border:2px solid #FFFFFF;"></span></div>
                    <div class="cake-candle" style="display:flex;flex-direction:column;align-items:center;"><span class="cake-candle-flame" style="font-size:20px;line-height:1;transition:opacity 0.25s ease,transform 0.25s ease;">🔥</span><span class="cake-candle-body" style="display:block;width:12px;height:34px;border-radius:6px 6px 2px 2px;background:#F472B6;border:2px solid #FFFFFF;"></span></div>
                    <div class="cake-candle" style="display:flex;flex-direction:column;align-items:center;"><span class="cake-candle-flame" style="font-size:20px;line-height:1;transition:opacity 0.25s ease,transform 0.25s ease;">🔥</span><span class="cake-candle-body" style="display:block;width:12px;height:30px;border-radius:6px 6px 2px 2px;background:#FACC15;border:2px solid #FFFFFF;"></span></div>
                  </div>
                  <div class="cake-base" id="cake-base" style="position:relative;">
                    <div class="cake-frosting" id="cake-frosting" style="pointer-events:none;"></div>
                    <div class="cake-toppings" id="cake-toppings" style="position:absolute;inset:0;pointer-events:none;"></div>
                  </div>
                </div>

                <div class="cake-controls" style="display:flex;flex-direction:column;gap:10px;width:100%;align-items:center;">
                  <div class="cake-group" style="display:flex;flex-direction:column;align-items:center;gap:6px;">
                    <span class="cake-group-label" style="font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:#64748B;">Sabor</span>
                    <div class="adv-pill-row" role="group" aria-label="Sabor do bolo">
                      ${FLAVORS.map((f) => `<button class="adv-action-btn" data-flavor-btn="${f.id}">${f.emoji} ${f.name}</button>`).join('')}
                    </div>
                  </div>
                  <div class="cake-group" style="display:flex;flex-direction:column;align-items:center;gap:6px;">
                    <span class="cake-group-label" style="font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:#64748B;">Cobertura</span>
                    <div class="adv-pill-row" role="group" aria-label="Cobertura do bolo">
                      ${FROSTINGS.map((fr) => `<button class="adv-action-btn" data-frosting-btn="${fr.id}"><span class="cake-swatch" style="display:inline-block;width:16px;height:16px;border-radius:50%;background:${fr.swatch};border:2px solid #fff;box-shadow:0 1px 2px rgba(0,0,0,0.2);"></span> ${fr.name}</button>`).join('')}
                    </div>
                  </div>
                  <div class="cake-group" style="display:flex;flex-direction:column;align-items:center;gap:6px;">
                    <span class="cake-group-label" style="font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:#64748B;">Decorações</span>
                    <div class="adv-pill-row" role="group" aria-label="Decorações do bolo">
                      ${TOPPINGS.map((t) => `<button class="adv-action-btn" data-topping-btn="${t.id}">${t.emoji} ${t.label}</button>`).join('')}
                    </div>
                  </div>
                  <div class="adv-pill-row">
                    <button class="adv-action-btn cake-blow-btn" id="cake-blow-btn" style="background:linear-gradient(135deg,#FDE047,#FB923C);border-color:#F59E0B;font-size:20px;padding:12px 26px;">
                      🌬️ Assoprar Velinhas!
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;

        sec.querySelectorAll('[data-flavor-btn]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-flavor-btn');
            const found = FLAVORS.find((f) => f.id === id);
            if (!found) return;
            flavor = found;
            RL.playPop(2);
            RL.bounceGuide('cake-guide', flavor.speak);
            RL.speak(flavor.speak);
            renderCake(sec);
          });
        });

        sec.querySelectorAll('[data-frosting-btn]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-frosting-btn');
            const found = FROSTINGS.find((fr) => fr.id === id);
            if (!found) return;
            frosting = found;
            RL.playPop(3, true);
            RL.bounceGuide('cake-guide', frosting.speak);
            RL.speak(frosting.speak);
            renderCake(sec);
          });
        });

        sec.querySelectorAll('[data-topping-btn]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-topping-btn');
            const found = TOPPINGS.find((t) => t.id === id);
            if (!found) return;
            addCakeTopping(sec, found);
          });
        });

        sec.querySelector('#cake-blow-btn').addEventListener('click', () => blowCandles(sec));
        sec.querySelector('#cake-reset-btn').addEventListener('click', () => resetCake(sec));

        renderCake(sec);
      }
    });
  })();

  /* -------------------------------------------------------
     3. PIANO DOS BICHINHOS (piano)
  ------------------------------------------------------- */
  (function initPianoModule() {
    const KEYS = [
      { idx: 0, note: 'Dó', freq: 261.63, emoji: '🐶', color: '#FF6B6B', dark: '#DC2626' },
      { idx: 1, note: 'Ré', freq: 293.66, emoji: '🐱', color: '#FF9F43', dark: '#EA580C' },
      { idx: 2, note: 'Mi', freq: 329.63, emoji: '🦆', color: '#FACC15', dark: '#CA8A04' },
      { idx: 3, note: 'Fá', freq: 349.23, emoji: '🐸', color: '#4ADE80', dark: '#16A34A' },
      { idx: 4, note: 'Sol', freq: 392.0, emoji: '🐟', color: '#38BDF8', dark: '#0284C7' },
      { idx: 5, note: 'Lá', freq: 440.0, emoji: '🦋', color: '#A78BFA', dark: '#7C3AED' },
      { idx: 6, note: 'Si', freq: 493.88, emoji: '🦄', color: '#F472B6', dark: '#DB2777' }
    ];

    const TIMBRES = [
      { id: 'piano', label: '🎹 Piano', speak: 'Som de piano!' },
      { id: 'bell', label: '🔔 Sininho', speak: 'Som de sininho!' },
      { id: 'fun', label: '🐱 Divertido', speak: 'Som divertido!' }
    ];

    const SONGS = [
      {
        id: 'twinkle',
        label: '⭐ Brilha Brilha',
        speak: 'Vamos tocar Brilha Brilha!',
        seq: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0]
      },
      {
        id: 'birthday',
        label: '🎂 Parabéns',
        speak: 'Vamos tocar Parabéns!',
        seq: [0, 0, 1, 0, 3, 2, 0, 0, 1, 0, 4, 3]
      },
      {
        id: 'ciranda',
        label: '🎶 Ciranda',
        speak: 'Vamos tocar Ciranda!',
        seq: [0, 1, 2, 0, 2, 1, 0, 4, 4, 3, 2, 1, 0]
      }
    ];

    let timbre = 'piano';
    let currentSong = null;
    let songStep = 0;
    let songsCompleted = 0;

    function playKeySound(k) {
      if (timbre === 'bell') {
        RL.playTone(k.freq * 2, 0.42, 'sine', 0.12, 0);
        RL.playTone(k.freq * 3, 0.25, 'sine', 0.04, 0.02);
      } else if (timbre === 'fun') {
        const ac = RL.ensureAudio && RL.ensureAudio();
        if (ac && RL.state && RL.state.sfxOn) {
          try {
            const osc = ac.createOscillator();
            const gain = ac.createGain();
            osc.type = 'sine';
            const base = k.freq * 1.15;
            const t0 = ac.currentTime;
            osc.frequency.setValueAtTime(base * 0.85, t0);
            osc.frequency.exponentialRampToValueAtTime(base * 1.35, t0 + 0.09);
            osc.frequency.exponentialRampToValueAtTime(base, t0 + 0.24);
            const vol = RL.state.calmMode ? 0.08 : 0.14;
            gain.gain.setValueAtTime(0.001, t0);
            gain.gain.linearRampToValueAtTime(vol, t0 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.28);
            osc.connect(gain);
            gain.connect(ac.destination);
            osc.start(t0);
            osc.stop(t0 + 0.3);
            return;
          } catch (e) {}
        }
        RL.playTone(k.freq * 1.25, 0.22, 'triangle', 0.14, 0);
      } else {
        RL.playTone(k.freq, 0.36, 'triangle', 0.16, 0);
        RL.playTone(k.freq * 2, 0.18, 'sine', 0.05, 0);
      }
    }

    function renderPianoState(sec) {
      const targetIdx = currentSong ? currentSong.seq[songStep] : -1;
      sec.querySelectorAll('.piano-key').forEach((btn) => {
        const idx = Number(btn.getAttribute('data-key-idx'));
        btn.classList.toggle('is-hint', idx === targetIdx);
      });

      sec.querySelectorAll('[data-timbre]').forEach((b) => {
        b.classList.toggle('selected', b.getAttribute('data-timbre') === timbre);
      });

      sec.querySelectorAll('[data-song]').forEach((b) => {
        const sid = b.getAttribute('data-song');
        b.classList.toggle('selected', (currentSong ? currentSong.id : 'free') === sid);
      });

      const progressWrap = sec.querySelector('#piano-song-progress');
      if (progressWrap) {
        if (!currentSong) {
          progressWrap.innerHTML = '<span style="font-weight:700;color:#475569;">Modo livre: toque qualquer tecla!</span>';
        } else {
          const dots = currentSong.seq.map((keyIdx, i) => {
            const cls = i < songStep ? 'is-done' : (i === songStep ? 'is-next' : '');
            const k = KEYS[keyIdx];
            return `<span class="piano-progress-dot ${cls}" style="--dot-color:${k.color};" aria-label="${k.note}">${i < songStep ? '⭐' : k.note}</span>`;
          }).join('');
          progressWrap.innerHTML = dots;
        }
      }

      const scoreEl = sec.querySelector('#piano-score');
      if (scoreEl) scoreEl.textContent = String(songsCompleted);
    }

    function handleKeyPress(sec, btn, k) {
      playKeySound(k);
      btn.classList.add('is-pressed');
      setTimeout(() => btn.classList.remove('is-pressed'), 180);

      if (!currentSong) {
        RL.bounceGuide('piano-guide', `${k.emoji} ${k.note}! Que som legal!`);
        return;
      }

      const expected = currentSong.seq[songStep];
      if (k.idx === expected) {
        songStep++;
        if (songStep >= currentSong.seq.length) {
          songsCompleted++;
          const finishedName = currentSong.label;
          if (typeof RL.addStar === 'function') RL.addStar(1);
          RL.launchConfetti();
          RL.playCelebrate();
          RL.bounceGuide('piano-guide', `Muito bem! Você tocou ${finishedName}!`);
          RL.speak('Música linda! Parabéns!');
          songStep = 0;
          renderPianoState(sec);
        } else {
          const nextKey = KEYS[currentSong.seq[songStep]];
          RL.bounceGuide('piano-guide', `Ótimo! Agora toque ${nextKey.note} ${nextKey.emoji}!`);
          renderPianoState(sec);
        }
      } else {
        const expectedKey = KEYS[expected];
        RL.bounceGuide('piano-guide', `Som bonito! Agora tente ${expectedKey.note} ${expectedKey.emoji}!`);
      }
    }

    RL.registerGame({
      id: 'piano',
      cat: 'music',
      cardClass: 'piano',
      avatar: 'rick',
      emoji: '🎹',
      title: 'Piano dos Bichinhos',
      desc: 'Toque melodias coloridas no piano com modo livre e guiado',
      openSpeak: 'Vamos tocar no piano dos bichinhos!',
      buildView(sec) {
        timbre = 'piano';
        currentSong = null;
        songStep = 0;

        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="piano-guide" class="character-guide">
                <img src="${RL.rickAvatarSrc}" alt="Rick">
                <span class="guide-text">Toque nas teclas coloridas ou escolha uma música!</span>
              </div>
              <div class="stage-tools">
                <div class="score-pill">🎶 <span id="piano-score">${songsCompleted}</span></div>
              </div>
            </div>
            <div class="adv-stage">
              <div class="adv-pill-row" role="group" aria-label="Som do piano">
                ${TIMBRES.map((t) => `<button class="adv-action-btn" data-timbre="${t.id}">${t.label}</button>`).join('')}
              </div>
              <div class="adv-pill-row" role="group" aria-label="Modo e músicas">
                <button class="adv-action-btn selected" data-song="free">🎵 Livre</button>
                ${SONGS.map((s) => `<button class="adv-action-btn" data-song="${s.id}">${s.label}</button>`).join('')}
              </div>
              <div class="piano-song-progress" id="piano-song-progress" style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;min-height:36px;"></div>
              <div class="piano-keys" role="group" aria-label="Teclado musical de Dó a Si">
                ${KEYS.map((k) => `
                  <button class="piano-key" data-key-idx="${k.idx}" style="min-height:120px;background:${k.color};border-bottom:6px solid ${k.dark};color:#FFFFFF;text-shadow:0 1px 2px rgba(0,0,0,0.25);" aria-label="${k.note}">
                    <span class="piano-key-emoji" style="font-size:32px;line-height:1;">${k.emoji}</span>
                    <span class="piano-key-note" style="font-size:18px;font-weight:800;">${k.note}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        `;

        sec.querySelectorAll('[data-timbre]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-timbre') || 'piano';
            timbre = id;
            const found = TIMBRES.find((t) => t.id === id) || TIMBRES[0];
            playKeySound(KEYS[0]);
            RL.bounceGuide('piano-guide', found.speak);
            RL.speak(found.speak);
            renderPianoState(sec);
          });
        });

        sec.querySelectorAll('[data-song]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const sid = btn.getAttribute('data-song') || 'free';
            if (sid === 'free') {
              currentSong = null;
              songStep = 0;
              RL.playPop(2);
              RL.bounceGuide('piano-guide', 'Modo livre! Crie a sua música!');
              RL.speak('Modo livre!');
            } else {
              currentSong = SONGS.find((s) => s.id === sid) || null;
              songStep = 0;
              if (currentSong) {
                const firstKey = KEYS[currentSong.seq[0]];
                RL.playPop(4, true);
                RL.bounceGuide('piano-guide', `Siga a tecla brilhando: ${firstKey.note} ${firstKey.emoji}!`);
                RL.speak(currentSong.speak);
              }
            }
            renderPianoState(sec);
          });
        });

        sec.querySelectorAll('.piano-key').forEach((btn) => {
          const idx = Number(btn.getAttribute('data-key-idx'));
          const keyDef = KEYS[idx];
          btn.addEventListener('click', () => handleKeyPress(sec, btn, keyDef));
        });

        renderPianoState(sec);
      }
    });
  })();

  /* -------------------------------------------------------
     4. LAVA-JATO DIVERTIDO (carwash)
  ------------------------------------------------------- */
  (function initCarwashModule() {
    const VEHICLES = [
      { id: 'car', label: '🚗 Carrinho', bodyColor: '#EF4444', accent: '#FCA5A5', speak: 'Vamos lavar o carrinho!' },
      { id: 'firetruck', label: '🚒 Bombeiro', bodyColor: '#DC2626', accent: '#FDE047', speak: 'Vamos lavar o bombeiro!' },
      { id: 'bus', label: '🚌 Ônibus', bodyColor: '#FACC15', accent: '#38BDF8', speak: 'Vamos lavar o ônibus!' },
      { id: 'tractor', label: '🚜 Trator', bodyColor: '#22C55E', accent: '#FACC15', speak: 'Vamos lavar o trator!' }
    ];

    const TOOLS = [
      { id: 'foam', label: '🫧 Espuma', speak: 'Espuma cheirosa!' },
      { id: 'water', label: '💦 Mangueira', speak: 'Água fresquinha!' },
      { id: 'shine', label: '✨ Brilho', speak: 'Hora de brilhar!' }
    ];

    let canvas = null;
    let ctx = null;
    let raf = null;
    let vehicleIdx = 0;
    let tool = 'foam';
    let washedCount = 0;
    let isClean = false;
    let pointerDown = false;
    let lastSoundAt = 0;
    let bounceAnim = 0;
    let mudSpots = [];
    let particles = [];
    let sparkles = [];

    function spawnMudSpots() {
      // Coordenadas relativas ao centro do veículo (rx, ry em px base 600x360)
      const basePositions = [
        [-115, 22], [-72, -16], [-32, 34], [8, -22], [44, 18],
        [86, -8], [116, 26], [-88, 36], [16, 28], [-24, -26]
      ];
      mudSpots = basePositions.map(([rx, ry], i) => ({
        rx,
        ry,
        r: 22 + (i % 3) * 5,
        opacity: 1,
        foam: 0
      }));
      isClean = false;
      sparkles = [];
    }

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10) return;
      canvas.width = Math.max(320, Math.floor(rect.width));
      canvas.height = Math.max(260, Math.floor(rect.height));
    }

    function getVehicleScale(w, h) {
      return Math.min(w / 540, h / 310, 1.18);
    }

    function drawRoundRect(c, x, y, w, h, r) {
      const rr = Math.min(r, w / 2, h / 2);
      c.beginPath();
      c.moveTo(x + rr, y);
      c.arcTo(x + w, y, x + w, y + h, rr);
      c.arcTo(x + w, y + h, x, y + h, rr);
      c.arcTo(x, y + h, x, y, rr);
      c.arcTo(x, y, x + w, y, rr);
      c.closePath();
    }

    function drawWheel(c, x, y, r) {
      c.fillStyle = '#1E293B';
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#CBD5E1';
      c.beginPath();
      c.arc(x, y, r * 0.48, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#64748B';
      c.beginPath();
      c.arc(x, y, r * 0.16, 0, Math.PI * 2);
      c.fill();
    }

    function drawVehicle(c, type, cx, cy, scale) {
      c.save();
      c.translate(cx, cy - bounceAnim * 12);
      c.scale(scale, scale);

      // Sombra no chão
      c.fillStyle = 'rgba(15, 23, 42, 0.16)';
      c.beginPath();
      c.ellipse(0, 72, 165, 16, 0, 0, Math.PI * 2);
      c.fill();

      if (type === 'car') {
        // Carroceria
        c.fillStyle = '#EF4444';
        drawRoundRect(c, -150, -10, 300, 68, 28);
        c.fill();
        // Cabine
        c.fillStyle = '#F87171';
        drawRoundRect(c, -86, -68, 166, 70, 30);
        c.fill();
        // Janelas
        c.fillStyle = '#BAE6FD';
        drawRoundRect(c, -68, -54, 62, 42, 12);
        c.fill();
        drawRoundRect(c, 4, -54, 58, 42, 12);
        c.fill();
        // Farol e sorriso
        c.fillStyle = '#FEF08A';
        c.beginPath();
        c.arc(134, 22, 13, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#FCA5A5';
        c.beginPath();
        c.arc(-138, 22, 9, 0, Math.PI * 2);
        c.fill();
        // Rodas
        drawWheel(c, -84, 58, 30);
        drawWheel(c, 84, 58, 30);
      } else if (type === 'firetruck') {
        // Caminhão de bombeiro
        c.fillStyle = '#DC2626';
        drawRoundRect(c, -162, -48, 324, 104, 20);
        c.fill();
        // Faixa amarela
        c.fillStyle = '#FDE047';
        drawRoundRect(c, -162, 12, 324, 14, 6);
        c.fill();
        // Cabine janela
        c.fillStyle = '#BAE6FD';
        drawRoundRect(c, 78, -32, 68, 40, 10);
        c.fill();
        // Escada
        c.strokeStyle = '#E2E8F0';
        c.lineWidth = 7;
        c.beginPath();
        c.moveTo(-144, -56);
        c.lineTo(54, -56);
        c.moveTo(-144, -44);
        c.lineTo(54, -44);
        c.stroke();
        for (let lx = -130; lx <= 40; lx += 28) {
          c.beginPath();
          c.moveTo(lx, -56);
          c.lineTo(lx, -44);
          c.stroke();
        }
        // Sirene
        c.fillStyle = '#38BDF8';
        drawRoundRect(c, 96, -68, 28, 20, 8);
        c.fill();
        drawWheel(c, -102, 56, 30);
        drawWheel(c, 102, 56, 30);
      } else if (type === 'bus') {
        // Ônibus escolar alegre
        c.fillStyle = '#FACC15';
        drawRoundRect(c, -164, -56, 328, 114, 22);
        c.fill();
        c.fillStyle = '#F59E0B';
        drawRoundRect(c, -164, 26, 328, 14, 4);
        c.fill();
        // Janelas
        c.fillStyle = '#BAE6FD';
        for (let i = 0; i < 4; i++) {
          drawRoundRect(c, -142 + i * 74, -40, 56, 46, 10);
          c.fill();
        }
        // Farol
        c.fillStyle = '#FEF9C3';
        c.beginPath();
        c.arc(154, 16, 10, 0, Math.PI * 2);
        c.fill();
        drawWheel(c, -96, 58, 30);
        drawWheel(c, 96, 58, 30);
      } else {
        // Trator fofo
        c.fillStyle = '#22C55E';
        drawRoundRect(c, -110, -14, 226, 68, 18);
        c.fill();
        // Cabine traseira
        c.fillStyle = '#16A34A';
        drawRoundRect(c, -102, -82, 104, 72, 16);
        c.fill();
        c.fillStyle = '#BAE6FD';
        drawRoundRect(c, -86, -68, 72, 46, 10);
        c.fill();
        // Chaminé amarela
        c.fillStyle = '#FACC15';
        drawRoundRect(c, 68, -56, 20, 44, 6);
        c.fill();
        // Farol
        c.fillStyle = '#FEF08A';
        c.beginPath();
        c.arc(110, 12, 12, 0, Math.PI * 2);
        c.fill();
        // Roda gigante traseira + pequena dianteira
        drawWheel(c, -60, 48, 44);
        drawWheel(c, 78, 60, 26);
      }

      c.restore();
    }

    function scrubAt(x, y, sec, isClick) {
      if (!canvas) return;
      const w = canvas.width;
      const h = canvas.height;
      const cx = w * 0.5;
      const cy = h * 0.56;
      const scale = getVehicleScale(w, h);

      // Partículas da ferramenta escolhida
      const pCount = isClick ? 10 : 4;
      for (let i = 0; i < pCount; i++) {
        particles.push({
          x: x + (Math.random() - 0.5) * 32,
          y: y + (Math.random() - 0.5) * 26,
          vx: (Math.random() - 0.5) * 1.8,
          vy: tool === 'water' ? 1.2 + Math.random() * 1.6 : -0.6 - Math.random() * 1.2,
          r: tool === 'foam' ? 8 + Math.random() * 10 : (tool === 'shine' ? 7 + Math.random() * 6 : 5 + Math.random() * 5),
          type: tool,
          life: 1
        });
      }
      if (particles.length > 180) particles.splice(0, particles.length - 180);

      let cleanedAny = false;
      const brushR = isClick ? 68 : 54;
      mudSpots.forEach((m) => {
        if (m.opacity <= 0.05) return;
        const mx = cx + m.rx * scale;
        const my = cy + m.ry * scale;
        const dist = Math.hypot(x - mx, y - my);
        if (dist <= brushR + m.r * scale) {
          cleanedAny = true;
          const power = isClick ? 0.55 : 0.24;
          m.opacity = Math.max(0, m.opacity - power);
          if (tool === 'foam') m.foam = Math.min(1, m.foam + 0.5);
          else m.foam = Math.max(0, m.foam - 0.4);
          if (m.opacity <= 0.12) {
            m.opacity = 0;
            m.foam = 0;
          }
        }
      });

      const now = performance.now();
      if (cleanedAny && now - lastSoundAt > 140) {
        lastSoundAt = now;
        RL.playPop(tool === 'shine' ? 5 : (tool === 'water' ? 3 : 2), tool === 'shine');
      }

      if (!isClean && mudSpots.every((m) => m.opacity <= 0.05)) {
        isClean = true;
        washedCount++;
        const scoreEl = sec && sec.querySelector('#carwash-score');
        if (scoreEl) scoreEl.textContent = String(washedCount);
        for (let i = 0; i < 8; i++) {
          sparkles.push({
            rx: -130 + Math.random() * 260,
            ry: -55 + Math.random() * 90,
            phase: Math.random() * Math.PI * 2
          });
        }
        if (typeof RL.addStar === 'function') RL.addStar(1);
        RL.launchConfetti();
        RL.playCelebrate();
        RL.bounceGuide('carwash-guide', 'Carrinhos brilhando! Parabéns!');
        RL.speak('Carrinhos brilhando! Parabéns!');
      }
    }

    function drawStarShape(c, x, y, r) {
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const rr = i % 2 === 0 ? r : r * 0.35;
        const a = (i * Math.PI) / 4;
        if (i === 0) c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        else c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      c.closePath();
      c.fill();
    }

    function tick() {
      if (!RL.state || RL.state.view !== 'carwash') {
        raf = null;
        return;
      }
      if (!canvas || !ctx) {
        raf = null;
        return;
      }
      const w = canvas.width;
      const h = canvas.height;
      const now = performance.now() * 0.004;

      if (bounceAnim > 0) bounceAnim = Math.max(0, bounceAnim - 0.06);

      // Céu claro de lava-jato
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#7DD3FC');
      grad.addColorStop(0.72, '#E0F2FE');
      grad.addColorStop(0.72, '#CBD5E1');
      grad.addColorStop(1, '#94A3B8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Nuvens fofas
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      [[w * 0.2, 46, 26], [w * 0.78, 52, 24]].forEach(([nx, ny, nr]) => {
        ctx.beginPath();
        ctx.arc(nx, ny, nr, 0, Math.PI * 2);
        ctx.arc(nx + nr * 0.9, ny - 6, nr * 0.85, 0, Math.PI * 2);
        ctx.arc(nx - nr * 0.85, ny + 2, nr * 0.7, 0, Math.PI * 2);
        ctx.fill();
      });

      const cx = w * 0.5;
      const cy = h * 0.56;
      const scale = getVehicleScale(w, h);
      const veh = VEHICLES[vehicleIdx % VEHICLES.length];

      drawVehicle(ctx, veh.id, cx, cy, scale);

      // Manchinhas de lama e espuma sobre o veículo
      mudSpots.forEach((m) => {
        if (m.opacity <= 0.05) return;
        const mx = cx + m.rx * scale;
        const my = cy + m.ry * scale - bounceAnim * 12;
        const mr = m.r * scale;

        ctx.save();
        ctx.globalAlpha = m.opacity;
        ctx.fillStyle = '#78350F';
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, Math.PI * 2);
        ctx.arc(mx + mr * 0.45, my - mr * 0.25, mr * 0.55, 0, Math.PI * 2);
        ctx.arc(mx - mr * 0.4, my + mr * 0.28, mr * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (m.foam > 0.05) {
          ctx.save();
          ctx.globalAlpha = Math.min(0.92, m.foam);
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(mx, my - mr * 0.1, mr * 0.65, 0, Math.PI * 2);
          ctx.arc(mx + mr * 0.45, my, mr * 0.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      // Estrelinhas de brilho quando limpinho
      if (isClean) {
        sparkles.forEach((sp) => {
          const sx = cx + sp.rx * scale;
          const sy = cy + sp.ry * scale - bounceAnim * 12;
          const pulse = 6 + Math.abs(Math.sin(now + sp.phase)) * 10;
          ctx.fillStyle = '#FEF08A';
          drawStarShape(ctx, sx, sy, pulse);
        });
      }

      // Partículas de espuma / água / brilho
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.035;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        if (p.type === 'water') {
          ctx.fillStyle = '#38BDF8';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'shine') {
          ctx.fillStyle = '#FDE047';
          drawStarShape(ctx, p.x, p.y, p.r * 1.2);
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.92)';
          ctx.strokeStyle = '#BAE6FD';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      raf = requestAnimationFrame(tick);
    }

    function selectVehicle(sec, idx) {
      vehicleIdx = idx % VEHICLES.length;
      spawnMudSpots();
      particles = [];
      sec.querySelectorAll('[data-vehicle-idx]').forEach((b) => {
        b.classList.toggle('selected', Number(b.getAttribute('data-vehicle-idx')) === vehicleIdx);
      });
      const veh = VEHICLES[vehicleIdx];
      RL.playPop(vehicleIdx + 1);
      RL.bounceGuide('carwash-guide', veh.speak);
      RL.speak(veh.speak);
    }

    RL.registerGame({
      id: 'carwash',
      cat: 'pets',
      cardClass: 'carwash',
      avatar: 'rick',
      emoji: '🚗',
      title: 'Lava-Jato Divertido',
      desc: 'Lave os carrinhos com espuma, água e brilho até ficarem limpinhos',
      openSpeak: 'Vamos lavar o carrinho até ficar brilhando!',
      buildView(sec) {
        vehicleIdx = 0;
        tool = 'foam';
        particles = [];
        spawnMudSpots();

        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="carwash-guide" class="character-guide">
                <img src="${RL.rickAvatarSrc}" alt="Rick">
                <span class="guide-text">Passe o dedo na lama para lavar o carrinho!</span>
              </div>
              <div class="stage-tools">
                <div class="score-pill">✨ <span id="carwash-score">${washedCount}</span></div>
                <button class="adv-action-btn" id="carwash-next-btn">🔄 Outro Carrinho</button>
              </div>
            </div>
            <div class="adv-stage">
              <div class="adv-pill-row" role="group" aria-label="Veículos">
                ${VEHICLES.map((v, idx) => `<button class="adv-action-btn${idx === 0 ? ' selected' : ''}" data-vehicle-idx="${idx}">${v.label}</button>`).join('')}
              </div>
              <div class="adv-pill-row" role="group" aria-label="Ferramentas de limpeza">
                ${TOOLS.map((t, idx) => `<button class="adv-action-btn${idx === 0 ? ' selected' : ''}" data-cwtool="${t.id}">${t.label}</button>`).join('')}
                <button class="adv-action-btn" id="carwash-horn-btn">📣 Buzina!</button>
              </div>
              <div class="adv-canvas-wrap" style="background:#7DD3FC;border-color:#38BDF8;">
                <canvas class="adv-canvas" id="carwash-canvas" aria-label="Área do lava-jato"></canvas>
              </div>
            </div>
          </div>
        `;

        canvas = sec.querySelector('#carwash-canvas');
        ctx = canvas.getContext('2d');

        sec.querySelectorAll('[data-vehicle-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            selectVehicle(sec, Number(btn.getAttribute('data-vehicle-idx')));
          });
        });

        sec.querySelectorAll('[data-cwtool]').forEach((btn) => {
          btn.addEventListener('click', () => {
            sec.querySelectorAll('[data-cwtool]').forEach((b) => b.classList.remove('selected'));
            btn.classList.add('selected');
            tool = btn.getAttribute('data-cwtool') || 'foam';
            const found = TOOLS.find((t) => t.id === tool) || TOOLS[0];
            RL.playPop(3, tool === 'shine');
            RL.bounceGuide('carwash-guide', found.speak);
            RL.speak(found.speak);
          });
        });

        sec.querySelector('#carwash-horn-btn').addEventListener('click', () => {
          bounceAnim = 1;
          RL.playTone(392.0, 0.14, 'triangle', 0.16, 0);
          RL.playTone(493.88, 0.18, 'triangle', 0.16, 0.16);
          RL.bounceGuide('carwash-guide', 'Bi bi! Que carrinho divertido!');
          RL.speak('Bi bi! Que carrinho legal!');
        });

        sec.querySelector('#carwash-next-btn').addEventListener('click', () => {
          selectVehicle(sec, (vehicleIdx + 1) % VEHICLES.length);
        });

        canvas.addEventListener('pointerdown', (e) => {
          pointerDown = true;
          const pt = RL.getCanvasPt(canvas, e);
          scrubAt(pt.x, pt.y, sec, true);
        });

        canvas.addEventListener('pointermove', (e) => {
          if (!pointerDown) return;
          const pt = RL.getCanvasPt(canvas, e);
          scrubAt(pt.x, pt.y, sec, false);
        });

        const stopDrag = () => { pointerDown = false; };
        canvas.addEventListener('pointerup', stopDrag);
        canvas.addEventListener('pointercancel', stopDrag);
        canvas.addEventListener('pointerleave', stopDrag);
      },
      onOpen() {
        resize();
        if (!raf) raf = requestAnimationFrame(tick);
      },
      onResize: resize
    });
  })();
})();
