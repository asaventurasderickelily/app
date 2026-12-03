/* =========================================================
   JOGOS CRIATIVOS - MUNDO DE RICK & LILY (PACOTE B)
   5 jogos para 2-3 anos registrados via window.RL.registerGame
========================================================= */
(function () {
  const RL = window.RL;
  if (!RL) return;

  /* -------------------------------------------------------
     1. ALBUM DE ADESIVOS (stickers)
  ------------------------------------------------------- */
  (function initStickersModule() {
    const SCENES = {
      farm: {
        name: 'Fazendinha',
        skyTop: '#BDE8FF',
        skyBot: '#E8F7FF',
        ground: '#8CE08A',
        stickers: [
          { emoji: '🐮', name: 'Vaquinha' },
          { emoji: '🐷', name: 'Porquinho' },
          { emoji: '🐥', name: 'Pintinho' },
          { emoji: '🐑', name: 'Ovelhinha' },
          { emoji: '🚜', name: 'Trator' },
          { emoji: '🌻', name: 'Girassol' },
          { emoji: '☀️', name: 'Sol' },
          { emoji: '🌈', name: 'Arco-íris' }
        ]
      },
      space: {
        name: 'Espaço',
        skyTop: '#24305E',
        skyBot: '#46548C',
        ground: '#6A75A8',
        stickers: [
          { emoji: '🚀', name: 'Foguete' },
          { emoji: '🪐', name: 'Planeta' },
          { emoji: '⭐', name: 'Estrela' },
          { emoji: '🌙', name: 'Lua' },
          { emoji: '🛸', name: 'Disco voador' },
          { emoji: '👩‍🚀', name: 'Astronauta' },
          { emoji: '☄️', name: 'Cometa' },
          { emoji: '👽', name: 'Amiguinho do espaço' }
        ]
      },
      sea: {
        name: 'Fundo do Mar',
        skyTop: '#8BE3FA',
        skyBot: '#45B8E0',
        ground: '#F6D992',
        stickers: [
          { emoji: '🐳', name: 'Baleia' },
          { emoji: '🐠', name: 'Peixinho' },
          { emoji: '🐙', name: 'Polvinho' },
          { emoji: '🦀', name: 'Sirizinho' },
          { emoji: '🐢', name: 'Tartaruga' },
          { emoji: '🐚', name: 'Conchinha' },
          { emoji: '🪸', name: 'Coral' },
          { emoji: '🫧', name: 'Bolha' }
        ]
      },
      party: {
        name: 'Festinha',
        skyTop: '#FFE1EE',
        skyBot: '#FFF5FA',
        ground: '#FAD18E',
        stickers: [
          { emoji: '🎂', name: 'Bolo' },
          { emoji: '🎈', name: 'Balão' },
          { emoji: '🎁', name: 'Presente' },
          { emoji: '🎉', name: 'Confete' },
          { emoji: '🧁', name: 'Bolinho' },
          { emoji: '🍓', name: 'Morango' },
          { emoji: '⭐', name: 'Estrela' },
          { emoji: '🦋', name: 'Borboleta' }
        ]
      }
    };

    let canvas, ctx, trayEl;
    let sceneKey = 'farm';
    let placed = [];
    let selectedSticker = SCENES.farm.stickers[0];
    let draggingItem = null;
    let dragOffset = { x: 0, y: 0 };

    function renderTray() {
      if (!trayEl) return;
      const list = SCENES[sceneKey].stickers;
      if (!list.some((s) => s.emoji === selectedSticker.emoji)) {
        selectedSticker = list[0];
      }
      trayEl.innerHTML = list.map((s, idx) => `
        <button class="sticker-btn ${s.emoji === selectedSticker.emoji ? 'active' : ''}" data-st-idx="${idx}" aria-label="${s.name}">${s.emoji}</button>
      `).join('');
      trayEl.querySelectorAll('.sticker-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-st-idx')) || 0;
          selectedSticker = SCENES[sceneKey].stickers[i];
          renderTray();
          RL.playPop(i);
          RL.speak(selectedSticker.name);
          RL.bounceGuide('stickers-guide', 'Toque no cenário para colar: ' + selectedSticker.name + '!');
        });
      });
    }

    function drawScene() {
      if (!canvas || !ctx) return;
      const w = canvas.width, h = canvas.height;
      const cfg = SCENES[sceneKey];
      const grad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
      grad.addColorStop(0, cfg.skyTop);
      grad.addColorStop(1, cfg.skyBot);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      if (sceneKey === 'space') {
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        for (let i = 0; i < 24; i++) {
          const sx = ((i * 97) % 100) / 100 * w;
          const sy = ((i * 53) % 68) / 100 * h;
          ctx.beginPath();
          ctx.arc(sx, sy, (i % 3) + 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        [0.2, 0.75].forEach((cx, i) => {
          ctx.beginPath();
          ctx.arc(w * cx, h * (0.18 + i * 0.06), 28, 0, Math.PI * 2);
          ctx.arc(w * cx + 26, h * (0.18 + i * 0.06), 22, 0, Math.PI * 2);
          ctx.arc(w * cx - 24, h * (0.18 + i * 0.06), 20, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      ctx.fillStyle = cfg.ground;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.quadraticCurveTo(w * 0.5, h * 0.64, w, h * 0.72);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      placed.forEach((it) => {
        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.scale(it.scale || 1, it.scale || 1);
        ctx.font = '62px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.emoji, 0, 2);
        ctx.restore();
      });
    }

    function resize() {
      const card = document.getElementById('stickers-card');
      if (!card || !canvas) return;
      const r = card.getBoundingClientRect();
      if (r.width < 10) return;
      canvas.width = Math.max(320, Math.floor(r.width));
      canvas.height = Math.max(250, Math.floor(r.height));
      drawScene();
    }

    RL.registerGame({
      id: 'stickers',
      cat: 'art',
      cardClass: 'stickers',
      avatar: 'lily',
      emoji: '🏷️',
      title: 'Álbum de Adesivos',
      desc: 'Monte cenários mágicos colando bichinhos e figurinhas',
      openSpeak: 'Escolha uma figurinha e cole no álbum!',
      buildView(sec) {
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="stickers-guide" class="character-guide">
                <img src="${RL.lilyAvatarSrc}" alt="Lily">
                <span class="guide-text">Toque na tela para colar figurinhas!</span>
              </div>
              <div class="stage-tools">
                <div class="scene-switcher">
                  <button class="scene-btn active" data-st-scene="farm" aria-label="Fazendinha">🚜</button>
                  <button class="scene-btn" data-st-scene="space" aria-label="Espaço">🚀</button>
                  <button class="scene-btn" data-st-scene="sea" aria-label="Fundo do Mar">🐠</button>
                  <button class="scene-btn" data-st-scene="party" aria-label="Festinha">🎂</button>
                </div>
                <button id="btn-st-undo" class="tool-pill" aria-label="Desfazer">↩️</button>
                <button id="btn-st-save" class="tool-pill celebrate" aria-label="Salvar álbum">✨</button>
                <button id="btn-st-clear" class="tool-pill" aria-label="Limpar álbum">🔄</button>
              </div>
            </div>
            <div class="canvas-card" id="stickers-card">
              <canvas id="stickers-canvas"></canvas>
            </div>
            <div class="sticker-tray" id="stickers-tray"></div>
          </div>
        `;

        canvas = sec.querySelector('#stickers-canvas');
        ctx = canvas.getContext('2d');
        trayEl = sec.querySelector('#stickers-tray');

        sec.querySelectorAll('[data-st-scene]').forEach((btn) => {
          btn.addEventListener('click', () => {
            sec.querySelectorAll('[data-st-scene]').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            sceneKey = btn.getAttribute('data-st-scene');
            renderTray();
            drawScene();
            RL.playPop(2);
            RL.speak(SCENES[sceneKey].name);
            RL.bounceGuide('stickers-guide', 'Cenário: ' + SCENES[sceneKey].name + '!');
          });
        });

        sec.querySelector('#btn-st-undo').addEventListener('click', () => {
          if (placed.length) {
            placed.pop();
            drawScene();
            RL.playPop(1);
          }
        });

        sec.querySelector('#btn-st-clear').addEventListener('click', () => {
          placed = [];
          drawScene();
          RL.playPop(3);
          RL.bounceGuide('stickers-guide', 'Álbum limpinho! Pode colar!');
        });

        sec.querySelector('#btn-st-save').addEventListener('click', () => {
          drawScene();
          RL.saveDataUrlToGallery(canvas.toDataURL('image/png'));
          RL.playCelebrate();
          RL.launchConfetti(55);
          RL.speak('Que álbum lindo! Salvo na galeria!');
          RL.bounceGuide('stickers-guide', 'Álbum salvo na Área dos Pais!');
        });

        canvas.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          const pt = RL.getCanvasPt(canvas, e);
          for (let i = placed.length - 1; i >= 0; i--) {
            if (Math.hypot(pt.x - placed[i].x, pt.y - placed[i].y) <= 38) {
              draggingItem = placed[i];
              dragOffset.x = draggingItem.x - pt.x;
              dragOffset.y = draggingItem.y - pt.y;
              canvas.setPointerCapture(e.pointerId);
              RL.playPop(i);
              return;
            }
          }
          const st = selectedSticker;
          const item = { emoji: st.emoji, name: st.name, x: pt.x, y: pt.y, scale: 1.25 };
          placed.push(item);
          RL.playPop(placed.length);
          RL.speak(st.name + '!');
          RL.bounceGuide('stickers-guide', st.emoji + ' ' + st.name + '!');
          drawScene();
          setTimeout(() => { item.scale = 1; drawScene(); }, 180);
        });

        canvas.addEventListener('pointermove', (e) => {
          if (!draggingItem) return;
          e.preventDefault();
          const pt = RL.getCanvasPt(canvas, e);
          draggingItem.x = pt.x + dragOffset.x;
          draggingItem.y = pt.y + dragOffset.y;
          drawScene();
        });

        canvas.addEventListener('pointerup', () => { draggingItem = null; });
        canvas.addEventListener('pointercancel', () => { draggingItem = null; });
      },
      onOpen() {
        renderTray();
        resize();
      },
      onResize: resize
    });
  })();

  /* -------------------------------------------------------
     2. BANHO DE ESPUMA (bath)
  ------------------------------------------------------- */
  (function initBathModule() {
    const PETS = {
      dog: { name: 'Cachorrinho', emoji: '🐶', bg: '#E3F6FF' },
      cat: { name: 'Gatinho', emoji: '🐱', bg: '#FFEAF4' },
      dino: { name: 'Dinossauro', emoji: '🦕', bg: '#E7F9E9' },
      duck: { name: 'Patinho', emoji: '🐥', bg: '#FFF7DF' }
    };

    let canvas, ctx, petKey = 'dog';
    let tool = 'soap'; // 'soap' | 'shower'
    let muds = [], bubbles = [], drops = [];
    let pointerDown = false, celebrated = false, raf = null;

    function resetBath() {
      if (!canvas) return;
      const w = canvas.width, h = canvas.height;
      celebrated = false;
      bubbles = [];
      drops = [];
      muds = [
        { dx: -44, dy: -22, r: 22, clean: 0 },
        { dx: 42, dy: -16, r: 20, clean: 0 },
        { dx: -16, dy: 30, r: 24, clean: 0 },
        { dx: 34, dy: 34, r: 19, clean: 0 },
        { dx: 0, dy: -46, r: 18, clean: 0 }
      ].map((m) => ({ ...m, x: w * 0.5 + m.dx, y: h * 0.52 + m.dy }));
      tool = 'soap';
      syncToolBtns();
      RL.bounceGuide('bath-guide', 'Passe o sabão no ' + PETS[petKey].name.toLowerCase() + '!');
    }

    function syncToolBtns() {
      const sec = document.getElementById('view-bath');
      if (!sec) return;
      sec.querySelector('#btn-bath-soap').classList.toggle('active', tool === 'soap');
      sec.querySelector('#btn-bath-shower').classList.toggle('active', tool === 'shower');
    }

    function tick() {
      if (RL.state.view !== 'bath') { raf = null; return; }
      const w = canvas.width, h = canvas.height;
      const pet = PETS[petKey];
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = pet.bg;
      ctx.fillRect(0, 0, w, h);

      // Banheira
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#9ED8F5';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(w * 0.14, h * 0.56, w * 0.72, h * 0.34, 40);
      ctx.fill();
      ctx.stroke();

      // Bichinho grande
      ctx.save();
      const petSize = Math.min(160, Math.min(w, h) * 0.42);
      ctx.font = petSize + 'px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pet.emoji, w * 0.5, h * 0.48);
      ctx.restore();

      // Manchinhas de lama
      muds.forEach((m) => {
        if (m.clean >= 1) return;
        ctx.save();
        ctx.globalAlpha = 1 - m.clean;
        ctx.fillStyle = '#9C6B43';
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Espumas
      bubbles.forEach((b) => {
        b.y += b.vy || 0;
        ctx.save();
        ctx.globalAlpha = b.alpha;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#BEE8FF';
        ctx.stroke();
        ctx.restore();
      });

      // Gotinhas do chuveiro
      drops.forEach((d) => {
        d.y += d.vy;
        ctx.fillStyle = '#40BFFF';
        ctx.beginPath();
        ctx.arc(d.x, d.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
      drops = drops.filter((d) => d.y < h);

      raf = requestAnimationFrame(tick);
    }

    function applyBathAt(pt) {
      if (tool === 'soap') {
        bubbles.push({
          x: pt.x + (Math.random() - 0.5) * 26,
          y: pt.y + (Math.random() - 0.5) * 26,
          r: 14 + Math.random() * 14,
          alpha: 0.92
        });
        if (bubbles.length > 70) bubbles.shift();
        muds.forEach((m) => {
          if (Math.hypot(pt.x - m.x, pt.y - m.y) < 55 && m.clean < 1) {
            m.clean = Math.min(1, m.clean + 0.35);
          }
        });
        if (!celebrated && muds.every((m) => m.clean >= 1)) {
          celebrated = true;
          RL.playPop(4);
          RL.speak('Agora ligue o chuveirinho para enxaguar!');
          RL.bounceGuide('bath-guide', 'Quanta espuma! Toque no 🚿 para enxaguar!');
        }
      } else {
        for (let i = 0; i < 4; i++) {
          drops.push({ x: pt.x + (Math.random() - 0.5) * 60, y: pt.y - 20, vy: 5 + Math.random() * 4 });
        }
        bubbles = bubbles.filter((b) => Math.hypot(pt.x - b.x, pt.y - b.y) > 58);
        if (bubbles.length <= 4 && muds.every((m) => m.clean >= 1)) {
          bubbles = [];
          RL.playCelebrate();
          RL.launchConfetti(55);
          RL.speak('Limpinho e cheiroso! Parabéns!');
          RL.bounceGuide('bath-guide', '✨ Que bichinho cheiroso!');
          setTimeout(() => { if (RL.state.view === 'bath') resetBath(); }, 1800);
        }
      }
    }

    function resize() {
      const card = document.getElementById('bath-card');
      if (!card || !canvas) return;
      const r = card.getBoundingClientRect();
      if (r.width < 10) return;
      canvas.width = Math.max(320, Math.floor(r.width));
      canvas.height = Math.max(250, Math.floor(r.height));
      resetBath();
    }

    RL.registerGame({
      id: 'bath',
      cat: 'pets',
      cardClass: 'bath',
      avatar: 'rick',
      emoji: '🛁',
      title: 'Banho de Espuma',
      desc: 'Ensaboe e dê banho no bichinho até ficar cheiroso',
      openSpeak: 'Vamos dar banho de espuma no bichinho!',
      buildView(sec) {
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="bath-guide" class="character-guide">
                <img src="${RL.rickAvatarSrc}" alt="Rick">
                <span class="guide-text">Passe o sabonete para fazer espuma!</span>
              </div>
              <div class="stage-tools">
                <div class="scene-switcher">
                  <button class="scene-btn active" data-bath-pet="dog" aria-label="Cachorro">🐶</button>
                  <button class="scene-btn" data-bath-pet="cat" aria-label="Gato">🐱</button>
                  <button class="scene-btn" data-bath-pet="dino" aria-label="Dino">🦕</button>
                  <button class="scene-btn" data-bath-pet="duck" aria-label="Patinho">🐥</button>
                </div>
                <button id="btn-bath-soap" class="tool-pill active">🫧 Sabão</button>
                <button id="btn-bath-shower" class="tool-pill">🚿 Chuveiro</button>
                <button id="btn-bath-reset" class="tool-pill">🔄</button>
              </div>
            </div>
            <div class="canvas-card" id="bath-card">
              <canvas id="bath-canvas"></canvas>
            </div>
          </div>
        `;
        canvas = sec.querySelector('#bath-canvas');
        ctx = canvas.getContext('2d');

        sec.querySelectorAll('[data-bath-pet]').forEach((btn) => {
          btn.addEventListener('click', () => {
            sec.querySelectorAll('[data-bath-pet]').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            petKey = btn.getAttribute('data-bath-pet');
            RL.playPop(2);
            RL.speak(PETS[petKey].name);
            resetBath();
          });
        });

        sec.querySelector('#btn-bath-soap').addEventListener('click', () => {
          tool = 'soap';
          syncToolBtns();
          RL.playPop(1);
          RL.speak('Sabonete!');
        });

        sec.querySelector('#btn-bath-shower').addEventListener('click', () => {
          tool = 'shower';
          syncToolBtns();
          RL.playPop(4);
          RL.speak('Chuveirinho!');
          const w = canvas.width, h = canvas.height;
          for (let i = 0; i < 18; i++) {
            drops.push({ x: w * (0.3 + Math.random() * 0.4), y: h * 0.15, vy: 5 + Math.random() * 4 });
          }
          if (bubbles.length > 0 && muds.every((m) => m.clean >= 1)) {
            bubbles = [];
            RL.playCelebrate();
            RL.launchConfetti(55);
            RL.speak('Limpinho e cheiroso! Parabéns!');
            RL.bounceGuide('bath-guide', '✨ Que bichinho cheiroso!');
            setTimeout(() => { if (RL.state.view === 'bath') resetBath(); }, 1800);
          }
        });

        sec.querySelector('#btn-bath-reset').addEventListener('click', () => {
          RL.playPop(2);
          resetBath();
        });

        canvas.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          pointerDown = true;
          canvas.setPointerCapture(e.pointerId);
          applyBathAt(RL.getCanvasPt(canvas, e));
          RL.playPop(Math.floor(Math.random() * 5));
        });
        canvas.addEventListener('pointermove', (e) => {
          if (!pointerDown) return;
          e.preventDefault();
          applyBathAt(RL.getCanvasPt(canvas, e));
        });
        canvas.addEventListener('pointerup', () => { pointerDown = false; });
        canvas.addEventListener('pointercancel', () => { pointerDown = false; });
      },
      onOpen() {
        resize();
        if (!raf) tick();
      },
      onResize: resize
    });
  })();

  /* -------------------------------------------------------
     3. VISTA O AMIGUINHO (dress)
  ------------------------------------------------------- */
  (function initDressModule() {
    const HATS = ['', '🧢', '👑', '🎀', '🎩', '🌸'];
    const GLASSES = ['', '🕶️', '🤓', '🌟'];
    const SHIRT_COLORS = ['#26A6D1', '#E0488A', '#F6B93B', '#2EB872', '#8E6CE8'];
    const CHARS = [
      { name: 'Rick', emoji: '🧒🏻', shirt: 0 },
      { name: 'Lily', emoji: '👧🏻', shirt: 1 },
      { name: 'Ursinho', emoji: '🧸', shirt: 2 }
    ];

    let canvas, ctx;
    let charIdx = 0, hatIdx = 1, glassIdx = 0, shirtIdx = 0;

    function drawDressScene() {
      if (!canvas || !ctx) return;
      const w = canvas.width, h = canvas.height;
      const ch = CHARS[charIdx];

      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#FFF5E1');
      grad.addColorStop(1, '#E7F5FF');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Tapetinho
      ctx.fillStyle = '#FFE3EE';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.85, 110, 26, 0, 0, Math.PI * 2);
      ctx.fill();

      // Camiseta / corpinho
      const cx = w * 0.5, cy = h * 0.62;
      ctx.fillStyle = SHIRT_COLORS[shirtIdx];
      ctx.beginPath();
      ctx.roundRect(cx - 58, cy - 34, 116, 100, 32);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      // Estampa no peito
      ctx.font = '34px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⭐', cx, cy + 16);

      // Rosto grande
      ctx.font = '106px serif';
      ctx.fillText(ch.emoji, cx, h * 0.36);

      // Óculos
      if (GLASSES[glassIdx]) {
        ctx.font = '48px serif';
        ctx.fillText(GLASSES[glassIdx], cx, h * 0.36);
      }

      // Chapéu
      if (HATS[hatIdx]) {
        ctx.font = '58px serif';
        ctx.fillText(HATS[hatIdx], cx, h * 0.17);
      }
    }

    function resize() {
      const card = document.getElementById('dress-card');
      if (!card || !canvas) return;
      const r = card.getBoundingClientRect();
      if (r.width < 10) return;
      canvas.width = Math.max(320, Math.floor(r.width));
      canvas.height = Math.max(230, Math.floor(r.height));
      drawDressScene();
    }

    RL.registerGame({
      id: 'dress',
      cat: 'art',
      cardClass: 'dress',
      avatar: 'lily',
      emoji: '👕',
      title: 'Vista o Amiguinho',
      desc: 'Troque chapéu, óculos e roupinhas coloridas',
      openSpeak: 'Vamos escolher uma roupa bem bonita!',
      buildView(sec) {
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="dress-guide" class="character-guide">
                <img src="${RL.lilyAvatarSrc}" alt="Lily">
                <span class="guide-text">Toque nos botões para trocar o visual!</span>
              </div>
              <div class="stage-tools">
                <button id="btn-dress-photo" class="tool-pill celebrate">📸 Foto!</button>
              </div>
            </div>
            <div class="canvas-card" id="dress-card">
              <canvas id="dress-canvas"></canvas>
            </div>
            <div class="action-bar">
              <button class="big-choice-btn" id="btn-dress-char">🧒 Amigo</button>
              <button class="big-choice-btn" id="btn-dress-hat">👑 Chapéu</button>
              <button class="big-choice-btn" id="btn-dress-glass">🕶️ Óculos</button>
              <button class="big-choice-btn primary" id="btn-dress-shirt">👕 Roupa</button>
            </div>
          </div>
        `;
        canvas = sec.querySelector('#dress-canvas');
        ctx = canvas.getContext('2d');

        sec.querySelector('#btn-dress-char').addEventListener('click', () => {
          charIdx = (charIdx + 1) % CHARS.length;
          shirtIdx = CHARS[charIdx].shirt;
          drawDressScene();
          RL.playPop(1);
          RL.speak(CHARS[charIdx].name);
          RL.bounceGuide('dress-guide', 'Agora é: ' + CHARS[charIdx].name + '!');
        });

        sec.querySelector('#btn-dress-hat').addEventListener('click', () => {
          hatIdx = (hatIdx + 1) % HATS.length;
          drawDressScene();
          RL.playPop(2);
          RL.speak(HATS[hatIdx] ? 'Chapéu novo!' : 'Sem chapéu!');
          RL.bounceGuide('dress-guide', HATS[hatIdx] ? 'Chapéu: ' + HATS[hatIdx] : 'Sem chapéu!');
        });

        sec.querySelector('#btn-dress-glass').addEventListener('click', () => {
          glassIdx = (glassIdx + 1) % GLASSES.length;
          drawDressScene();
          RL.playPop(3);
          RL.speak(GLASSES[glassIdx] ? 'Óculos legal!' : 'Sem óculos!');
          RL.bounceGuide('dress-guide', GLASSES[glassIdx] ? 'Óculos estiloso!' : 'Sem óculos!');
        });

        sec.querySelector('#btn-dress-shirt').addEventListener('click', () => {
          shirtIdx = (shirtIdx + 1) % SHIRT_COLORS.length;
          drawDressScene();
          RL.playPop(4);
          RL.speak('Roupinha nova!');
          RL.bounceGuide('dress-guide', 'Que look bonito!');
        });

        sec.querySelector('#btn-dress-photo').addEventListener('click', () => {
          drawDressScene();
          RL.saveDataUrlToGallery(canvas.toDataURL('image/png'));
          RL.playCelebrate();
          RL.launchConfetti(55);
          RL.speak('Xis! Foto salva!');
          RL.bounceGuide('dress-guide', '📸 Ficou lindo! Salvo na galeria!');
        });
      },
      onOpen: resize,
      onResize: resize
    });
  })();

  /* -------------------------------------------------------
     4. FABRICA DE SORVETE (icecream)
  ------------------------------------------------------- */
  (function initIcecreamModule() {
    const FLAVORS = [
      { name: 'Morango', color: '#FF7EA8' },
      { name: 'Chocolate', color: '#8B5A3C' },
      { name: 'Baunilha', color: '#FFF2C6' },
      { name: 'Limão', color: '#A5E887' },
      { name: 'Mirtilo', color: '#8FB8FF' }
    ];
    let canvas, ctx, scoops = [], hasCherry = false, hasSprinkles = false;

    function drawIcecream() {
      if (!canvas || !ctx) return;
      const w = canvas.width, h = canvas.height;
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#FFF1F7');
      grad.addColorStop(1, '#F2FAFF');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5, baseY = h * 0.62;
      // Casquinha
      ctx.fillStyle = '#F2B872';
      ctx.strokeStyle = '#C98A42';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 46, baseY);
      ctx.lineTo(cx + 46, baseY);
      ctx.lineTo(cx, baseY + 115);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Bolas empilhadas
      scoops.forEach((sc, i) => {
        const sy = baseY - 22 - i * 54;
        ctx.beginPath();
        ctx.arc(cx, sy, 46, 0, Math.PI * 2);
        ctx.fillStyle = sc.color;
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();

        if (hasSprinkles) {
          const cols = ['#E63946', '#26A6D1', '#F6B93B', '#2EB872'];
          for (let k = 0; k < 6; k++) {
            ctx.fillStyle = cols[(k + i) % cols.length];
            ctx.fillRect(cx - 22 + k * 8, sy - 10 + (k % 3) * 8, 6, 4);
          }
        }
      });

      if (hasCherry && scoops.length > 0) {
        const topY = baseY - 22 - (scoops.length - 1) * 54 - 48;
        ctx.font = '38px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🍒', cx, topY);
      }
    }

    function resize() {
      const card = document.getElementById('icecream-card');
      if (!card || !canvas) return;
      const r = card.getBoundingClientRect();
      if (r.width < 10) return;
      canvas.width = Math.max(320, Math.floor(r.width));
      canvas.height = Math.max(230, Math.floor(r.height));
      drawIcecream();
    }

    RL.registerGame({
      id: 'icecream',
      cat: 'pets',
      cardClass: 'icecream',
      avatar: 'lily',
      emoji: '🍦',
      title: 'Fábrica de Sorvete',
      desc: 'Monte casquinhas deliciosas com bolas coloridas e cereja',
      openSpeak: 'Vamos montar um sorvete bem gostoso!',
      buildView(sec) {
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="icecream-guide" class="character-guide">
                <img src="${RL.lilyAvatarSrc}" alt="Lily">
                <span class="guide-text">Escolha os sabores do seu sorvete!</span>
              </div>
              <div class="stage-tools">
                <button id="btn-ic-reset" class="tool-pill">🔄 Novo</button>
              </div>
            </div>
            <div class="canvas-card" id="icecream-card">
              <canvas id="icecream-canvas"></canvas>
            </div>
            <div class="action-bar" id="ic-bar">
              <button class="big-choice-btn" data-flavor="0">🍓 Morango</button>
              <button class="big-choice-btn" data-flavor="1">🍫 Chocolate</button>
              <button class="big-choice-btn" data-flavor="2">🍦 Baunilha</button>
              <button class="big-choice-btn" data-flavor="3">🍋 Limão</button>
              <button class="big-choice-btn" id="btn-ic-cherry">🍒 Cereja</button>
              <button class="big-choice-btn primary" id="btn-ic-eat">😋 Comer!</button>
            </div>
          </div>
        `;
        canvas = sec.querySelector('#icecream-canvas');
        ctx = canvas.getContext('2d');

        sec.querySelectorAll('[data-flavor]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const fl = FLAVORS[Number(btn.getAttribute('data-flavor'))];
            if (scoops.length >= 3) scoops.shift();
            scoops.push(fl);
            hasSprinkles = true;
            drawIcecream();
            RL.playPop(scoops.length + 1);
            RL.speak('Bola de ' + fl.name + '!');
            RL.bounceGuide('icecream-guide', 'Sorvete de ' + fl.name + '!');
          });
        });

        sec.querySelector('#btn-ic-cherry').addEventListener('click', () => {
          if (!scoops.length) scoops.push(FLAVORS[0]);
          hasCherry = !hasCherry;
          drawIcecream();
          RL.playPop(4);
          RL.speak(hasCherry ? 'Cereja no topo!' : 'Sem cereja!');
        });

        sec.querySelector('#btn-ic-eat').addEventListener('click', () => {
          if (!scoops.length) {
            RL.speak('Coloque uma bola primeiro!');
            return;
          }
          RL.playCelebrate();
          RL.launchConfetti(50);
          RL.speak('Nham nham! Que sorvete delicioso!');
          RL.bounceGuide('icecream-guide', '😋 Nham nham! Que delícia!');
          scoops = [];
          hasCherry = false;
          hasSprinkles = false;
          setTimeout(() => { drawIcecream(); }, 600);
        });

        sec.querySelector('#btn-ic-reset').addEventListener('click', () => {
          scoops = [];
          hasCherry = false;
          hasSprinkles = false;
          drawIcecream();
          RL.playPop(2);
        });
      },
      onOpen() {
        if (!scoops.length) scoops = [FLAVORS[0]];
        resize();
      },
      onResize: resize
    });
  })();

  /* -------------------------------------------------------
     5. DE QUEM E ESSE SOM? (sounds)
  ------------------------------------------------------- */
  (function initSoundsModule() {
    const BANK = [
      { emoji: '🐮', name: 'Vaca', sound: 'Muuu!', notes: [220, 196, 174] },
      { emoji: '🐱', name: 'Gato', sound: 'Miau!', notes: [587, 784, 523] },
      { emoji: '🐶', name: 'Cachorro', sound: 'Au au!', notes: [392, 523] },
      { emoji: '🐥', name: 'Pintinho', sound: 'Piu piu!', notes: [880, 1046, 880] },
      { emoji: '🐸', name: 'Sapo', sound: 'Coax coax!', notes: [261, 349, 261] },
      { emoji: '🦁', name: 'Leão', sound: 'Roooar!', notes: [165, 196, 146] },
      { emoji: '🚗', name: 'Carrinho', sound: 'Bi bi!', notes: [523, 523] },
      { emoji: '🚂', name: 'Trenzinho', sound: 'Piuííí!', notes: [659, 784, 659] },
      { emoji: '🔔', name: 'Sino', sound: 'Blém blém!', notes: [784, 987, 784] }
    ];

    let gridEl, choices = [], targetIdx = 0, score = 0;

    function playCurrentSound() {
      const t = choices[targetIdx];
      if (!t) return;
      t.notes.forEach((f, i) => RL.playTone(f, 0.22, 'triangle', 0.16, i * 0.14));
      RL.speak(t.sound + ' Quem faz ' + t.sound + '?');
      RL.bounceGuide('sounds-guide', 'Escute: "' + t.sound + '"! Quem é?');
    }

    function nextRound() {
      if (!gridEl) return;
      const pool = [...BANK].sort(() => Math.random() - 0.5).slice(0, 3);
      choices = pool;
      targetIdx = Math.floor(Math.random() * 3);
      gridEl.innerHTML = choices.map((it, i) => `
        <button class="word-card" data-snd-idx="${i}" style="--w-bg:#FFFFFF;--w-border:#BBEAF0;--w-shadow:#9AD7E0;">
          <span class="word-emoji">${it.emoji}</span>
          <span class="word-label">${it.name}</span>
        </button>
      `).join('');
      setTimeout(playCurrentSound, 250);
    }

    RL.registerGame({
      id: 'sounds',
      cat: 'music',
      cardClass: 'sounds',
      avatar: 'rick',
      emoji: '🔊',
      title: 'De Quem é Esse Som?',
      desc: 'Escute o som divertido e toque no bichinho certo',
      buildView(sec) {
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="sounds-guide" class="character-guide">
                <img src="${RL.rickAvatarSrc}" alt="Rick">
                <span class="guide-text">Ouça o som e descubra quem é!</span>
              </div>
              <div class="stage-tools">
                <div class="score-pill">⭐ <span id="sounds-score">0</span></div>
              </div>
            </div>
            <div class="canvas-card">
              <div class="sounds-stage">
                <button id="btn-sounds-play" class="sound-play-btn">🔊 Ouvir de Novo</button>
                <div id="sounds-grid" class="sounds-grid"></div>
              </div>
            </div>
          </div>
        `;
        gridEl = sec.querySelector('#sounds-grid');
        sec.querySelector('#btn-sounds-play').addEventListener('click', playCurrentSound);

        gridEl.addEventListener('click', (e) => {
          const card = e.target.closest('.word-card');
          if (!card) return;
          const idx = Number(card.getAttribute('data-snd-idx'));
          const picked = choices[idx];
          if (idx === targetIdx) {
            score++;
            sec.querySelector('#sounds-score').textContent = score;
            card.classList.add('speaking');
            RL.playCelebrate();
            RL.launchConfetti(40);
            RL.speak('Isso mesmo! ' + picked.name + '! ' + picked.sound);
            RL.bounceGuide('sounds-guide', '🎉 Acertou! ' + picked.emoji + ' ' + picked.name + '!');
            setTimeout(() => { if (RL.state.view === 'sounds') nextRound(); }, 1500);
          } else {
            RL.playTone(280, 0.14, 'sine', 0.08);
            const targetCard = gridEl.querySelector(`[data-snd-idx="${targetIdx}"]`);
            if (targetCard) targetCard.classList.add('hint-card');
            RL.speak('Esse é ' + picked.name + '! Vamos tentar o outro!');
          }
        });
      },
      onOpen: nextRound
    });
  })();
})();
