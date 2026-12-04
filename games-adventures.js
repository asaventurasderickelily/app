/* =========================================================
   AVENTURAS E MUNDOS INTERATIVOS - MUNDO DE RICK & LILY (PACOTE D)
   6 jogos mais elaborados para 2-3 anos via window.RL.registerGame
========================================================= */
(function () {
  const RL = window.RL;
  if (!RL) return;

  /* -------------------------------------------------------
     1. JARDINEIRO MAGICO (garden)
  ------------------------------------------------------- */
  (function initGardenModule() {
    const PLANT_TYPES = [
      { flower: '🌻', label: 'Girassol', praise: 'Que girassol lindo!' },
      { flower: '🌸', label: 'Flor Rosa', praise: 'Que florzinha rosa!' },
      { flower: '🌷', label: 'Tulipa', praise: 'Que tulipa linda!' },
      { flower: '🍓', label: 'Morango', praise: 'Olha que morango docinho!' }
    ];
    const STAGE_NAMES = ['Terra fofa', 'Sementinha', 'Brotinho', 'Cresceu!'];

    let tool = 'auto';
    let pots = [];
    let butterflies = 0;

    function resetGarden() {
      pots = PLANT_TYPES.map((pt, idx) => ({
        id: idx,
        stage: 0,
        type: pt,
        bloomedCounted: false
      }));
      butterflies = 0;
    }

    function renderGarden(sec) {
      const wrap = sec.querySelector('#garden-plots');
      if (!wrap) return;
      wrap.innerHTML = '';
      pots.forEach((p, idx) => {
        const btn = document.createElement('button');
        btn.className = 'garden-pot';
        btn.setAttribute('aria-label', `Vaso ${idx + 1}: ${STAGE_NAMES[p.stage]}`);

        let emoji = '🟫';
        let label = 'Toque p/ plantar';
        if (p.stage === 1) { emoji = '🌱'; label = 'Regar brotinho'; }
        else if (p.stage === 2) { emoji = '🌿'; label = 'Dar solzinho'; }
        else if (p.stage >= 3) { emoji = p.type.flower; label = p.type.label; }

        const pct = Math.min(100, Math.round((p.stage / 3) * 100));
        btn.innerHTML = `
          <span class="garden-plant-emoji">${emoji}</span>
          <span class="garden-stage-label">${label}</span>
          <div class="garden-stage-bar"><div class="garden-stage-fill" style="width:${pct}%"></div></div>
        `;

        btn.addEventListener('click', () => handlePotClick(sec, idx));
        wrap.appendChild(btn);
      });

      const scoreEl = sec.querySelector('#garden-score');
      if (scoreEl) {
        const bloomed = pots.filter((p) => p.stage >= 3).length;
        scoreEl.textContent = `${bloomed}/4`;
      }
    }

    function advancePot(sec, idx, silent) {
      const p = pots[idx];
      if (!p) return;

      if (p.stage === 0) {
        p.stage = 1;
        RL.playPop(1);
        if (!silent) {
          RL.bounceGuide('garden-guide', 'Sementinha plantada! Agora regue!');
          RL.speak('Plantei a sementinha!');
        }
      } else if (p.stage === 1) {
        p.stage = 2;
        RL.playPop(3);
        if (!silent) {
          RL.bounceGuide('garden-guide', 'Cresceu um broto! Dê solzinho!');
          RL.speak('Reguei a plantinha!');
        }
      } else if (p.stage === 2) {
        p.stage = 3;
        RL.playPop(5, true);
        if (!silent) {
          RL.bounceGuide('garden-guide', p.type.praise);
          RL.speak(p.type.praise);
        }
        if (!p.bloomedCounted) {
          p.bloomedCounted = true;
          const allReady = pots.every((x) => x.stage >= 3);
          if (allReady) {
            RL.launchConfetti();
            RL.playCelebrate();
            setTimeout(() => {
              if (RL.state.view === 'garden') {
                RL.bounceGuide('garden-guide', 'Todo o jardim floriu! Parabéns!');
                RL.speak('Jardim florido! Parabéns!');
              }
            }, 650);
          }
        }
      } else {
        butterflies++;
        RL.playPop(4, true);
        RL.launchConfetti();
        if (!silent) {
          RL.bounceGuide('garden-guide', 'Uma borboletinha visitou a flor!');
          RL.speak('Borboletinha na flor!');
        }
      }
      renderGarden(sec);
    }

    function handlePotClick(sec, idx) {
      const p = pots[idx];
      if (!p) return;
      if (tool === 'seed' && p.stage > 0) {
        advancePot(sec, idx, false);
        return;
      }
      if (tool === 'water' && p.stage === 0) {
        p.stage = 1;
        RL.playPop(1);
        RL.bounceGuide('garden-guide', 'Plantei a sementinha com carinho!');
        RL.speak('Plantei a sementinha!');
        renderGarden(sec);
        return;
      }
      advancePot(sec, idx, false);
    }

    RL.registerGame({
      id: 'garden',
      cat: 'pets',
      cardClass: 'garden',
      avatar: 'lily',
      emoji: '🌻',
      title: 'Jardineiro Mágico',
      desc: 'Plante sementes, regue e faça flores lindas nascerem',
      openSpeak: 'Vamos plantar e regar florzinhas!',
      buildView(sec) {
        resetGarden();
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="garden-guide" class="character-guide">
                <img src="${RL.lilyAvatarSrc}" alt="Lily">
                <span class="guide-text">Toque nos vasinhos para plantar e regar!</span>
              </div>
              <div class="stage-tools">
                <div class="score-pill">🌻 <span id="garden-score">0/4</span></div>
                <button class="adv-action-btn" id="garden-reset-btn">🔄 Novo Jardim</button>
              </div>
            </div>
            <div class="adv-stage">
              <div class="adv-pill-row" role="group" aria-label="Ferramentas do jardim">
                <button class="adv-action-btn selected" data-gtool="auto">✨ Toque Fácil</button>
                <button class="adv-action-btn" data-gtool="seed">🌱 Semente</button>
                <button class="adv-action-btn" data-gtool="water">💧 Regador</button>
                <button class="adv-action-btn" data-gtool="sun">☀️ Solzinho</button>
              </div>
              <div class="garden-sky">
                <div class="garden-top-decor">
                  <button class="adv-action-btn" id="garden-sun-btn" aria-label="Solzinho brilhando">☀️ Sol</button>
                  <button class="adv-action-btn" id="garden-rain-btn" aria-label="Chuvinha no jardim">🌧️ Chuvinha</button>
                </div>
                <div class="garden-plots" id="garden-plots"></div>
              </div>
            </div>
          </div>
        `;

        sec.querySelectorAll('[data-gtool]').forEach((btn) => {
          btn.addEventListener('click', () => {
            sec.querySelectorAll('[data-gtool]').forEach((b) => b.classList.remove('selected'));
            btn.classList.add('selected');
            tool = btn.getAttribute('data-gtool') || 'auto';
            RL.playPop(2);
            const names = {
              auto: 'Toque fácil nos vasinhos!',
              seed: 'Ferramenta de semente!',
              water: 'Regador de água!',
              sun: 'Solzinho quentinho!'
            };
            RL.speak(names[tool] || 'Vamos plantar e regar florzinhas!');
          });
        });

        sec.querySelector('#garden-sun-btn').addEventListener('click', () => {
          RL.playPop(5, true);
          let changed = false;
          pots.forEach((p, idx) => {
            if (p.stage === 2) {
              advancePot(sec, idx, true);
              changed = true;
            }
          });
          RL.speak('Solzinho brilhando!');
          if (changed) RL.bounceGuide('garden-guide', 'O sol abriu as florzinhas!');
        });

        sec.querySelector('#garden-rain-btn').addEventListener('click', () => {
          RL.playPop(3);
          let changed = false;
          pots.forEach((p, idx) => {
            if (p.stage === 1) {
              advancePot(sec, idx, true);
              changed = true;
            }
          });
          RL.speak('Chuvinha fofinha no jardim!');
          if (changed) RL.bounceGuide('garden-guide', 'Chuvinha boa para as plantas!');
        });

        sec.querySelector('#garden-reset-btn').addEventListener('click', () => {
          RL.playPop(1);
          resetGarden();
          renderGarden(sec);
          RL.bounceGuide('garden-guide', 'Vasinhos prontos! Vamos plantar de novo?');
          RL.speak('Vamos plantar e regar florzinhas!');
        });

        renderGarden(sec);
      },
      onOpen() {
        const sec = document.getElementById('view-garden');
        if (sec) renderGarden(sec);
      }
    });
  })();

  /* -------------------------------------------------------
     2. TRENZINHO DOS BICHINHOS (train)
  ------------------------------------------------------- */
  (function initTrainModule() {
    const ANIMALS = [
      { id: 'dog', emoji: '🐶', name: 'Cachorro', color: '#FF8A65', speakAdd: 'Cachorro no trem!', speakFind: 'Vamos procurar o cachorro!' },
      { id: 'cat', emoji: '🐱', name: 'Gato', color: '#F06292', speakAdd: 'Gato no trem!', speakFind: 'Vamos procurar o gato!' },
      { id: 'cow', emoji: '🐮', name: 'Vaca', color: '#4FC3F7', speakAdd: 'Vaca no trem!', speakFind: 'Vamos procurar a vaca!' },
      { id: 'lion', emoji: '🦁', name: 'Leão', color: '#FFB74D', speakAdd: 'Leão no trem!', speakFind: 'Vamos procurar o leão!' },
      { id: 'frog', emoji: '🐸', name: 'Sapo', color: '#66BB6A', speakAdd: 'Sapo no trem!', speakFind: 'Vamos procurar o sapo!' },
      { id: 'duck', emoji: '🦆', name: 'Pato', color: '#FFD54F', speakAdd: 'Pato no trem!', speakFind: 'Vamos procurar o pato!' },
      { id: 'monkey', emoji: '🐵', name: 'Macaco', color: '#A1887F', speakAdd: 'Macaco no trem!', speakFind: 'Vamos procurar o macaco!' },
      { id: 'pig', emoji: '🐷', name: 'Porco', color: '#F48FB1', speakAdd: 'Porco no trem!', speakFind: 'Vamos procurar o porco!' }
    ];

    let cars = [];
    let missionMode = false;
    let missionTarget = null;

    function pickNextTarget(sec) {
      const remaining = ANIMALS.filter((a) => !cars.some((c) => c.id === a.id));
      const pool = remaining.length ? remaining : ANIMALS;
      missionTarget = pool[Math.floor(Math.random() * pool.length)];
      if (sec) {
        RL.bounceGuide('train-guide', `Missão: ${missionTarget.emoji} ${missionTarget.name}!`);
        RL.speak(missionTarget.speakFind);
      }
    }

    function honkTrain(sec) {
      RL.playTone(392, 0.22, 'triangle', 0.16, 0);
      RL.playTone(523.25, 0.34, 'triangle', 0.18, 0.22);
      RL.speak('Piuí! O trenzinho partiu!');
      if (cars.length >= 4) {
        RL.launchConfetti();
        RL.playCelebrate();
      }
      const track = sec && sec.querySelector('#train-consist');
      if (track) {
        track.style.transform = 'translateX(12px)';
        setTimeout(() => { if (track) track.style.transform = 'translateX(0)'; }, 260);
      }
    }

    function renderTrain(sec) {
      const consist = sec.querySelector('#train-consist');
      if (!consist) return;
      consist.innerHTML = '';

      const loco = document.createElement('button');
      loco.className = 'train-car is-loco';
      loco.innerHTML = `
        <span class="train-car-emoji">🚂</span>
        <span class="train-car-sub">Piuí!</span>
      `;
      loco.addEventListener('click', () => honkTrain(sec));
      consist.appendChild(loco);

      for (let i = 0; i < 4; i++) {
        const passenger = cars[i];
        const car = document.createElement('button');
        car.className = 'train-car';
        if (passenger) {
          car.style.background = passenger.color;
          car.innerHTML = `
            <span class="train-car-emoji">${passenger.emoji}</span>
            <span class="train-car-sub">${passenger.name}</span>
          `;
          car.addEventListener('click', () => {
            RL.playPop(i + 1);
            RL.speak(passenger.name);
          });
        } else {
          car.style.background = '#E2E8F0';
          car.style.color = '#475569';
          car.innerHTML = `
            <span class="train-car-emoji">➕</span>
            <span class="train-car-sub">Vagão ${i + 1}</span>
          `;
        }
        consist.appendChild(car);
      }

      const countEl = sec.querySelector('#train-count');
      if (countEl) countEl.textContent = `${cars.length}/4`;

      const picker = sec.querySelector('#train-picker');
      if (picker) {
        picker.querySelectorAll('[data-animal]').forEach((btn) => {
          const id = btn.getAttribute('data-animal');
          const aboard = cars.some((c) => c.id === id);
          btn.classList.toggle('selected', aboard);
        });
      }
    }

    function boardAnimal(sec, animal) {
      if (missionMode && missionTarget) {
        if (animal.id !== missionTarget.id) {
          RL.playPop(1);
          RL.bounceGuide('train-guide', `Esse é o ${animal.name}! Procure o ${missionTarget.name} ${missionTarget.emoji}!`);
          RL.speak(animal.name);
          return;
        }
        RL.playPop(5, true);
        if (cars.length >= 4) cars = [];
        cars.push(animal);
        renderTrain(sec);
        if (cars.length >= 4) {
          RL.launchConfetti();
          RL.playCelebrate();
          RL.bounceGuide('train-guide', 'Que legal! O trem está completo!');
          RL.speak('Que legal! O trem está completo!');
          setTimeout(() => {
            if (RL.state.view === 'train' && missionMode) {
              cars = [];
              renderTrain(sec);
              pickNextTarget(sec);
            }
          }, 1800);
        } else {
          RL.bounceGuide('train-guide', `Muito bem! ${animal.name} embarcou!`);
          RL.speak('Muito bem! Você achou!');
          setTimeout(() => {
            if (RL.state.view === 'train' && missionMode) pickNextTarget(sec);
          }, 1100);
        }
        return;
      }

      // Modo livre
      if (cars.length >= 4) cars.shift();
      cars.push(animal);
      RL.playPop(cars.length, true);
      RL.bounceGuide('train-guide', animal.speakAdd);
      RL.speak(animal.speakAdd);
      renderTrain(sec);

      if (cars.length === 4) {
        RL.launchConfetti();
        RL.playCelebrate();
      }
    }

    RL.registerGame({
      id: 'train',
      cat: 'logic',
      cardClass: 'train',
      avatar: 'rick',
      emoji: '🚂',
      title: 'Trenzinho dos Bichinhos',
      desc: 'Embarque bichinhos nos vagões e aperte a locomotiva',
      openSpeak: 'Piuí! Vamos montar o trenzinho dos bichinhos!',
      buildView(sec) {
        cars = [];
        missionMode = false;
        missionTarget = null;
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="train-guide" class="character-guide">
                <img src="${RL.rickAvatarSrc}" alt="Rick">
                <span class="guide-text">Escolha os bichinhos para subir no trem!</span>
              </div>
              <div class="stage-tools">
                <div class="score-pill">🚃 <span id="train-count">0/4</span></div>
                <button class="adv-action-btn" id="train-mode-btn">🎯 Missão</button>
                <button class="adv-action-btn" id="train-clear-btn">🔄 Novo</button>
              </div>
            </div>
            <div class="adv-stage">
              <div class="train-track-wrap">
                <div class="train-consist" id="train-consist" style="transition:transform 0.25s ease;"></div>
              </div>
              <div class="adv-pill-row" id="train-picker"></div>
            </div>
          </div>
        `;

        const picker = sec.querySelector('#train-picker');
        ANIMALS.forEach((a) => {
          const b = document.createElement('button');
          b.className = 'adv-action-btn';
          b.setAttribute('data-animal', a.id);
          b.innerHTML = `<span style="font-size:26px">${a.emoji}</span><span>${a.name}</span>`;
          b.addEventListener('click', () => boardAnimal(sec, a));
          picker.appendChild(b);
        });

        const modeBtn = sec.querySelector('#train-mode-btn');
        modeBtn.addEventListener('click', () => {
          missionMode = !missionMode;
          modeBtn.classList.toggle('selected', missionMode);
          cars = [];
          renderTrain(sec);
          if (missionMode) {
            RL.speak('Modo missão do Rick!');
            setTimeout(() => { if (RL.state.view === 'train' && missionMode) pickNextTarget(sec); }, 900);
          } else {
            missionTarget = null;
            RL.bounceGuide('train-guide', 'Modo livre! Embarque quem você quiser!');
            RL.speak('Modo embarcar livre!');
          }
        });

        sec.querySelector('#train-clear-btn').addEventListener('click', () => {
          cars = [];
          RL.playPop(1);
          renderTrain(sec);
          if (missionMode) pickNextTarget(sec);
          else {
            RL.bounceGuide('train-guide', 'Vagões vazios! Quem vai subir?');
            RL.speak('Novo trenzinho!');
          }
        });

        renderTrain(sec);
      }
    });
  })();

  /* -------------------------------------------------------
     3. PIZZARIA MAGICA (kitchen)
  ------------------------------------------------------- */
  (function initKitchenModule() {
    const TOPPINGS = [
      { id: 'tomato', emoji: '🍅', name: 'Tomate' },
      { id: 'cheese', emoji: '🧀', name: 'Queijo' },
      { id: 'mushroom', emoji: '🍄', name: 'Cogumelo' },
      { id: 'corn', emoji: '🌽', name: 'Milho' },
      { id: 'olive', emoji: '🫒', name: 'Azeitona' },
      { id: 'strawberry', emoji: '🍓', name: 'Morango' },
      { id: 'pineapple', emoji: '🍍', name: 'Abacaxi' }
    ];

    const CUSTOMERS = [
      { emoji: '🐻', name: 'Urso', want: ['cheese', 'strawberry'] },
      { emoji: '🐰', name: 'Coelho', want: ['tomato', 'corn'] },
      { emoji: '🐱', name: 'Gatinha', want: ['cheese', 'mushroom'] },
      { emoji: '🐶', name: 'Cachorrinho', want: ['tomato', 'olive'] },
      { emoji: '🐼', name: 'Panda', want: ['cheese', 'pineapple'] }
    ];

    let custIdx = 0;
    let placed = [];
    let pizzasServed = 0;

    function getTopping(id) {
      return TOPPINGS.find((t) => t.id === id) || TOPPINGS[0];
    }

    function renderKitchen(sec) {
      const cust = CUSTOMERS[custIdx % CUSTOMERS.length];
      const wantTops = cust.want.map(getTopping);
      const custBox = sec.querySelector('#pizza-customer-box');
      if (custBox) {
        const icons = wantTops.map((t) => `${t.emoji} ${t.name}`).join(' + ');
        custBox.innerHTML = `<div style="font-size:34px;line-height:1.1">${cust.emoji}</div><div>Pedido do ${cust.name}: <strong>${icons}</strong></div>`;
      }

      const layer = sec.querySelector('#pizza-toppings-layer');
      if (layer) {
        layer.innerHTML = '';
        placed.forEach((item) => {
          const el = document.createElement('span');
          el.className = 'pizza-topping-placed';
          el.textContent = item.emoji;
          el.style.left = item.x + '%';
          el.style.top = item.y + '%';
          layer.appendChild(el);
        });
      }

      const scoreEl = sec.querySelector('#kitchen-score');
      if (scoreEl) scoreEl.textContent = String(pizzasServed);
    }

    function addTopping(sec, top) {
      // Espalha em anéis bonitos dentro do disco da pizza (22%..78%)
      for (let k = 0; k < 2; k++) {
        if (placed.length >= 18) placed.shift();
        const angle = Math.random() * Math.PI * 2;
        const rad = 10 + Math.random() * 24;
        placed.push({
          id: top.id,
          emoji: top.emoji,
          x: Math.round(50 + Math.cos(angle) * rad),
          y: Math.round(50 + Math.sin(angle) * rad)
        });
      }
      RL.playPop(placed.length, true);
      RL.speak(top.name);
      RL.bounceGuide('kitchen-guide', `Que gostoso! Colocou ${top.name}!`);
      renderKitchen(sec);
    }

    function servePizza(sec) {
      if (!placed.length) {
        RL.playPop(1);
        RL.bounceGuide('kitchen-guide', 'Coloque ingredientes na massa primeiro!');
        RL.speak('Coloque os ingredientes e depois toque em assar!');
        return;
      }
      pizzasServed++;
      RL.launchConfetti();
      RL.playCelebrate();
      RL.bounceGuide('kitchen-guide', 'Pizza assadinha! O bichinho adorou!');
      RL.speak('Pizza assadinha! Parabéns!');

      setTimeout(() => {
        if (RL.state.view !== 'kitchen') return;
        placed = [];
        custIdx = (custIdx + 1) % CUSTOMERS.length;
        renderKitchen(sec);
        RL.speak('Nham nham! Que pizza gostosa!');
      }, 1500);
      renderKitchen(sec);
    }

    RL.registerGame({
      id: 'kitchen',
      cat: 'pets',
      cardClass: 'kitchen',
      avatar: 'lily',
      emoji: '🍕',
      title: 'Pizzaria Mágica',
      desc: 'Monte pizzas coloridas para os amiguinhos bichinhos',
      openSpeak: 'Vamos fazer uma pizza deliciosa!',
      buildView(sec) {
        placed = [];
        custIdx = 0;
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="kitchen-guide" class="character-guide">
                <img src="${RL.lilyAvatarSrc}" alt="Lily">
                <span class="guide-text">Toque nos ingredientes para montar a pizza!</span>
              </div>
              <div class="stage-tools">
                <div class="score-pill">🍕 <span id="kitchen-score">${pizzasServed}</span></div>
                <button class="adv-action-btn" id="pizza-clear-btn">🧹 Nova Massa</button>
              </div>
            </div>
            <div class="adv-stage">
              <div class="pizza-layout">
                <div class="pizza-plate-wrap">
                  <div class="pizza-customer-box" id="pizza-customer-box"></div>
                  <div class="pizza-plate" aria-label="Pizza sendo montada" style="position:relative;">
                    <div class="pizza-sauce"></div>
                    <div class="pizza-cheese"></div>
                    <div id="pizza-toppings-layer" style="position:absolute;inset:0;pointer-events:none;"></div>
                  </div>
                </div>
                <div style="display:flex;flex-direction:column;gap:12px;align-items:center;">
                  <div class="adv-pill-row" id="pizza-ingredients"></div>
                  <button class="adv-action-btn" id="pizza-bake-btn" style="background:linear-gradient(135deg,#FFE082,#FFB74D);border-color:#F59E0B;width:100%;max-width:280px;font-size:20px;">
                    🔥 Assar e Servir!
                  </button>
                </div>
              </div>
            </div>
          </div>
        `;

        const ingRow = sec.querySelector('#pizza-ingredients');
        TOPPINGS.forEach((t) => {
          const b = document.createElement('button');
          b.className = 'adv-action-btn';
          b.innerHTML = `<span style="font-size:26px">${t.emoji}</span><span>${t.name}</span>`;
          b.addEventListener('click', () => addTopping(sec, t));
          ingRow.appendChild(b);
        });

        sec.querySelector('#pizza-bake-btn').addEventListener('click', () => servePizza(sec));
        sec.querySelector('#pizza-clear-btn').addEventListener('click', () => {
          placed = [];
          RL.playPop(1);
          renderKitchen(sec);
          RL.bounceGuide('kitchen-guide', 'Massa limpinha! O que vamos colocar?');
          RL.speak('Pizza fresquinha pronta para montar!');
        });

        renderKitchen(sec);
      }
    });
  })();

  /* -------------------------------------------------------
     4. BANDINHA DOS BICHINHOS (band)
  ------------------------------------------------------- */
  (function initBandModule() {
    const MUSICIANS = [
      { id: 'drums', emoji: '🐻🥁', name: 'Bateria do Urso', speakOn: 'Urso na bateria!' },
      { id: 'xylo', emoji: '🐸🎹', name: 'Xilofone do Sapo', speakOn: 'Sapo no xilofone!' },
      { id: 'shaker', emoji: '🐵🪇', name: 'Chocalho do Macaco', speakOn: 'Macaco no chocalho!' },
      { id: 'bells', emoji: '🐱🔔', name: 'Sininho da Lily', speakOn: 'Lily no sininho!' }
    ];

    const active = { drums: false, xylo: false, shaker: false, bells: false };
    let fastMode = false;
    let step = 0;
    let loopId = null;
    let noiseBuffer = null;

    function playShaker(ac) {
      if (!ac || !RL.state.sfxOn) return;
      try {
        if (!noiseBuffer) {
          const len = Math.floor(ac.sampleRate * 0.06);
          noiseBuffer = ac.createBuffer(1, len, ac.sampleRate);
          const data = noiseBuffer.getChannelData(0);
          for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
        }
        const src = ac.createBufferSource();
        src.buffer = noiseBuffer;
        const filter = ac.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 3200;
        const gain = ac.createGain();
        gain.gain.value = RL.state.calmMode ? 0.035 : 0.07;
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ac.destination);
        src.start();
      } catch (e) {}
    }

    function tickBand() {
      if (RL.state.view !== 'band') {
        clearInterval(loopId);
        loopId = null;
        return;
      }
      const anyActive = active.drums || active.xylo || active.shaker || active.bells;
      if (!anyActive || !RL.state.sfxOn) {
        step = (step + 1) % 8;
        return;
      }
      const ac = RL.ensureAudio();
      if (!ac) return;

      if (active.drums) {
        if (step % 4 === 0) RL.playTone(110, 0.16, 'sine', 0.22);
        else if (step % 4 === 2) RL.playTone(185, 0.11, 'triangle', 0.16);
      }
      if (active.xylo) {
        const notes = [523.25, 659.25, 587.33, 783.99, 659.25, 880, 783.99, 659.25];
        RL.playTone(notes[step % notes.length], 0.18, 'triangle', 0.12);
      }
      if (active.shaker && step % 2 === 1) {
        playShaker(ac);
      }
      if (active.bells && (step === 0 || step === 3 || step === 6)) {
        const bells = [1046.5, 1174.66, 1318.51];
        RL.playTone(bells[(step / 3) % bells.length | 0], 0.28, 'sine', 0.09);
      }

      step = (step + 1) % 8;
    }

    function ensureLoop() {
      if (loopId) clearInterval(loopId);
      const ms = fastMode ? 240 : 340;
      loopId = setInterval(tickBand, ms);
    }

    function renderBand(sec) {
      const stage = sec.querySelector('#band-stage');
      if (!stage) return;
      stage.querySelectorAll('.band-musician').forEach((card) => {
        const id = card.getAttribute('data-musician');
        const on = !!active[id];
        card.classList.toggle('is-playing', on);
        const st = card.querySelector('.band-state');
        if (st) st.textContent = on ? '🎶 Tocando!' : 'Toque p/ tocar';
      });
    }

    RL.registerGame({
      id: 'band',
      cat: 'music',
      cardClass: 'band',
      avatar: 'rick',
      emoji: '🥁',
      title: 'Bandinha dos Bichinhos',
      desc: 'Monte uma banda ligando e misturando instrumentos musicais',
      openSpeak: 'Vamos fazer música com os bichinhos!',
      buildView(sec) {
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="band-guide" class="character-guide">
                <img src="${RL.rickAvatarSrc}" alt="Rick">
                <span class="guide-text">Toque nos bichinhos para ligar os instrumentos!</span>
              </div>
              <div class="stage-tools">
                <button class="adv-action-btn" id="band-all-btn">🎶 Tocar Todos!</button>
                <button class="adv-action-btn" id="band-tempo-btn">🐢 Calmo</button>
                <button class="adv-action-btn" id="band-stop-btn">🤫 Silêncio</button>
              </div>
            </div>
            <div class="adv-stage">
              <div class="band-stage" id="band-stage"></div>
            </div>
          </div>
        `;

        const stage = sec.querySelector('#band-stage');
        MUSICIANS.forEach((m) => {
          const btn = document.createElement('button');
          btn.className = 'band-musician';
          btn.setAttribute('data-musician', m.id);
          btn.innerHTML = `
            <span class="band-icons">${m.emoji}</span>
            <span class="band-name">${m.name}</span>
            <span class="band-state">Toque p/ tocar</span>
          `;
          btn.addEventListener('click', () => {
            active[m.id] = !active[m.id];
            renderBand(sec);
            ensureLoop();
            if (active[m.id]) {
              RL.playPop(3, true);
              RL.bounceGuide('band-guide', m.speakOn);
              RL.speak(m.speakOn);
              if (Object.values(active).every(Boolean)) {
                RL.launchConfetti();
                RL.playCelebrate();
              }
            } else {
              RL.playPop(1);
            }
          });
          stage.appendChild(btn);
        });

        sec.querySelector('#band-all-btn').addEventListener('click', () => {
          Object.keys(active).forEach((k) => { active[k] = true; });
          renderBand(sec);
          ensureLoop();
          RL.launchConfetti();
          RL.playCelebrate();
          RL.bounceGuide('band-guide', 'Todos os bichinhos tocando juntos!');
          RL.speak('A bandinha inteira tocando junto!');
        });

        sec.querySelector('#band-stop-btn').addEventListener('click', () => {
          Object.keys(active).forEach((k) => { active[k] = false; });
          renderBand(sec);
          RL.playPop(0);
          RL.bounceGuide('band-guide', 'Silêncio! Quem vai tocar agora?');
          RL.speak('Silêncio no palco!');
        });

        const tempoBtn = sec.querySelector('#band-tempo-btn');
        tempoBtn.addEventListener('click', () => {
          fastMode = !fastMode;
          tempoBtn.textContent = fastMode ? '🐇 Alegre' : '🐢 Calmo';
          tempoBtn.classList.toggle('selected', fastMode);
          ensureLoop();
          RL.playPop(2);
          RL.speak(fastMode ? 'Ritmo alegre!' : 'Ritmo calmo!');
        });

        renderBand(sec);
      },
      onOpen() {
        ensureLoop();
      }
    });
  })();

  /* -------------------------------------------------------
     5. AQUARIO MAGICO (aquarium)
  ------------------------------------------------------- */
  (function initAquariumModule() {
    const SEA_CREATURES = [
      { emoji: '🐠', name: 'Peixinho', speed: 0.75, scale: 1 },
      { emoji: '🐡', name: 'Baiacu', speed: 0.55, scale: 1 },
      { emoji: '🐙', name: 'Polvo', speed: 0.65, scale: 1.05 },
      { emoji: '🐢', name: 'Tartaruga', speed: 0.45, scale: 1.1 },
      { emoji: '🦀', name: 'Caranguejo', speed: 0.5, scale: 0.95 },
      { emoji: '🐳', name: 'Baleia', speed: 0.4, scale: 1.25 },
      { emoji: '⭐', name: 'Estrela do mar', speed: 0.35, scale: 0.95 }
    ];

    let canvas, ctx, raf = null;
    let swimmers = [], bubbles = [], foods = [], touches = 0;

    function spawnSwimmer(def, w, h) {
      const dir = Math.random() < 0.5 ? 1 : -1;
      return {
        emoji: def.emoji,
        name: def.name,
        x: w * (0.15 + Math.random() * 0.7),
        y: h * (0.2 + Math.random() * 0.58),
        vx: dir * (def.speed + Math.random() * 0.35),
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.round(28 * def.scale),
        bob: Math.random() * Math.PI * 2,
        happy: 0
      };
    }

    function resetAquarium() {
      if (!canvas) return;
      const w = canvas.width, h = canvas.height;
      swimmers = SEA_CREATURES.slice(0, 5).map((d) => spawnSwimmer(d, w, h));
      bubbles = [];
      for (let i = 0; i < 8; i++) {
        bubbles.push({ x: Math.random() * w, y: Math.random() * h, r: 8 + Math.random() * 10, vy: -0.6 - Math.random() * 0.5 });
      }
      foods = [];
    }

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10) return;
      canvas.width = Math.max(320, Math.floor(rect.width));
      canvas.height = Math.max(250, Math.floor(rect.height));
      if (!swimmers.length) resetAquarium();
    }

    function tick() {
      if (RL.state.view !== 'aquarium') { raf = null; return; }
      const w = canvas.width, h = canvas.height;
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#38BDF8');
      grad.addColorStop(0.65, '#0284C7');
      grad.addColorStop(1, '#075985');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Areia macia e algas
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(0, h - 22, w, 22);
      const tNow = performance.now() * 0.002;
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      for (let ax = 36; ax < w; ax += 92) {
        ctx.beginPath();
        ctx.moveTo(ax, h - 18);
        ctx.quadraticCurveTo(ax + Math.sin(tNow + ax) * 14, h - 55, ax + 6, h - 84);
        ctx.stroke();
      }

      // Comidinha
      foods.forEach((f, idx) => {
        f.y += 0.55;
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.arc(f.x, f.y, 6, 0, Math.PI * 2);
        ctx.fill();
        if (f.y > h - 24) foods.splice(idx, 1);
      });

      // Bolhas
      bubbles.forEach((b) => {
        b.y += b.vy;
        if (b.y < -15) {
          b.y = h + 12;
          b.x = Math.random() * w;
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.stroke();
      });

      // Bichinhos marinhos
      swimmers.forEach((s) => {
        // Segue comida se houver
        if (foods.length) {
          const target = foods[0];
          const dx = target.x - s.x;
          const dy = target.y - s.y;
          const dist = Math.hypot(dx, dy);
          if (dist < s.r + 8) {
            foods.shift();
            s.happy = 1;
            RL.playPop(4, true);
            RL.bounceGuide('aquarium-guide', `Nham! O ${s.name} comeu!`);
          } else if (dist > 1) {
            s.x += (dx / dist) * 1.4;
            s.y += (dy / dist) * 1.1;
          }
        } else {
          s.x += s.vx;
          s.bob += 0.04;
          s.y += Math.sin(s.bob) * 0.35 + s.vy;
        }

        if (s.x < s.r + 10) { s.x = s.r + 10; s.vx = Math.abs(s.vx); }
        if (s.x > w - s.r - 10) { s.x = w - s.r - 10; s.vx = -Math.abs(s.vx); }
        if (s.y < s.r + 14) { s.y = s.r + 14; s.vy = Math.abs(s.vy); }
        if (s.y > h - s.r - 28) { s.y = h - s.r - 28; s.vy = -Math.abs(s.vy); }
        if (s.happy > 0) s.happy = Math.max(0, s.happy - 0.03);

        ctx.save();
        ctx.translate(s.x, s.y);
        const sc = 1 + s.happy * 0.25;
        ctx.scale(s.vx < 0 ? sc : -sc, sc);
        ctx.font = Math.round(s.r * 1.45) + 'px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(s.emoji, 0, 0);
        ctx.restore();
      });

      raf = requestAnimationFrame(tick);
    }

    RL.registerGame({
      id: 'aquarium',
      cat: 'pets',
      cardClass: 'aquarium',
      avatar: 'lily',
      emoji: '🐠',
      title: 'Aquário Mágico',
      desc: 'Dê comidinha aos peixinhos e estoure bolhas no fundo do mar',
      openSpeak: 'Olha quantos peixinhos no fundo do mar!',
      buildView(sec) {
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="aquarium-guide" class="character-guide">
                <img src="${RL.lilyAvatarSrc}" alt="Lily">
                <span class="guide-text">Toque nos bichinhos do mar ou solte bolhas!</span>
              </div>
              <div class="stage-tools">
                <div class="score-pill">🐠 <span id="aquarium-score">0</span></div>
              </div>
            </div>
            <div class="adv-stage">
              <div class="adv-pill-row">
                <button class="adv-action-btn" id="aq-feed-btn">🍤 Dar Comidinha</button>
                <button class="adv-action-btn" id="aq-bubble-btn">🫧 Soltar Bolhas</button>
                <button class="adv-action-btn" id="aq-friend-btn">🐳 Novo Amigo</button>
              </div>
              <div class="adv-canvas-wrap">
                <canvas class="adv-canvas" id="aquarium-canvas"></canvas>
              </div>
            </div>
          </div>
        `;
        canvas = sec.querySelector('#aquarium-canvas');
        ctx = canvas.getContext('2d');

        canvas.addEventListener('pointerdown', (e) => {
          const pt = RL.getCanvasPt(canvas, e);
          let hit = false;
          swimmers.forEach((s) => {
            if (!hit && Math.hypot(pt.x - s.x, pt.y - s.y) <= s.r + 18) {
              hit = true;
              s.happy = 1;
              touches++;
              const sc = sec.querySelector('#aquarium-score');
              if (sc) sc.textContent = String(touches);
              RL.playPop(touches, true);
              RL.bounceGuide('aquarium-guide', `Oi, ${s.name}!`);
              RL.speak(s.name);
              if (touches % 5 === 0) {
                RL.launchConfetti();
                RL.playCelebrate();
              }
            }
          });
          if (!hit) {
            for (let i = 0; i < 4; i++) {
              bubbles.push({
                x: pt.x + (Math.random() - 0.5) * 32,
                y: pt.y + (Math.random() - 0.5) * 20,
                r: 9 + Math.random() * 9,
                vy: -0.9 - Math.random() * 0.5
              });
            }
            RL.playPop(1);
          }
        });

        sec.querySelector('#aq-feed-btn').addEventListener('click', () => {
          if (!canvas) return;
          for (let i = 0; i < 5; i++) {
            foods.push({
              x: canvas.width * (0.2 + Math.random() * 0.6),
              y: 20 + Math.random() * 40
            });
          }
          RL.playPop(3);
          RL.bounceGuide('aquarium-guide', 'Comidinha na água! Olha eles nadando!');
          RL.speak('Comidinha para os peixinhos!');
        });

        sec.querySelector('#aq-bubble-btn').addEventListener('click', () => {
          if (!canvas) return;
          for (let i = 0; i < 10; i++) {
            bubbles.push({
              x: Math.random() * canvas.width,
              y: canvas.height - 20 - Math.random() * 40,
              r: 10 + Math.random() * 12,
              vy: -1.1 - Math.random() * 0.6
            });
          }
          RL.playPop(5, true);
          RL.bounceGuide('aquarium-guide', 'Olha quantas bolhinhas!');
          RL.speak('Muitas bolhas para estourar!');
        });

        sec.querySelector('#aq-friend-btn').addEventListener('click', () => {
          if (!canvas) return;
          const next = SEA_CREATURES[Math.floor(Math.random() * SEA_CREATURES.length)];
          if (swimmers.length >= 8) swimmers.shift();
          swimmers.push(spawnSwimmer(next, canvas.width, canvas.height));
          RL.playPop(4, true);
          RL.bounceGuide('aquarium-guide', `Chegou ${next.name}!`);
          RL.speak('Novo amiguinho no aquário!');
        });
      },
      onOpen() {
        resize();
        if (!raf) raf = requestAnimationFrame(tick);
      },
      onResize: resize
    });
  })();

  /* -------------------------------------------------------
     6. VIAGEM ESPACIAL (rocket)
  ------------------------------------------------------- */
  (function initRocketModule() {
    const ASTROS = [
      { emoji: '🌕', name: 'Lua', speak: 'Olha a Lua brilhante!' },
      { emoji: '🪐', name: 'Saturno', speak: 'Planeta com anel!' },
      { emoji: '⭐', name: 'Estrela', speak: 'Estrela cadente!' },
      { emoji: '☄️', name: 'Cometa', speak: 'Cometa veloz!' },
      { emoji: '☀️', name: 'Sol', speak: 'Solzinho brilhante!' },
      { emoji: '🌍', name: 'Terra', speak: 'Planeta azul!' }
    ];

    let canvas, ctx, raf = null;
    let phase = 'pad'; // pad | launch | space | arrived
    let rocketY = 0;
    let stars = [], objects = [], found = 0;

    function setupSky(w, h) {
      stars = [];
      for (let i = 0; i < 40; i++) {
        stars.push({ x: Math.random() * w, y: Math.random() * h, r: 1.5 + Math.random() * 2.5, tw: Math.random() * 6 });
      }
      objects = ASTROS.slice(0, 5).map((a, idx) => ({
        ...a,
        x: w * (0.16 + idx * 0.17),
        y: h * (0.22 + (idx % 2) * 0.22),
        r: 30,
        pulse: 0
      }));
      rocketY = h - 68;
    }

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10) return;
      canvas.width = Math.max(320, Math.floor(rect.width));
      canvas.height = Math.max(250, Math.floor(rect.height));
      setupSky(canvas.width, canvas.height);
    }

    function launchRocket(sec) {
      if (phase !== 'pad') return;
      phase = 'launch';
      RL.playTone(261.63, 0.18, 'triangle', 0.14, 0);
      RL.playTone(392.0, 0.18, 'triangle', 0.15, 0.18);
      RL.playTone(523.25, 0.34, 'triangle', 0.17, 0.36);
      RL.bounceGuide('rocket-guide', 'Três, dois, um! Decolar!');
      RL.speak('Três, dois, um! Decolar!');
      const btn = sec && sec.querySelector('#rocket-launch-btn');
      if (btn) btn.style.display = 'none';
    }

    function tick() {
      if (RL.state.view !== 'rocket') { raf = null; return; }
      const w = canvas.width, h = canvas.height;
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#0F172A');
      grad.addColorStop(1, '#1E1B4B');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const now = performance.now() * 0.004;
      stars.forEach((s) => {
        if (phase === 'launch' || phase === 'space') s.y += phase === 'launch' ? 4.2 : 0.7;
        if (s.y > h) { s.y = 0; s.x = Math.random() * w; }
        const alpha = 0.45 + 0.55 * Math.abs(Math.sin(now + s.tw));
        ctx.fillStyle = `rgba(255, 250, 205, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      if (phase === 'pad') {
        ctx.fillStyle = '#334155';
        ctx.fillRect(0, h - 28, w, 28);
      } else if (phase === 'launch') {
        rocketY -= 3.2;
        if (rocketY <= h * 0.62) {
          phase = 'space';
          const sec = document.getElementById('view-rocket');
          RL.bounceGuide('rocket-guide', 'Estamos no espaço! Toque nos planetas e estrelas!');
        }
      }

      if (phase === 'space' || phase === 'arrived') {
        objects.forEach((o, i) => {
          o.y += Math.sin(now * 0.4 + i) * 0.25;
          if (o.pulse > 0) o.pulse = Math.max(0, o.pulse - 0.04);
          ctx.save();
          ctx.translate(o.x, o.y);
          const sc = 1 + o.pulse * 0.35;
          ctx.scale(sc, sc);
          ctx.font = '44px serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(o.emoji, 0, 0);
          ctx.restore();
        });
      }

      // Desenha o foguete
      ctx.save();
      const wobble = phase === 'launch' ? Math.sin(now * 6) * 2.5 : 0;
      ctx.translate(w * 0.5 + wobble, rocketY);
      if (phase === 'launch' || phase === 'space') {
        ctx.font = '26px serif';
        ctx.textAlign = 'center';
        ctx.fillText('🔥', 0, 34);
      }
      ctx.font = '56px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🚀', 0, 0);
      ctx.restore();

      raf = requestAnimationFrame(tick);
    }

    RL.registerGame({
      id: 'rocket',
      cat: 'logic',
      cardClass: 'rocket',
      avatar: 'rick',
      emoji: '🚀',
      title: 'Viagem Espacial',
      desc: 'Decole o foguete do Rick e descubra a Lua e os planetas',
      openSpeak: 'Cinco, quatro, três, dois, um! Decolar!',
      buildView(sec) {
        phase = 'pad';
        found = 0;
        sec.innerHTML = `
          <div class="game-stage">
            <div class="stage-header">
              <div id="rocket-guide" class="character-guide">
                <img src="${RL.rickAvatarSrc}" alt="Rick">
                <span class="guide-text">Aperte DECOLAR para viajar pelo espaço!</span>
              </div>
              <div class="stage-tools">
                <div class="score-pill">⭐ <span id="rocket-score">0/5</span></div>
                <button class="adv-action-btn" id="rocket-reset-btn">🛸 Novo Voo</button>
              </div>
            </div>
            <div class="adv-stage">
              <div class="adv-pill-row">
                <button class="adv-action-btn" id="rocket-launch-btn" style="background:linear-gradient(135deg,#FDE047,#FB923C);border-color:#F59E0B;font-size:20px;padding:12px 26px;">
                  🚀 DECOLAR!
                </button>
              </div>
              <div class="adv-canvas-wrap" style="border-color:#818CF8;background:#0F172A;">
                <canvas class="adv-canvas" id="rocket-canvas"></canvas>
              </div>
            </div>
          </div>
        `;

        canvas = sec.querySelector('#rocket-canvas');
        ctx = canvas.getContext('2d');

        sec.querySelector('#rocket-launch-btn').addEventListener('click', () => launchRocket(sec));

        canvas.addEventListener('pointerdown', (e) => {
          const pt = RL.getCanvasPt(canvas, e);
          if (phase === 'pad') {
            launchRocket(sec);
            return;
          }
          if (phase !== 'space' && phase !== 'arrived') return;
          let hit = false;
          objects.forEach((o) => {
            if (!hit && Math.hypot(pt.x - o.x, pt.y - o.y) <= 44) {
              hit = true;
              o.pulse = 1;
              found++;
              const sc = sec.querySelector('#rocket-score');
              if (sc) sc.textContent = `${Math.min(5, found)}/5`;
              RL.playPop(found, true);
              RL.bounceGuide('rocket-guide', o.speak);
              RL.speak(o.speak);
              if (found === 5) {
                phase = 'arrived';
                RL.launchConfetti();
                RL.playCelebrate();
                setTimeout(() => {
                  if (RL.state.view === 'rocket') {
                    RL.bounceGuide('rocket-guide', 'Você chegou na Lua! Que aventura!');
                    RL.speak('Você chegou na Lua! Que aventura!');
                  }
                }, 950);
              }
            }
          });
          if (!hit) RL.playPop(2);
        });

        sec.querySelector('#rocket-reset-btn').addEventListener('click', () => {
          phase = 'pad';
          found = 0;
          if (canvas) setupSky(canvas.width, canvas.height);
          const sc = sec.querySelector('#rocket-score');
          if (sc) sc.textContent = '0/5';
          const btn = sec.querySelector('#rocket-launch-btn');
          if (btn) btn.style.display = 'inline-flex';
          RL.playPop(1);
          RL.bounceGuide('rocket-guide', 'Pronto para outra viagem espacial!');
          RL.speak('Pronto para uma nova viagem espacial!');
        });
      },
      onOpen() {
        resize();
        if (!raf) raf = requestAnimationFrame(tick);
      },
      onResize: resize
    });
  })();
})();
