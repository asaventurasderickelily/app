/* =========================================================
   DESCOBERTAS E ROTINA - MUNDO DE RICK & LILY (PACOTE F)
   4 novos jogos educativos para 2-3 anos via window.RL.registerGame
========================================================= */
(function () {
  const RL = window.RL;
  if (!RL) return;

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  /* -------------------------------------------------------
     1. QUAL E A SOMBRA? (shadows)
  ------------------------------------------------------- */
  (function initShadowsModule() {
    const ITEMS = [
      { id: 'dog', category: 'Animais', emoji: '🐶', name: 'Cachorro', speak: 'É o cachorrinho!' },
      { id: 'cat', category: 'Animais', emoji: '🐱', name: 'Gatinho', speak: 'É o gatinho!' },
      { id: 'lion', category: 'Animais', emoji: '🦁', name: 'Leão', speak: 'É o leãozinho!' },
      { id: 'elephant', category: 'Animais', emoji: '🐘', name: 'Elefante', speak: 'É o elefante!' },
      { id: 'apple', category: 'Frutas', emoji: '🍎', name: 'Maçã', speak: 'É a maçã vermelha!' },
      { id: 'banana', category: 'Frutas', emoji: '🍌', name: 'Banana', speak: 'É a banana amarela!' },
      { id: 'strawberry', category: 'Frutas', emoji: '🍓', name: 'Morango', speak: 'É o morango docinho!' },
      { id: 'watermelon', category: 'Frutas', emoji: '🍉', name: 'Melancia', speak: 'É a melancia!' },
      { id: 'car', category: 'Transportes', emoji: '🚗', name: 'Carrinho', speak: 'É o carrinho!' },
      { id: 'plane', category: 'Transportes', emoji: '✈️', name: 'Avião', speak: 'É o aviãozinho!' },
      { id: 'train', category: 'Transportes', emoji: '🚂', name: 'Trenzinho', speak: 'É o trenzinho!' },
      { id: 'boat', category: 'Transportes', emoji: '⛵', name: 'Barquinho', speak: 'É o barquinho!' }
    ];

    let score = 0;
    let current = null;
    let choices = [];
    let revealed = false;
    let roundToken = 0;
    let lastId = null;

    function pickRound() {
      const pool = ITEMS.filter((it) => it.id !== lastId);
      current = pool[Math.floor(Math.random() * pool.length)] || ITEMS[0];
      lastId = current.id;

      const sameCat = shuffle(ITEMS.filter((it) => it.id !== current.id && it.category === current.category));
      const others = shuffle(ITEMS.filter((it) => it.id !== current.id && it.category !== current.category));
      const distractors = [];
      if (sameCat.length) distractors.push(sameCat[0]);
      for (let i = 0; i < others.length && distractors.length < 2; i++) {
        distractors.push(others[i]);
      }
      choices = shuffle([current, ...distractors]);
      revealed = false;
      roundToken++;
    }

    function updateScore(sec) {
      const el = sec.querySelector('#shadows-score');
      if (el) el.textContent = String(score);
    }

    function renderRound(sec) {
      const box = sec.querySelector('#shadow-silhouette-box');
      const emojiEl = sec.querySelector('#shadow-emoji');
      const labelEl = sec.querySelector('#shadow-label');
      const catEl = sec.querySelector('#shadow-category');
      const choicesWrap = sec.querySelector('#shadow-choices');
      if (!box || !emojiEl || !choicesWrap || !current) return;

      box.classList.toggle('is-revealed', revealed);
      emojiEl.textContent = current.emoji;
      emojiEl.style.filter = revealed ? 'none' : 'brightness(0) opacity(0.82)';
      emojiEl.style.transform = revealed ? 'scale(1.12)' : 'scale(1)';

      if (catEl) catEl.textContent = current.category;
      if (labelEl) labelEl.textContent = revealed ? current.name : 'Qual figura combina?';

      choicesWrap.innerHTML = '';
      choices.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'shadow-choice-btn';
        if (revealed && item.id === current.id) btn.classList.add('is-correct');
        btn.setAttribute('aria-label', item.name);
        btn.innerHTML = `
          <span class="shadow-choice-emoji">${item.emoji}</span>
          <span class="shadow-choice-name">${item.name}</span>
        `;
        btn.addEventListener('click', () => handleChoice(sec, item, btn));
        choicesWrap.appendChild(btn);
      });

      updateScore(sec);
    }

    function handleChoice(sec, item, btn) {
      if (revealed || !current) return;
      if (item.id !== current.id) {
        RL.playPop(1);
        btn.style.transform = 'scale(0.94)';
        setTimeout(() => { if (btn) btn.style.transform = ''; }, 180);
        RL.bounceGuide('shadows-guide', 'Quase lá! Olhe o formato com calma!');
        RL.speak('Quase lá! Tente outra figura!');
        return;
      }

      revealed = true;
      score++;
      const token = roundToken;
      renderRound(sec);

      RL.playPop(5, true);
      RL.bounceGuide('shadows-guide', current.speak);
      RL.speak(current.speak);

      if (score % 3 === 0) {
        RL.launchConfetti();
        RL.playCelebrate();
        if (typeof RL.addStar === 'function') RL.addStar(1);
      }

      setTimeout(() => {
        if (token !== roundToken || RL.state.view !== 'shadows') return;
        pickRound();
        renderRound(sec);
        RL.bounceGuide('shadows-guide', 'De quem é essa nova sombra?');
        RL.speak('De quem é essa sombra?');
      }, 1500);
    }

    RL.registerGame({
      id: 'shadows',
      cat: 'logic',
      cardClass: 'shadows',
      avatar: 'rick',
      emoji: '🐾',
      title: 'Qual é a Sombra?',
      desc: 'Descubra qual figura combina com a sombrinha mágica',
      openSpeak: 'De quem é essa sombra?',
      buildView(sec) {
        score = 0;
        lastId = null;
        pickRound();
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="shadows-guide" class="character-guide">
                <img src="${RL.rickAvatarSrc}" alt="Rick">
                <span class="guide-text">Toque na figura igual à sombrinha mágica!</span>
              </div>
              <div class="stage-tools">
                <div class="score-pill">🐾 <span id="shadows-score">0</span></div>
                <button type="button" class="adv-action-btn" id="shadows-next-btn">🔄 Próxima</button>
              </div>
            </div>
            <div class="adv-stage">
              <div class="shadow-silhouette-box" id="shadow-silhouette-box" aria-live="polite" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;position:relative;">
                <span class="shadow-category-pill" id="shadow-category" style="font-size:15px;font-weight:800;padding:4px 14px;border-radius:999px;background:rgba(255,255,255,0.85);color:#475569;"></span>
                <span class="shadow-emoji" id="shadow-emoji" style="font-size:clamp(84px,16vw,120px);line-height:1.1;display:inline-block;transition:filter 0.45s ease,transform 0.45s ease;user-select:none;"></span>
                <span class="shadow-label" id="shadow-label" style="font-size:20px;font-weight:900;color:#334155;"></span>
              </div>
              <div class="shadow-choices" id="shadow-choices" role="group" aria-label="Escolha a figura correta"></div>
            </div>
          </div>
        `;

        sec.querySelector('#shadows-next-btn').addEventListener('click', () => {
          RL.playPop(2);
          pickRound();
          renderRound(sec);
          RL.bounceGuide('shadows-guide', 'Nova sombrinha! Quem será?');
          RL.speak('De quem é essa sombra?');
        });

        renderRound(sec);
      },
      onOpen() {
        const sec = document.getElementById('view-shadows');
        if (sec) renderRound(sec);
      }
    });
  })();

  /* -------------------------------------------------------
     2. CARINHAS E EMOCOES (emotions)
  ------------------------------------------------------- */
  (function initEmotionsModule() {
    const EMOTIONS = [
      { id: 'happy', emoji: '😊', name: 'Feliz', color: '#FEF08A', border: '#F59E0B', speak: 'Que sorriso feliz!', ask: 'Cadê a carinha feliz?' },
      { id: 'laugh', emoji: '😂', name: 'Rindo', color: '#FDE68A', border: '#EA580C', speak: 'Que risada gostosa!', ask: 'Cadê a carinha rindo?' },
      { id: 'love', emoji: '🥰', name: 'Carinhoso', color: '#FBCFE8', border: '#EC4899', speak: 'Que carinho gostoso!', ask: 'Cadê a carinha carinhosa?' },
      { id: 'wow', emoji: '😮', name: 'Surpreso', color: '#BAE6FD', border: '#0284C7', speak: 'Uau! Que surpresa!', ask: 'Cadê a carinha surpresa?' },
      { id: 'sleepy', emoji: '😴', name: 'Com sono', color: '#DDD6FE', border: '#7C3AED', speak: 'Hora de descansar um pouquinho!', ask: 'Cadê a carinha com sono?' },
      { id: 'sad', emoji: '😢', name: 'Triste', color: '#CBD5E1', border: '#64748B', speak: 'Um abraço quentinho deixa tudo melhor!', ask: 'Cadê a carinha triste?' }
    ];

    let mode = 'explore'; // explore | quiz
    let score = 0;
    let target = null;
    let quizLocked = false;
    let quizToken = 0;
    let lastTargetId = null;

    function updateScore(sec) {
      const el = sec.querySelector('#emotions-score');
      if (el) el.textContent = String(score);
    }

    function updateModeUI(sec) {
      const expBtn = sec.querySelector('#emotions-explore-btn');
      const quizBtn = sec.querySelector('#emotions-quiz-btn');
      const promptEl = sec.querySelector('#emotions-prompt');
      if (expBtn) expBtn.classList.toggle('selected', mode === 'explore');
      if (quizBtn) quizBtn.classList.toggle('selected', mode === 'quiz');
      if (promptEl) {
        if (mode === 'quiz' && target) {
          promptEl.textContent = target.ask;
          promptEl.style.display = 'inline-flex';
        } else {
          promptEl.textContent = 'Toque em cada carinha para ouvir e sorrir!';
          promptEl.style.display = 'inline-flex';
        }
      }
    }

    function pickTarget(sec) {
      const pool = EMOTIONS.filter((e) => e.id !== lastTargetId);
      target = pool[Math.floor(Math.random() * pool.length)] || EMOTIONS[0];
      lastTargetId = target.id;
      quizLocked = false;
      quizToken++;
      updateModeUI(sec);
      RL.bounceGuide('emotions-guide', target.ask);
      RL.speak(target.ask);
    }

    function pulseCard(card, cls) {
      card.classList.add(cls);
      card.style.transform = 'scale(1.08) translateY(-4px)';
      setTimeout(() => {
        card.classList.remove(cls);
        card.style.transform = '';
      }, 520);
    }

    function handleCardTap(sec, emo, idx, card) {
      if (mode === 'explore') {
        score++;
        updateScore(sec);
        pulseCard(card, 'is-active');
        RL.playPop(idx + 1, true);
        RL.bounceGuide('emotions-guide', emo.speak);
        RL.speak(emo.speak);
        if (score % 6 === 0) {
          RL.launchConfetti();
          RL.playCelebrate();
        }
        return;
      }

      if (quizLocked || !target) return;
      if (emo.id !== target.id) {
        RL.playPop(1);
        card.style.transform = 'scale(0.95)';
        setTimeout(() => { card.style.transform = ''; }, 180);
        RL.bounceGuide('emotions-guide', 'Essa é outra carinha! Tente de novo!');
        RL.speak('Essa é outra carinha! Tente de novo!');
        return;
      }

      quizLocked = true;
      score++;
      const token = quizToken;
      updateScore(sec);
      pulseCard(card, 'is-found');
      RL.playPop(5, true);
      RL.launchConfetti();
      RL.playCelebrate();
      if (score % 3 === 0 && typeof RL.addStar === 'function') RL.addStar(1);
      RL.bounceGuide('emotions-guide', emo.speak);
      RL.speak('Muito bem! Você achou!');

      setTimeout(() => {
        if (token !== quizToken || mode !== 'quiz' || RL.state.view !== 'emotions') return;
        pickTarget(sec);
      }, 1600);
    }

    RL.registerGame({
      id: 'emotions',
      cat: 'words',
      cardClass: 'emotions',
      avatar: 'lily',
      emoji: '😊',
      title: 'Carinhas e Emoções',
      desc: 'Conheça carinhas de alegria, carinho, sono e surpresa',
      openSpeak: 'Vamos conhecer as carinhas e emoções!',
      buildView(sec) {
        mode = 'explore';
        score = 0;
        target = null;
        quizLocked = false;
        lastTargetId = null;

        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="emotions-guide" class="character-guide">
                <img src="${RL.lilyAvatarSrc}" alt="Lily">
                <span class="guide-text">Toque nas carinhas para descobrir cada emoção!</span>
              </div>
              <div class="stage-tools">
                <div class="score-pill">😊 <span id="emotions-score">0</span></div>
              </div>
            </div>
            <div class="adv-stage">
              <div class="adv-pill-row" role="group" aria-label="Modo das emoções">
                <button type="button" class="adv-action-btn selected" id="emotions-explore-btn">😊 Explorar</button>
                <button type="button" class="adv-action-btn" id="emotions-quiz-btn">🎯 Adivinhar</button>
              </div>
              <div class="emotions-prompt-bar" style="display:flex;justify-content:center;width:100%;">
                <span id="emotions-prompt" style="display:inline-flex;align-items:center;padding:8px 18px;border-radius:999px;background:#FFF7ED;border:2px solid #FDBA74;color:#9A3412;font-weight:800;font-size:17px;">Toque em cada carinha para ouvir e sorrir!</span>
              </div>
              <div class="emotions-grid" id="emotions-grid"></div>
            </div>
          </div>
        `;

        const grid = sec.querySelector('#emotions-grid');
        EMOTIONS.forEach((emo, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'emotion-card';
          btn.setAttribute('data-emotion', emo.id);
          btn.setAttribute('aria-label', emo.name);
          btn.style.background = emo.color;
          btn.style.borderColor = emo.border;
          btn.style.transition = 'transform 0.22s ease, box-shadow 0.22s ease';
          btn.innerHTML = `
            <span class="emotion-emoji" style="font-size:clamp(54px,11vw,72px);line-height:1.1;display:block;">${emo.emoji}</span>
            <span class="emotion-label" style="font-size:19px;font-weight:900;color:#1E293B;display:block;margin-top:6px;">${emo.name}</span>
          `;
          btn.addEventListener('click', () => handleCardTap(sec, emo, idx, btn));
          grid.appendChild(btn);
        });

        sec.querySelector('#emotions-explore-btn').addEventListener('click', () => {
          mode = 'explore';
          target = null;
          quizLocked = false;
          quizToken++;
          RL.playPop(2);
          updateModeUI(sec);
          RL.bounceGuide('emotions-guide', 'Modo explorar! Toque em qualquer carinha!');
          RL.speak('Vamos conhecer as carinhas e emoções!');
        });

        sec.querySelector('#emotions-quiz-btn').addEventListener('click', () => {
          mode = 'quiz';
          RL.playPop(3, true);
          pickTarget(sec);
        });

        updateModeUI(sec);
      },
      onOpen() {
        const sec = document.getElementById('view-emotions');
        if (sec) updateModeUI(sec);
      }
    });
  })();

  /* -------------------------------------------------------
     3. DIA E NOITE (routine)
  ------------------------------------------------------- */
  (function initRoutineModule() {
    const ROUTINES = {
      day: {
        banner: '☀️ Bom dia! Hora do solzinho!',
        completeText: 'Rotina do dia completa! Parabéns!',
        items: [
          { id: 'wake', emoji: '☀️', name: 'Acordar', speak: 'Bom dia! Hora de acordar!' },
          { id: 'brush', emoji: '🪥', name: 'Escovar os dentes', speak: 'Vamos escovar os dentinhos!' },
          { id: 'breakfast', emoji: '🥣', name: 'Tomar café', speak: 'Café da manhã gostoso!' },
          { id: 'play', emoji: '⚽', name: 'Brincar', speak: 'Hora de brincar e sorrir!' }
        ]
      },
      night: {
        banner: '🌙 Boa noite! Hora da lua!',
        completeText: 'Rotina da noite completa! Parabéns!',
        items: [
          { id: 'bath', emoji: '🛁', name: 'Tomar banho', speak: 'Banho quentinho e cheiroso!' },
          { id: 'pajamas', emoji: '👕', name: 'Vestir pijama', speak: 'Pijama fofinho vestido!' },
          { id: 'story', emoji: '📖', name: 'Ler historinha', speak: 'Hora de ouvir historinha!' },
          { id: 'sleep', emoji: '🌙', name: 'Dormir', speak: 'Bons sonhos! Boa noite!' }
        ]
      }
    };

    let period = 'day';
    const done = { day: {}, night: {} };

    function getDoneCount(p) {
      const data = ROUTINES[p];
      return data.items.filter((it) => done[p][it.id]).length;
    }

    function renderRoutine(sec) {
      const data = ROUTINES[period];
      const scene = sec.querySelector('#routine-scene');
      const banner = sec.querySelector('#routine-banner');
      const grid = sec.querySelector('#routine-grid');
      const scoreEl = sec.querySelector('#routine-score');
      const dayBtn = sec.querySelector('#routine-day-btn');
      const nightBtn = sec.querySelector('#routine-night-btn');
      if (!scene || !grid) return;

      scene.classList.toggle('is-day', period === 'day');
      scene.classList.toggle('is-night', period === 'night');
      if (banner) banner.textContent = data.banner;
      if (dayBtn) dayBtn.classList.toggle('selected', period === 'day');
      if (nightBtn) nightBtn.classList.toggle('selected', period === 'night');
      if (scoreEl) scoreEl.textContent = `${getDoneCount(period)}/4`;

      grid.innerHTML = '';
      data.items.forEach((item, idx) => {
        const isDone = !!done[period][item.id];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'routine-card' + (isDone ? ' is-done' : '');
        btn.setAttribute('data-routine', item.id);
        btn.setAttribute('aria-pressed', isDone ? 'true' : 'false');
        btn.style.position = 'relative';
        btn.innerHTML = `
          <span class="routine-star" aria-hidden="true" style="position:absolute;top:10px;right:12px;font-size:24px;pointer-events:none;opacity:${isDone ? '1' : '0.22'};transition:transform 0.25s ease,opacity 0.25s ease;transform:scale(${isDone ? '1.15' : '0.9'});">⭐</span>
          <span class="routine-emoji" style="font-size:clamp(46px,9vw,64px);line-height:1.1;display:block;">${item.emoji}</span>
          <span class="routine-name" style="font-size:18px;font-weight:900;display:block;margin-top:6px;">${item.name}</span>
          <span class="routine-state" style="font-size:14px;font-weight:700;opacity:0.85;display:block;margin-top:4px;">${isDone ? 'Feito! ⭐' : 'Toque aqui'}</span>
        `;
        btn.addEventListener('click', () => handleRoutineTap(sec, item, idx));
        grid.appendChild(btn);
      });
    }

    function handleRoutineTap(sec, item, idx) {
      const alreadyDone = !!done[period][item.id];
      done[period][item.id] = true;
      renderRoutine(sec);

      RL.playPop(idx + 2, true);
      RL.bounceGuide('routine-guide', item.speak);
      RL.speak(item.speak);

      if (!alreadyDone && getDoneCount(period) === 4) {
        const msg = ROUTINES[period].completeText;
        RL.launchConfetti();
        RL.playCelebrate();
        if (typeof RL.addStar === 'function') RL.addStar(1);
        setTimeout(() => {
          if (RL.state.view === 'routine') {
            RL.bounceGuide('routine-guide', msg);
            RL.speak(msg);
          }
        }, 700);
      }
    }

    RL.registerGame({
      id: 'routine',
      cat: 'words',
      cardClass: 'routine',
      avatar: 'lily',
      emoji: '🌞',
      title: 'Dia e Noite',
      desc: 'Ajude Rick e Lily na rotina do solzinho e da lua',
      openSpeak: 'Vamos brincar de dia e noite!',
      buildView(sec) {
        period = 'day';
        done.day = {};
        done.night = {};

        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="routine-guide" class="character-guide">
                <img src="${RL.lilyAvatarSrc}" alt="Lily">
                <span class="guide-text">Toque nas atividades do dia e da noite!</span>
              </div>
              <div class="stage-tools">
                <div class="score-pill">⭐ <span id="routine-score">0/4</span></div>
                <button type="button" class="adv-action-btn" id="routine-reset-btn">🔄 Recomeçar</button>
              </div>
            </div>
            <div class="adv-stage">
              <div class="adv-pill-row" role="group" aria-label="Escolher turno">
                <button type="button" class="adv-action-btn selected" id="routine-day-btn">☀️ Dia</button>
                <button type="button" class="adv-action-btn" id="routine-night-btn">🌙 Noite</button>
              </div>
              <div class="routine-scene is-day" id="routine-scene">
                <div class="routine-sky-banner" id="routine-banner" style="font-size:20px;font-weight:900;text-align:center;margin-bottom:14px;">☀️ Bom dia! Hora do solzinho!</div>
                <div class="routine-grid" id="routine-grid"></div>
              </div>
            </div>
          </div>
        `;

        sec.querySelector('#routine-day-btn').addEventListener('click', () => {
          period = 'day';
          RL.playPop(3, true);
          renderRoutine(sec);
          RL.bounceGuide('routine-guide', 'Bom dia! Hora do solzinho!');
          RL.speak('Bom dia! Hora do solzinho!');
        });

        sec.querySelector('#routine-night-btn').addEventListener('click', () => {
          period = 'night';
          RL.playPop(2);
          renderRoutine(sec);
          RL.bounceGuide('routine-guide', 'Boa noite! Hora da lua!');
          RL.speak('Boa noite! Hora da lua!');
        });

        sec.querySelector('#routine-reset-btn').addEventListener('click', () => {
          done[period] = {};
          RL.playPop(1);
          renderRoutine(sec);
          if (period === 'day') {
            RL.bounceGuide('routine-guide', 'Dia novinho! Vamos começar!');
            RL.speak('Bom dia! Hora do solzinho!');
          } else {
            RL.bounceGuide('routine-guide', 'Noitinha pronta! Vamos começar!');
            RL.speak('Boa noite! Hora da lua!');
          }
        });

        renderRoutine(sec);
      },
      onOpen() {
        const sec = document.getElementById('view-routine');
        if (sec) renderRoutine(sec);
      }
    });
  })();

  /* -------------------------------------------------------
     4. PESCARIA DAS CORES (fishing)
  ------------------------------------------------------- */
  (function initFishingModule() {
    const FISH_COLORS = [
      { id: 'red', name: 'Vermelho', body: '#EF4444', fin: '#FCA5A5', speak: 'Peixinho vermelho!', ask: 'Pesque o peixinho vermelho!' },
      { id: 'blue', name: 'Azul', body: '#2563EB', fin: '#93C5FD', speak: 'Peixinho azul!', ask: 'Pesque o peixinho azul!' },
      { id: 'yellow', name: 'Amarelo', body: '#FACC15', fin: '#FEF08A', speak: 'Peixinho amarelo!', ask: 'Pesque o peixinho amarelo!' },
      { id: 'green', name: 'Verde', body: '#22C55E', fin: '#86EFAC', speak: 'Peixinho verde!', ask: 'Pesque o peixinho verde!' },
      { id: 'purple', name: 'Roxo', body: '#9333EA', fin: '#D8B4FE', speak: 'Peixinho roxo!', ask: 'Pesque o peixinho roxo!' },
      { id: 'orange', name: 'Laranja', body: '#F97316', fin: '#FDBA74', speak: 'Peixinho laranja!', ask: 'Pesque o peixinho laranja!' }
    ];

    let canvas = null;
    let ctx = null;
    let raf = null;
    let fishes = [];
    let bubbles = [];
    let splashes = [];
    let lineCast = null;
    let mode = 'target'; // target | free
    let targetColor = FISH_COLORS[0];
    let targetToken = 0;
    let score = 0;

    function createFishes(w, h) {
      fishes = FISH_COLORS.map((fc, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        const lane = (idx % 3) * 0.21 + 0.28;
        return {
          ...fc,
          x: w * (0.14 + (idx / FISH_COLORS.length) * 0.72),
          y: h * lane,
          vx: dir * (0.65 + (idx % 3) * 0.16),
          vy: (idx % 2 === 0 ? 1 : -1) * 0.12,
          rx: 34,
          ry: 21,
          bob: idx * 1.15,
          caughtAnim: 0
        };
      });
      bubbles = [];
      for (let i = 0; i < 12; i++) {
        bubbles.push({
          x: Math.random() * w,
          y: h * (0.2 + Math.random() * 0.8),
          r: 5 + Math.random() * 8,
          vy: -0.5 - Math.random() * 0.45
        });
      }
      splashes = [];
    }

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10) return;
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(260, Math.floor(rect.height));
      canvas.width = w;
      canvas.height = h;
      if (!fishes.length) {
        createFishes(w, h);
      } else {
        fishes.forEach((f) => {
          f.x = Math.min(Math.max(f.rx + 18, f.x), Math.max(f.rx + 18, w - f.rx - 18));
          f.y = Math.min(Math.max(76, f.y), Math.max(82, h - 54));
        });
      }
    }

    function spawnSplash(x, y, color) {
      splashes.push({ x, y, r: 10, maxR: 54, alpha: 0.9, color: color || '#FFFFFF' });
      for (let i = 0; i < 8; i++) {
        const ang = (Math.PI * 2 * i) / 8 + Math.random() * 0.35;
        bubbles.push({
          x: x + Math.cos(ang) * 10,
          y: y + Math.sin(ang) * 8,
          r: 5 + Math.random() * 6,
          vy: -1.1 - Math.random() * 0.65
        });
      }
      if (bubbles.length > 34) bubbles.splice(0, bubbles.length - 34);
    }

    function updateBadge(sec) {
      if (!sec) sec = document.getElementById('view-fishing');
      if (!sec) return;
      const badge = sec.querySelector('#fishing-target-badge');
      const dot = sec.querySelector('#fishing-target-dot');
      const txt = sec.querySelector('#fishing-target-text');
      const targetBtn = sec.querySelector('#fishing-target-btn');
      const freeBtn = sec.querySelector('#fishing-free-btn');
      const scoreEl = sec.querySelector('#fishing-score');

      if (targetBtn) targetBtn.classList.toggle('selected', mode === 'target');
      if (freeBtn) freeBtn.classList.toggle('selected', mode === 'free');
      if (scoreEl) scoreEl.textContent = String(score);

      if (badge) {
        if (mode === 'target' && targetColor) {
          badge.style.display = 'inline-flex';
          if (dot) dot.style.background = targetColor.body;
          if (txt) txt.textContent = 'Pesque: ' + targetColor.name;
        } else {
          badge.style.display = 'inline-flex';
          if (dot) dot.style.background = 'conic-gradient(#EF4444, #FACC15, #22C55E, #2563EB, #9333EA, #F97316, #EF4444)';
          if (txt) txt.textContent = 'Pescaria livre!';
        }
      }
    }

    function pickNextTarget(sec, announce) {
      targetToken++;
      const pool = FISH_COLORS.filter((c) => !targetColor || c.id !== targetColor.id);
      targetColor = pool[Math.floor(Math.random() * pool.length)] || FISH_COLORS[0];
      updateBadge(sec);
      if (announce) {
        RL.bounceGuide('fishing-guide', targetColor.ask);
        RL.speak(targetColor.ask);
      }
    }

    function drawFish(f, now) {
      ctx.save();
      ctx.translate(f.x, f.y);
      const facing = f.vx >= 0 ? 1 : -1;
      const sc = 1 + f.caughtAnim * 0.34;
      ctx.scale(facing * sc, sc);

      const wag = Math.sin(now * 0.012 + f.bob) * 5;

      // Highlight suave no modo alvo se o peixe foi pescado recentemente
      if (f.caughtAnim > 0.05) {
        ctx.beginPath();
        ctx.ellipse(0, 0, f.rx + 12, f.ry + 12, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + (f.caughtAnim * 0.45).toFixed(2) + ')';
        ctx.fill();
      }

      // Cauda
      ctx.fillStyle = f.fin;
      ctx.beginPath();
      ctx.moveTo(-f.rx + 6, 0);
      ctx.lineTo(-f.rx - 18, -15 + wag);
      ctx.lineTo(-f.rx - 18, 15 + wag);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.stroke();

      // Nadadeira de cima
      ctx.fillStyle = f.fin;
      ctx.beginPath();
      ctx.moveTo(-6, -f.ry + 3);
      ctx.quadraticCurveTo(4, -f.ry - 14, 15, -f.ry + 6);
      ctx.closePath();
      ctx.fill();

      // Corpo fofo
      ctx.fillStyle = f.body;
      ctx.beginPath();
      ctx.ellipse(0, 0, f.rx, f.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.stroke();

      // Brilho na barriguinha
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.ellipse(-2, -7, f.rx * 0.52, f.ry * 0.28, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Olhinho grande e fofo
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(f.rx * 0.48, -4, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(f.rx * 0.52, -4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(f.rx * 0.55, -6, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Sorrisinho
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(f.rx * 0.62, 5, 5, 0.2, Math.PI * 0.72);
      ctx.stroke();

      ctx.restore();
    }

    function tick() {
      if (RL.state.view !== 'fishing') {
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

      // Ceu no topo e agua do lago
      const skyH = 44;
      const skyGrad = ctx.createLinearGradient(0, 0, 0, skyH);
      skyGrad.addColorStop(0, '#BAE6FD');
      skyGrad.addColorStop(1, '#E0F2FE');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, skyH);

      const waterGrad = ctx.createLinearGradient(0, skyH, 0, h);
      waterGrad.addColorStop(0, '#38BDF8');
      waterGrad.addColorStop(0.55, '#0284C7');
      waterGrad.addColorStop(1, '#0369A1');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, skyH, w, h - skyH);

      // Ondinhas suaves na superficie
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.moveTo(0, skyH + 10);
      for (let x = 0; x <= w; x += 24) {
        ctx.lineTo(x, skyH + Math.sin(x * 0.035 + now * 0.003) * 5);
      }
      ctx.lineTo(w, skyH + 22);
      ctx.lineTo(0, skyH + 22);
      ctx.closePath();
      ctx.fill();

      // Areia macia e plantinhas no fundo
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(0, h - 22, w, 22);
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      for (let ax = 34; ax < w; ax += 88) {
        ctx.beginPath();
        ctx.moveTo(ax, h - 18);
        ctx.quadraticCurveTo(ax + Math.sin(now * 0.002 + ax) * 10, h - 46, ax + 5, h - 68);
        ctx.stroke();
      }

      // Bolhinhas
      bubbles.forEach((b) => {
        b.y += b.vy;
        b.x += Math.sin(now * 0.003 + b.r) * 0.25;
        if (b.y < skyH + 4) {
          b.y = h - 18;
          b.x = Math.random() * w;
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.stroke();
      });

      // Peixinhos
      fishes.forEach((f) => {
        f.bob += 0.04;
        f.x += f.vx;
        f.y += Math.sin(f.bob) * 0.32 + f.vy;

        const minX = f.rx + 22;
        const maxX = Math.max(minX + 10, w - f.rx - 22);
        const minY = skyH + f.ry + 20;
        const maxY = Math.max(minY + 10, h - f.ry - 32);

        if (f.x < minX) { f.x = minX; f.vx = Math.abs(f.vx); }
        if (f.x > maxX) { f.x = maxX; f.vx = -Math.abs(f.vx); }
        if (f.y < minY) { f.y = minY; f.vy = Math.abs(f.vy); }
        if (f.y > maxY) { f.y = maxY; f.vy = -Math.abs(f.vy); }
        if (f.caughtAnim > 0) f.caughtAnim = Math.max(0, f.caughtAnim - 0.03);

        drawFish(f, now);
      });

      // Linha magica da vara quando toca na agua
      if (lineCast && lineCast.alpha > 0) {
        ctx.save();
        ctx.globalAlpha = lineCast.alpha;
        ctx.strokeStyle = '#FEF3C7';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, 0);
        ctx.lineTo(lineCast.x, lineCast.y);
        ctx.stroke();
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(lineCast.x, lineCast.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        lineCast.alpha = Math.max(0, lineCast.alpha - 0.045);
      }

      // Splash animado
      for (let i = splashes.length - 1; i >= 0; i--) {
        const s = splashes[i];
        s.r += 2.2;
        s.alpha -= 0.035;
        if (s.alpha <= 0) {
          splashes.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      raf = requestAnimationFrame(tick);
    }

    function handlePointer(sec, e) {
      if (!canvas) return;
      const pt = RL.getCanvasPt(canvas, e);
      lineCast = { x: pt.x, y: pt.y, alpha: 1 };

      let hit = null;
      for (let i = fishes.length - 1; i >= 0; i--) {
        const f = fishes[i];
        const dist = Math.hypot((pt.x - f.x) / 1.15, pt.y - f.y);
        if (dist <= f.rx + 22) {
          hit = f;
          break;
        }
      }

      if (!hit) {
        spawnSplash(pt.x, pt.y, '#FFFFFF');
        RL.playPop(1);
        return;
      }

      if (mode === 'target' && targetColor && hit.id !== targetColor.id) {
        spawnSplash(hit.x, hit.y, hit.fin);
        hit.caughtAnim = 0.45;
        RL.playPop(1);
        RL.bounceGuide('fishing-guide', 'Esse é ' + hit.name + '! Procure o ' + targetColor.name + '!');
        RL.speak('Esse é outra cor! Procure a cor pedida!');
        return;
      }

      // Acerto ou modo livre
      hit.caughtAnim = 1;
      hit.vx = (hit.vx >= 0 ? -1 : 1) * Math.abs(hit.vx);
      spawnSplash(hit.x, hit.y, hit.fin);
      score++;
      updateBadge(sec);

      RL.playPop(5, true);
      RL.bounceGuide('fishing-guide', hit.speak);
      RL.speak(hit.speak);

      if (score % 3 === 0) {
        RL.launchConfetti();
        RL.playCelebrate();
        if (typeof RL.addStar === 'function') RL.addStar(1);
      }

      if (mode === 'target') {
        const token = ++targetToken;
        setTimeout(() => {
          if (token === targetToken && RL.state.view === 'fishing' && mode === 'target') {
            pickNextTarget(sec, true);
          }
        }, 1250);
      }
    }

    RL.registerGame({
      id: 'fishing',
      cat: 'logic',
      cardClass: 'fishing',
      avatar: 'rick',
      emoji: '🎣',
      title: 'Pescaria das Cores',
      desc: 'Pesque os peixinhos coloridos no lago mágico do Rick',
      openSpeak: 'Vamos pescar os peixinhos coloridos!',
      buildView(sec) {
        score = 0;
        mode = 'target';
        targetColor = FISH_COLORS[0];
        fishes = [];
        splashes = [];
        lineCast = null;

        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="fishing-guide" class="character-guide">
                <img src="${RL.rickAvatarSrc}" alt="Rick">
                <span class="guide-text">Toque nos peixinhos coloridos no lago!</span>
              </div>
              <div class="stage-tools">
                <div class="score-pill">🎣 <span id="fishing-score">0</span></div>
              </div>
            </div>
            <div class="adv-stage">
              <div class="adv-pill-row" role="group" aria-label="Modo da pescaria">
                <button type="button" class="adv-action-btn selected" id="fishing-target-btn">🎯 Pescar Cor</button>
                <button type="button" class="adv-action-btn" id="fishing-free-btn">🌊 Livre</button>
                <span id="fishing-target-badge" style="display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:999px;background:#FFFFFF;border:2px solid #38BDF8;font-weight:900;font-size:17px;color:#0F172A;">
                  <span id="fishing-target-dot" style="width:18px;height:18px;border-radius:50%;display:inline-block;background:#EF4444;border:2px solid rgba(15,23,42,0.18);"></span>
                  <span id="fishing-target-text">Pesque: Vermelho</span>
                </span>
              </div>
              <div class="adv-canvas-wrap" style="border-color:#38BDF8;background:#0284C7;">
                <canvas class="adv-canvas" id="fishing-canvas"></canvas>
              </div>
            </div>
          </div>
        `;

        canvas = sec.querySelector('#fishing-canvas');
        ctx = canvas.getContext('2d');
        canvas.addEventListener('pointerdown', (e) => handlePointer(sec, e));

        sec.querySelector('#fishing-target-btn').addEventListener('click', () => {
          mode = 'target';
          RL.playPop(3, true);
          pickNextTarget(sec, true);
        });

        sec.querySelector('#fishing-free-btn').addEventListener('click', () => {
          mode = 'free';
          targetToken++;
          RL.playPop(2);
          updateBadge(sec);
          RL.bounceGuide('fishing-guide', 'Pescaria livre! Pesque qualquer peixinho!');
          RL.speak('Modo pescaria livre!');
        });

        updateBadge(sec);
      },
      onOpen() {
        resize();
        const sec = document.getElementById('view-fishing');
        updateBadge(sec);
        if (mode === 'target' && targetColor) {
          RL.bounceGuide('fishing-guide', targetColor.ask);
        }
        if (!raf) raf = requestAnimationFrame(tick);
      },
      onResize: resize
    });
  })();
})();
