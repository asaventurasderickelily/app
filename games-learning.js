/* =========================================================
   JOGOS COGNITIVOS E COORDENACAO - MUNDO DE RICK & LILY (PACOTE C)
   6 jogos para 2-3 anos registrados via window.RL.registerGame
========================================================= */
(function () {
  const RL = window.RL;
  if (!RL) return;

  /* -------------------------------------------------------
     1. NAO DEIXA CAIR! (balloon)
  ------------------------------------------------------- */
  (function initBalloonModule() {
    const THEMES = {
      balloon: { name: 'Balões', icon: '🎈', colors: ['#FF6B8B', '#F6B93B', '#4AC1E8', '#7B6CF6'] },
      bubble: { name: 'Bolhas', icon: '🫧', colors: ['#8BE3FA', '#B8F0FF', '#D2C8FF', '#FFD9EC'] },
      star: { name: 'Estrelinhas', icon: '⭐', colors: ['#FFD54F', '#FFE082', '#FFCC80', '#FFF176'] }
    };

    let canvas, ctx, themeKey = 'balloon', items = [], sparks = [], hits = 0, raf = null;

    function spawnItems() {
      if (!canvas) return;
      const w = canvas.width, h = canvas.height;
      const t = THEMES[themeKey];
      items = [];
      for (let i = 0; i < 4; i++) {
        items.push({
          x: w * (0.18 + i * 0.21),
          y: h * (0.2 + (i % 2) * 0.16),
          vx: (Math.random() - 0.5) * 0.7,
          vy: 0.45 + Math.random() * 0.35,
          r: Math.min(44, Math.max(32, w * 0.06)),
          color: t.colors[i % t.colors.length],
          emoji: t.icon,
          popScale: 1
        });
      }
    }

    function tick() {
      if (RL.state.view !== 'balloon') { raf = null; return; }
      const w = canvas.width, h = canvas.height;
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#E0F4FF');
      grad.addColorStop(1, '#FFF8EE');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Chão macio
      ctx.fillStyle = '#FFE3EE';
      ctx.fillRect(0, h - 24, w, 24);

      items.forEach((b) => {
        b.x += b.vx;
        b.y += b.vy;
        b.vy = Math.min(1.4, b.vy + 0.015);
        b.popScale += (1 - b.popScale) * 0.18;

        if (b.x < b.r + 10) { b.x = b.r + 10; b.vx = Math.abs(b.vx); }
        if (b.x > w - b.r - 10) { b.x = w - b.r - 10; b.vx = -Math.abs(b.vx); }
        if (b.y > h - b.r - 22) {
          b.y = h - b.r - 22;
          b.vy = -2.4 - Math.random() * 0.8;
        }
        if (b.y < b.r + 12) {
          b.y = b.r + 12;
          b.vy = Math.abs(b.vy) * 0.5 + 0.3;
        }

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.scale(b.popScale, b.popScale);
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();

        ctx.font = Math.round(b.r * 0.95) + 'px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.emoji, 0, 2);
        ctx.restore();
      });

      sparks.forEach((s) => {
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.03;
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      sparks = sparks.filter((s) => s.life > 0);

      raf = requestAnimationFrame(tick);
    }

    function resize() {
      const card = document.getElementById('balloon-card');
      if (!card || !canvas) return;
      const r = card.getBoundingClientRect();
      if (r.width < 10) return;
      canvas.width = Math.max(320, Math.floor(r.width));
      canvas.height = Math.max(250, Math.floor(r.height));
      spawnItems();
    }

    RL.registerGame({
      id: 'balloon',
      cat: 'logic',
      cardClass: 'balloon',
      avatar: 'rick',
      emoji: '🎈',
      title: 'Não Deixa Cair!',
      desc: 'Toque nos balões fofos para fazê-los subir no ar',
      openSpeak: 'Toque nos balões para subir!',
      buildView(sec) {
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="balloon-guide" class="character-guide">
                <img src="${RL.rickAvatarSrc}" alt="Rick">
                <span class="guide-text">Toque nos balões para eles subirem!</span>
              </div>
              <div class="stage-tools">
                <div class="scene-switcher">
                  <button class="scene-btn active" data-bl-theme="balloon" aria-label="Balões">🎈</button>
                  <button class="scene-btn" data-bl-theme="bubble" aria-label="Bolhas">🫧</button>
                  <button class="scene-btn" data-bl-theme="star" aria-label="Estrelinhas">⭐</button>
                </div>
                <div class="score-pill">🎈 <span id="balloon-score">0</span></div>
              </div>
            </div>
            <div class="canvas-card" id="balloon-card">
              <canvas id="balloon-canvas"></canvas>
            </div>
          </div>
        `;
        canvas = sec.querySelector('#balloon-canvas');
        ctx = canvas.getContext('2d');

        sec.querySelectorAll('[data-bl-theme]').forEach((btn) => {
          btn.addEventListener('click', () => {
            sec.querySelectorAll('[data-bl-theme]').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            themeKey = btn.getAttribute('data-bl-theme');
            spawnItems();
            RL.playPop(2);
            RL.speak(THEMES[themeKey].name);
          });
        });

        canvas.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          const pt = RL.getCanvasPt(canvas, e);
          for (let i = items.length - 1; i >= 0; i--) {
            const b = items[i];
            if (Math.hypot(pt.x - b.x, pt.y - b.y) <= b.r + 22) {
              b.vy = -3.8 - Math.random() * 1.2;
              b.vx = (Math.random() - 0.5) * 2.2;
              b.popScale = 1.28;
              hits++;
              sec.querySelector('#balloon-score').textContent = hits;
              for (let k = 0; k < 6; k++) {
                sparks.push({
                  x: b.x,
                  y: b.y,
                  vx: (Math.random() - 0.5) * 4,
                  vy: (Math.random() - 0.5) * 4,
                  color: b.color,
                  life: 1
                });
              }
              RL.playPop(hits, true);
              if (hits % 10 === 0) {
                RL.playCelebrate();
                RL.launchConfetti(35);
                RL.speak('Uau! ' + hits + ' toques!');
              }
              return;
            }
          }
        });
      },
      onOpen() {
        resize();
        if (!raf) tick();
      },
      onResize: resize
    });
  })();

  /* -------------------------------------------------------
     2. CONTANDO 1, 2, 3 (count)
  ------------------------------------------------------- */
  (function initCountModule() {
    const ITEMS = [
      { emoji: '🍎', singular: 'maçã', plural: 'maçãs' },
      { emoji: '🐥', singular: 'patinho', plural: 'patinhos' },
      { emoji: '⭐', singular: 'estrela', plural: 'estrelas' },
      { emoji: '🍓', singular: 'morango', plural: 'morangos' },
      { emoji: '🦋', singular: 'borboleta', plural: 'borboletas' },
      { emoji: '🎈', singular: 'balão', plural: 'balões' }
    ];
    const NUM_WORDS = ['', 'Um!', 'Dois!', 'Três!', 'Quatro!', 'Cinco!'];

    let gridEl, badgeEl, targetTotal = 3, counted = 0, currentItem = ITEMS[0];

    function nextRound() {
      if (!gridEl || !badgeEl) return;
      targetTotal = 1 + Math.floor(Math.random() * 5);
      currentItem = ITEMS[Math.floor(Math.random() * ITEMS.length)];
      counted = 0;
      badgeEl.textContent = '0 / ' + targetTotal;
      RL.bounceGuide('count-guide', 'Toque para contar: quantos tem?');

      let html = '';
      for (let i = 0; i < targetTotal; i++) {
        html += `<button class="count-item-btn" data-idx="${i}" aria-label="${currentItem.singular}">${currentItem.emoji}</button>`;
      }
      gridEl.innerHTML = html;

      gridEl.querySelectorAll('.count-item-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (btn.classList.contains('counted')) return;
          counted++;
          btn.classList.add('counted');
          const tag = document.createElement('span');
          tag.className = 'count-item-num';
          tag.textContent = counted;
          btn.appendChild(tag);
          badgeEl.textContent = counted + ' / ' + targetTotal;
          RL.playPop(counted);
          RL.speak(NUM_WORDS[counted] || String(counted));

          if (counted >= targetTotal) {
            const word = targetTotal === 1 ? currentItem.singular : currentItem.plural;
            setTimeout(() => {
              RL.playCelebrate();
              RL.launchConfetti(45);
              RL.speak(`Muito bem! São ${targetTotal} ${word}!`);
              RL.bounceGuide('count-guide', `🎉 São ${targetTotal} ${word}!`);
            }, 350);
            setTimeout(() => { if (RL.state.view === 'count') nextRound(); }, 2100);
          }
        });
      });
    }

    RL.registerGame({
      id: 'count',
      cat: 'logic',
      cardClass: 'count',
      avatar: 'lily',
      emoji: '🔢',
      title: 'Contando 1, 2, 3',
      desc: 'Toque nos bichinhos e frutinhas contando bem devagar',
      openSpeak: 'Vamos contar juntos!',
      buildView(sec) {
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="count-guide" class="character-guide">
                <img src="${RL.lilyAvatarSrc}" alt="Lily">
                <span class="guide-text">Toque em cada figura para contar!</span>
              </div>
              <div class="stage-tools">
                <button id="btn-count-next" class="tool-pill">🔄 Outro</button>
              </div>
            </div>
            <div class="canvas-card">
              <div class="count-stage">
                <div id="count-badge" class="count-number-badge">0</div>
                <div id="count-grid" class="count-grid"></div>
              </div>
            </div>
          </div>
        `;
        gridEl = sec.querySelector('#count-grid');
        badgeEl = sec.querySelector('#count-badge');
        sec.querySelector('#btn-count-next').addEventListener('click', () => {
          RL.playPop(2);
          nextRound();
        });
      },
      onOpen: nextRound
    });
  })();

  /* -------------------------------------------------------
     3. GRANDE E PEQUENO (sizes)
  ------------------------------------------------------- */
  (function initSizesModule() {
    const PAIRS = [
      { big: '🐘', small: '🐭', bigName: 'Elefante grande', smallName: 'Ratinho pequeno' },
      { big: '🍎', small: '🍎', bigName: 'Maçã grande', smallName: 'Maçã pequena' },
      { big: '🦕', small: '🐢', bigName: 'Dinossauro grande', smallName: 'Tartaruga pequena' },
      { big: '⭐', small: '⭐', bigName: 'Estrela grande', smallName: 'Estrela pequena' },
      { big: '🚌', small: '🚗', bigName: 'Ônibus grande', smallName: 'Carrinho pequeno' },
      { big: '🐳', small: '🐠', bigName: 'Baleia grande', smallName: 'Peixinho pequeno' }
    ];

    let stageEl, askBig = true, pairIdx = 0, bigOnLeft = true, score = 0;

    function nextRound() {
      if (!stageEl) return;
      pairIdx = (pairIdx + 1) % PAIRS.length;
      askBig = Math.random() > 0.5;
      bigOnLeft = Math.random() > 0.5;
      const pair = PAIRS[pairIdx];
      const question = askBig ? 'Qual é o GRANDE?' : 'Qual é o PEQUENO?';

      RL.bounceGuide('sizes-guide', question);
      RL.speak(question);

      const leftIsBig = bigOnLeft;
      const cards = [
        {
          isBig: leftIsBig,
          emoji: leftIsBig ? pair.big : pair.small,
          label: leftIsBig ? pair.bigName : pair.smallName,
          fontPx: leftIsBig ? 104 : 46
        },
        {
          isBig: !leftIsBig,
          emoji: !leftIsBig ? pair.big : pair.small,
          label: !leftIsBig ? pair.bigName : pair.smallName,
          fontPx: !leftIsBig ? 104 : 46
        }
      ];

      stageEl.innerHTML = `
        <div class="sounds-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));max-width:640px;">
          ${cards.map((c, idx) => `
            <button class="word-card" data-size-idx="${idx}" data-is-big="${c.isBig}" style="--w-bg:#FFFFFF;--w-border:#D3E6FC;--w-shadow:#B0CDF0;">
              <span class="word-emoji" style="font-size:${c.fontPx}px;">${c.emoji}</span>
              <span class="word-label">${c.isBig ? 'Grande' : 'Pequeno'}</span>
            </button>
          `).join('')}
        </div>
      `;

      stageEl.querySelectorAll('.word-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          const isBig = btn.getAttribute('data-is-big') === 'true';
          const ok = isBig === askBig;
          if (ok) {
            score++;
            document.getElementById('sizes-score').textContent = score;
            btn.classList.add('speaking');
            RL.playCelebrate();
            RL.launchConfetti(40);
            RL.speak('Isso mesmo! ' + (askBig ? 'O grande!' : 'O pequeno!'));
            RL.bounceGuide('sizes-guide', '🎉 Acertou!');
            setTimeout(() => { if (RL.state.view === 'sizes') nextRound(); }, 1400);
          } else {
            RL.playTone(280, 0.14, 'sine', 0.08);
            const targetBtn = stageEl.querySelector(`[data-is-big="${askBig}"]`);
            if (targetBtn) targetBtn.classList.add('hint-card');
            RL.speak('Esse é o ' + (isBig ? 'grande' : 'pequeno') + '! Onde está o ' + (askBig ? 'grande' : 'pequeno') + '?');
          }
        });
      });
    }

    RL.registerGame({
      id: 'sizes',
      cat: 'logic',
      cardClass: 'sizes',
      avatar: 'rick',
      emoji: '🐘',
      title: 'Grande e Pequeno',
      desc: 'Compare tamanhos e toque no grande ou no pequeno',
      buildView(sec) {
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="sizes-guide" class="character-guide">
                <img src="${RL.rickAvatarSrc}" alt="Rick">
                <span class="guide-text">Qual é o grande? Qual é o pequeno?</span>
              </div>
              <div class="stage-tools">
                <div class="score-pill">⭐ <span id="sizes-score">0</span></div>
              </div>
            </div>
            <div class="canvas-card">
              <div id="sizes-stage" class="sounds-stage"></div>
            </div>
          </div>
        `;
        stageEl = sec.querySelector('#sizes-stage');
      },
      onOpen: nextRound
    });
  })();

  /* -------------------------------------------------------
     4. QUEBRA-CABECA BABY (jigsaw)
  ------------------------------------------------------- */
  (function initJigsawModule() {
    const PUZZLES = [
      { emoji: '🚀', name: 'Foguete', bg: '#E7E4FF', border: '#8E6CE8' },
      { emoji: '🏠', name: 'Casinha', bg: '#FFF1DF', border: '#F6B93B' },
      { emoji: '🍦', name: 'Sorvete', bg: '#FFEAF3', border: '#E0488A' },
      { emoji: '🚗', name: 'Carrinho', bg: '#E3F7EB', border: '#2EB872' },
      { emoji: '🦋', name: 'Borboleta', bg: '#E2F6FF', border: '#26A6D1' }
    ];

    let canvas, ctx, puzzleIdx = 0, pieces = [], dragging = null, offset = { x: 0, y: 0 }, startPt = { x: 0, y: 0, moved: false };

    function setupPuzzle() {
      if (!canvas) return;
      const w = canvas.width, h = canvas.height;
      const pz = PUZZLES[puzzleIdx % PUZZLES.length];
      const boxS = Math.min(180, Math.min(w, h) * 0.44);
      const tx = w * 0.5 - boxS * 0.5;
      const ty = h * 0.14;

      pieces = [
        {
          half: 'top',
          x: w * 0.25 - boxS * 0.5,
          y: h * 0.62,
          homeX: w * 0.25 - boxS * 0.5,
          homeY: h * 0.62,
          targetX: tx,
          targetY: ty,
          w: boxS,
          h: boxS * 0.5,
          placed: false
        },
        {
          half: 'bottom',
          x: w * 0.75 - boxS * 0.5,
          y: h * 0.62,
          homeX: w * 0.75 - boxS * 0.5,
          homeY: h * 0.62,
          targetX: tx,
          targetY: ty + boxS * 0.5,
          w: boxS,
          h: boxS * 0.5,
          placed: false
        }
      ];
      draw();
      RL.bounceGuide('jigsaw-guide', 'Monte: ' + pz.name + '! Toque ou arraste as 2 partes!');
    }

    function drawPieceEmoji(pz, p, drawX, drawY, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pz.bg;
      ctx.strokeStyle = pz.border;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(drawX, drawY, p.w, p.h, 14);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.rect(drawX + 2, drawY + 2, p.w - 4, p.h - 4);
      ctx.clip();

      const fullY = p.half === 'top' ? drawY + p.h : drawY;
      ctx.font = Math.round(p.w * 0.72) + 'px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pz.emoji, drawX + p.w * 0.5, fullY);
      ctx.restore();
    }

    function draw() {
      if (!canvas || !ctx) return;
      const w = canvas.width, h = canvas.height;
      const pz = PUZZLES[puzzleIdx % PUZZLES.length];
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = '#F7FBFF';
      ctx.fillRect(0, 0, w, h);

      // Moldura alvo
      const boxS = pieces[0] ? pieces[0].w : 160;
      const tx = w * 0.5 - boxS * 0.5, ty = h * 0.14;
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#C6DDF5';
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(tx, ty, boxS, boxS, 16);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.22;
      ctx.font = Math.round(boxS * 0.72) + 'px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pz.emoji, tx + boxS * 0.5, ty + boxS * 0.5);
      ctx.restore();

      pieces.forEach((p) => {
        drawPieceEmoji(pz, p, p.x, p.y, 1);
      });
    }

    function completePiece(p) {
      const pz = PUZZLES[puzzleIdx % PUZZLES.length];
      p.x = p.targetX;
      p.y = p.targetY;
      p.placed = true;
      RL.playPop(3);
      draw();
      if (pieces.every((x) => x.placed)) {
        RL.playCelebrate();
        RL.launchConfetti(55);
        RL.speak('Parabéns! Você montou ' + pz.name + '!');
        RL.bounceGuide('jigsaw-guide', `🎉 ${pz.emoji} ${pz.name} completo!`);
        setTimeout(() => {
          puzzleIdx++;
          if (RL.state.view === 'jigsaw') setupPuzzle();
        }, 1800);
      }
    }

    function resize() {
      const card = document.getElementById('jigsaw-card');
      if (!card || !canvas) return;
      const r = card.getBoundingClientRect();
      if (r.width < 10) return;
      canvas.width = Math.max(320, Math.floor(r.width));
      canvas.height = Math.max(250, Math.floor(r.height));
      setupPuzzle();
    }

    RL.registerGame({
      id: 'jigsaw',
      cat: 'logic',
      cardClass: 'jigsaw',
      avatar: 'lily',
      emoji: '🧩',
      title: 'Quebra-Cabeça Baby',
      desc: 'Junte as 2 metades para formar o desenho surpresa',
      openSpeak: 'Vamos montar o quebra-cabeça!',
      buildView(sec) {
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="jigsaw-guide" class="character-guide">
                <img src="${RL.lilyAvatarSrc}" alt="Lily">
                <span class="guide-text">Toque ou arraste as 2 metades!</span>
              </div>
              <div class="stage-tools">
                <button id="btn-jigsaw-next" class="tool-pill">🔄 Outro</button>
              </div>
            </div>
            <div class="canvas-card" id="jigsaw-card">
              <canvas id="jigsaw-canvas"></canvas>
            </div>
          </div>
        `;
        canvas = sec.querySelector('#jigsaw-canvas');
        ctx = canvas.getContext('2d');

        sec.querySelector('#btn-jigsaw-next').addEventListener('click', () => {
          puzzleIdx++;
          setupPuzzle();
          RL.playPop(2);
        });

        canvas.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          const pt = RL.getCanvasPt(canvas, e);
          startPt = { x: pt.x, y: pt.y, moved: false };
          for (let i = pieces.length - 1; i >= 0; i--) {
            const p = pieces[i];
            if (!p.placed && pt.x >= p.x - 10 && pt.x <= p.x + p.w + 10 && pt.y >= p.y - 10 && pt.y <= p.y + p.h + 10) {
              dragging = p;
              offset.x = p.x - pt.x;
              offset.y = p.y - pt.y;
              canvas.setPointerCapture(e.pointerId);
              RL.playPop(i);
              return;
            }
          }
        });

        canvas.addEventListener('pointermove', (e) => {
          if (!dragging) return;
          e.preventDefault();
          const pt = RL.getCanvasPt(canvas, e);
          if (Math.hypot(pt.x - startPt.x, pt.y - startPt.y) > 10) startPt.moved = true;
          dragging.x = pt.x + offset.x;
          dragging.y = pt.y + offset.y;
          draw();
        });

        function drop() {
          if (!dragging) return;
          const p = dragging;
          dragging = null;
          if (!startPt.moved || Math.hypot(p.x - p.targetX, p.y - p.targetY) < 95) {
            completePiece(p);
          } else {
            p.x = p.homeX;
            p.y = p.homeY;
            draw();
          }
        }
        canvas.addEventListener('pointerup', drop);
        canvas.addEventListener('pointercancel', drop);
      },
      onOpen: resize,
      onResize: resize
    });
  })();

  /* -------------------------------------------------------
     5. MEMORIA BABY (memory)
  ------------------------------------------------------- */
  (function initMemoryModule() {
    const POOL = [
      { emoji: '🐶', name: 'Cachorro' },
      { emoji: '🐱', name: 'Gato' },
      { emoji: '🍎', name: 'Maçã' },
      { emoji: '🍓', name: 'Morango' },
      { emoji: '🚗', name: 'Carrinho' },
      { emoji: '⭐', name: 'Estrela' },
      { emoji: '🦋', name: 'Borboleta' },
      { emoji: '🐥', name: 'Pintinho' }
    ];

    let gridEl, pairCount = 2, cards = [], flipped = [], lock = false;

    function newGame() {
      if (!gridEl) return;
      flipped = [];
      lock = false;
      const chosen = [...POOL].sort(() => Math.random() - 0.5).slice(0, pairCount);
      cards = [...chosen, ...chosen]
        .map((c, idx) => ({ ...c, uid: idx, matched: false }))
        .sort(() => Math.random() - 0.5);

      gridEl.className = 'memory-grid ' + (pairCount === 2 ? 'cols-2' : 'cols-3');
      gridEl.innerHTML = cards.map((c, idx) => `
        <button class="memory-card" data-mem-idx="${idx}" aria-label="Carta surpresa">
          <span class="mem-back">❓</span>
          <span class="mem-front">
            <span class="mem-emoji">${c.emoji}</span>
            <span class="mem-label">${c.name}</span>
          </span>
        </button>
      `).join('');

      RL.bounceGuide('memory-guide', 'Vire duas cartinhas e ache os pares!');
    }

    RL.registerGame({
      id: 'memory',
      cat: 'logic',
      cardClass: 'memory',
      avatar: 'rick',
      emoji: '🃏',
      title: 'Memória Baby',
      desc: 'Jogo da memória fácil com 4 ou 6 cartinhas grandes',
      openSpeak: 'Vamos achar os pares iguais!',
      buildView(sec) {
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="memory-guide" class="character-guide">
                <img src="${RL.rickAvatarSrc}" alt="Rick">
                <span class="guide-text">Toque em duas cartas para achar os pares!</span>
              </div>
              <div class="stage-tools">
                <div class="scene-switcher">
                  <button class="scene-btn active" data-mem-pairs="2">4️⃣</button>
                  <button class="scene-btn" data-mem-pairs="3">6️⃣</button>
                </div>
                <button id="btn-mem-reset" class="tool-pill">🔄 Novo</button>
              </div>
            </div>
            <div class="canvas-card">
              <div class="memory-stage">
                <div id="memory-grid" class="memory-grid cols-2"></div>
              </div>
            </div>
          </div>
        `;
        gridEl = sec.querySelector('#memory-grid');

        sec.querySelectorAll('[data-mem-pairs]').forEach((btn) => {
          btn.addEventListener('click', () => {
            sec.querySelectorAll('[data-mem-pairs]').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            pairCount = Number(btn.getAttribute('data-mem-pairs')) || 2;
            RL.playPop(2);
            newGame();
          });
        });

        sec.querySelector('#btn-mem-reset').addEventListener('click', () => {
          RL.playPop(2);
          newGame();
        });

        gridEl.addEventListener('click', (e) => {
          const btn = e.target.closest('.memory-card');
          if (!btn || lock) return;
          const idx = Number(btn.getAttribute('data-mem-idx'));
          const item = cards[idx];
          if (!item || item.matched || btn.classList.contains('flipped')) return;

          btn.classList.add('flipped');
          RL.playPop(idx);
          RL.speak(item.name);
          flipped.push({ idx, btn, item });

          if (flipped.length === 2) {
            const [a, b] = flipped;
            if (a.item.name === b.item.name) {
              a.item.matched = true;
              b.item.matched = true;
              a.btn.classList.add('matched');
              b.btn.classList.add('matched');
              flipped = [];
              RL.playPop(4, true);
              RL.bounceGuide('memory-guide', '🎉 Achou o par: ' + item.name + '!');
              if (cards.every((c) => c.matched)) {
                setTimeout(() => {
                  RL.playCelebrate();
                  RL.launchConfetti(55);
                  RL.speak('Parabéns! Você achou todos os pares!');
                }, 400);
                setTimeout(() => { if (RL.state.view === 'memory') newGame(); }, 2200);
              }
            } else {
              lock = true;
              setTimeout(() => {
                a.btn.classList.remove('flipped');
                b.btn.classList.remove('flipped');
                flipped = [];
                lock = false;
              }, 900);
            }
          }
        });
      },
      onOpen: newGame
    });
  })();

  /* -------------------------------------------------------
     6. CAMINHINHO MAGICO (trace)
  ------------------------------------------------------- */
  (function initTraceModule() {
    const PATHS = [
      { start: '🐝', end: '🌸', name: 'a Abelhinha até a Flor', shape: 'wave' },
      { start: '🚀', end: '🌙', name: 'o Foguete até a Lua', shape: 'arc' },
      { start: '🐶', end: '🦴', name: 'o Cachorrinho até o Ossinho', shape: 'line' },
      { start: '⛵', end: '🏝️', name: 'o Barquinho até a Ilha', shape: 'zig' }
    ];

    let canvas, ctx, pathIdx = 0, pts = [], reachedIdx = 0, drawing = false, done = false;

    function buildPoints() {
      if (!canvas) return;
      const w = canvas.width, h = canvas.height;
      const cfg = PATHS[pathIdx % PATHS.length];
      pts = [];
      reachedIdx = 0;
      done = false;

      const steps = 14;
      const x0 = w * 0.16, x1 = w * 0.84;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = x0 + (x1 - x0) * t;
        let y = h * 0.5;
        if (cfg.shape === 'wave') y = h * 0.5 + Math.sin(t * Math.PI * 2) * (h * 0.22);
        else if (cfg.shape === 'arc') y = h * 0.68 - Math.sin(t * Math.PI) * (h * 0.42);
        else if (cfg.shape === 'zig') y = h * 0.5 + (i % 4 < 2 ? -1 : 1) * Math.sin(t * Math.PI) * (h * 0.18);
        pts.push({ x, y });
      }
      draw();
      RL.bounceGuide('trace-guide', 'Leve ' + cfg.name + '!');
    }

    function draw() {
      if (!canvas || !ctx || !pts.length) return;
      const w = canvas.width, h = canvas.height;
      const cfg = PATHS[pathIdx % PATHS.length];
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = '#F5FAFF';
      ctx.fillRect(0, 0, w, h);

      // Trilha pontilhada base
      ctx.save();
      ctx.strokeStyle = '#C7DDF5';
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.setLineDash([4, 24]);
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
      ctx.restore();

      // Trilha colorida já percorrida
      if (reachedIdx > 0) {
        ctx.save();
        const grad = ctx.createLinearGradient(pts[0].x, 0, pts[pts.length - 1].x, 0);
        grad.addColorStop(0, '#FF6B8B');
        grad.addColorStop(0.5, '#F6B93B');
        grad.addColorStop(1, '#2EB872');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 24;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        for (let i = 0; i <= reachedIdx; i++) {
          if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
          else ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Ícones início (ou posição atual) e fim
      const cur = pts[reachedIdx];
      const end = pts[pts.length - 1];
      ctx.font = '56px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cfg.end, end.x, end.y);
      ctx.fillText(cfg.start, cur.x, cur.y);
    }

    function advanceTrace(pt) {
      if (done) return;
      for (let i = reachedIdx; i <= Math.min(pts.length - 1, reachedIdx + 3); i++) {
        if (Math.hypot(pt.x - pts[i].x, pt.y - pts[i].y) < 58 && i > reachedIdx) {
          reachedIdx = i;
          RL.playPop(i, true);
          draw();
          if (reachedIdx >= pts.length - 1) {
            done = true;
            RL.playCelebrate();
            RL.launchConfetti(55);
            RL.speak('Chegou! Muito bem!');
            RL.bounceGuide('trace-guide', '🎉 Chegou ao destino!');
            setTimeout(() => {
              pathIdx++;
              if (RL.state.view === 'trace') buildPoints();
            }, 1700);
          }
          break;
        }
      }
    }

    function resize() {
      const card = document.getElementById('trace-card');
      if (!card || !canvas) return;
      const r = card.getBoundingClientRect();
      if (r.width < 10) return;
      canvas.width = Math.max(320, Math.floor(r.width));
      canvas.height = Math.max(250, Math.floor(r.height));
      buildPoints();
    }

    RL.registerGame({
      id: 'trace',
      cat: 'art',
      cardClass: 'trace',
      avatar: 'lily',
      emoji: '✨',
      title: 'Caminhinho Mágico',
      desc: 'Passe o dedo na trilha colorida até chegar ao amigo',
      openSpeak: 'Siga o caminho pontilhado com o dedo!',
      buildView(sec) {
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="trace-guide" class="character-guide">
                <img src="${RL.lilyAvatarSrc}" alt="Lily">
                <span class="guide-text">Passe o dedo pelo caminho brilhante!</span>
              </div>
              <div class="stage-tools">
                <button id="btn-trace-next" class="tool-pill">🔄 Outro</button>
              </div>
            </div>
            <div class="canvas-card" id="trace-card">
              <canvas id="trace-canvas"></canvas>
            </div>
          </div>
        `;
        canvas = sec.querySelector('#trace-canvas');
        ctx = canvas.getContext('2d');

        sec.querySelector('#btn-trace-next').addEventListener('click', () => {
          pathIdx++;
          buildPoints();
          RL.playPop(2);
        });

        canvas.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          drawing = true;
          canvas.setPointerCapture(e.pointerId);
          advanceTrace(RL.getCanvasPt(canvas, e));
        });
        canvas.addEventListener('pointermove', (e) => {
          if (!drawing) return;
          e.preventDefault();
          advanceTrace(RL.getCanvasPt(canvas, e));
        });
        canvas.addEventListener('pointerup', () => { drawing = false; });
        canvas.addEventListener('pointercancel', () => { drawing = false; });
      },
      onOpen: resize,
      onResize: resize
    });
  })();
})();
