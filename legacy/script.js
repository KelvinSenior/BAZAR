document.addEventListener('DOMContentLoaded', () => {
  const plate = document.getElementById('plate');
  const tray = document.getElementById('tray');
  const stackCountEl = document.getElementById('stackCount');
  const undoBtn = document.getElementById('undoBtn');
  const resetBtn = document.getElementById('resetBtn');
  const createBtn = document.getElementById('createBtn');
  const welcomeUser = document.getElementById('welcomeUser');
  const logoutBtn = document.getElementById('logoutBtn');

  let stack = [];
  const PLACED_HEIGHT = 64; // px nominal height for each placed ingredient
  const PLACED_OVERLAP = 0.85; // fraction of overlap between stacked items (0.85 = 85%)

  // optional sound (use Howler if file present, otherwise synthesize short pop)
  let dropSound = null;
  if (window.Howl) {
    try { dropSound = new Howl({ src: ['sounds/drop.mp3'] }); } catch(e) { dropSound = null }
  }

  // WebAudio fallback pop
  let audioCtx = null;
  function playPop(){
    if (dropSound && typeof dropSound.play === 'function') { try{ dropSound.play(); return }catch(e){} }
    try{
      if (!audioCtx) audioCtx = new (window.AudioContext||window.webkitAudioContext)();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(600, audioCtx.currentTime);
      g.gain.setValueAtTime(0.001, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.3, audioCtx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
      o.connect(g); g.connect(audioCtx.destination); o.start();
      o.stop(audioCtx.currentTime + 0.22);
    }catch(e){ /* ignore */ }
  }

  function updateStackCount(){ if(stackCountEl) stackCountEl.textContent = stack.length }

  function createPlaceholderDataURL(type){
    const color = { 'bun-top':'#f8c179','bun-bottom':'#f4b05a','patty':'#6b4330','cheese':'#ffd55a','lettuce':'#9bd77d','tomato':'#ff6b6b' }[type] || '#cfcfcf';
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><rect rx='24' width='100%' height='100%' fill='${color}'/><text x='50%' y='52%' font-size='34' text-anchor='middle' fill='#fff' font-family='Arial' dy='.3em'>${type.split('-')[0]}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  // Resolve an asset URL by trying multiple extensions; returns first that loads or placeholder
  function resolveAsset(type, preferred){
    const candidates = [];
    if (preferred) candidates.push(preferred);
    // common extensions and naming patterns
    const base = `assets/${type}`;
    ['.svg','.png','.webp','.jpg','.jpeg'].forEach(ext => candidates.push(base + ext));
    // retina variants
    ['@2x.png','@2x.webp'].forEach(ext => candidates.push(base + ext));

    return new Promise(resolve => {
      let i = 0;
      function tryNext(){
        if (i >= candidates.length) { resolve(createPlaceholderDataURL(type)); return }
        const url = candidates[i++];
        const img = new Image();
        img.onload = () => resolve(url);
        img.onerror = () => tryNext();
        img.src = url;
      }
      tryNext();
    });
  }

  // ensure tray images show fallback if missing
  document.querySelectorAll('.ingredient img').forEach(img => {
    img.addEventListener('error', () => {
      const parent = img.closest('.ingredient');
      const type = parent && parent.dataset ? parent.dataset.type : 'item';
      img.src = createPlaceholderDataURL(type);
    });
  });

  // Only initialize drag/drop if interact is present and plate exists
  if (window.interact && plate) {
    interact('.ingredient').draggable({
      inertia: true,
      autoScroll: true,
      listeners: {
        start (event) {
          event.target.classList.add('dragging');
          event.target.dataset.dragging = 'true';
          if (!event.target.dataset.x) { event.target.dataset.x = 0; event.target.dataset.y = 0 }
        },
        move (event) {
          const target = event.target;
          const x = (parseFloat(target.dataset.x) || 0) + event.dx;
          const y = (parseFloat(target.dataset.y) || 0) + event.dy;
          target.style.transform = `translate(${x}px, ${y}px)`;
          target.dataset.x = x;
          target.dataset.y = y;
        },
        end (event) {
          const target = event.target;
          const dropped = target.dataset.dropped === 'true';
          target.classList.remove('dragging');
          target.style.transition = 'transform .25s ease';
          target.style.transform = 'none';
          target.dataset.x = 0; target.dataset.y = 0;
          setTimeout(()=>{ target.style.transition = ''; }, 260);
          if (dropped) { delete target.dataset.dropped; }
        }
      }
    });

    interact('#plate').dropzone({
      accept: '.ingredient',
      overlap: 0.35,
      ondropactivate (event) { event.target.classList.add('drop-active'); },
      ondragenter (event) {
        event.target.classList.add('drop-target');
        event.relatedTarget.classList.add('can-drop');
        event.target.classList.add('drop-active');
      },
      ondragleave (event) {
        event.target.classList.remove('drop-target');
        event.relatedTarget.classList.remove('can-drop');
      },
      ondrop (event) {
        const dragged = event.relatedTarget;
        dragged.dataset.dropped = 'true';
        const type = dragged.dataset.type || 'item';
        const preferred = dragged.dataset.src || (dragged.querySelector('img') && dragged.querySelector('img').src);
        addToPlate({type, preferred});
        playPop();
      },
      ondropdeactivate (event) { event.target.classList.remove('drop-active'); event.target.classList.remove('drop-target'); }
    });
  }

  async function addToPlate({type, preferred}){
    if (!plate) return;
    const img = new Image();
    const src = await resolveAsset(type, preferred);
    img.src = src;
    img.className = 'plate-item pop-in';
    img.alt = type;
    img.style.height = PLACED_HEIGHT + 'px';
    img.dataset.type = type;
    // bottom offset: compute spacing so items overlap by PLACED_OVERLAP
    const spacing = PLACED_HEIGHT * (1 - PLACED_OVERLAP);
    const bottom = Math.round(stack.length * spacing);
    // small x offset and slight rotation per item to look natural
    const offset = Math.min(stack.length * 3, 18);
    const rot = (Math.random() * 8 - 4).toFixed(2); // -4..4 deg
    img.style.bottom = bottom + 'px';
    img.style.transform = `translateX(-50%) translateX(${offset}px) rotate(${rot}deg)`;
    img.style.zIndex = 100 + stack.length;
    img.addEventListener('load', ()=>{ img.classList.add('loaded') });
    plate.appendChild(img);

    // make the newly placed item draggable so user can reposition on plate
    makePlateItemDraggable(img);

    // small settle animation (translateY for a falling feel)
    img.style.transition = 'transform .18s ease, opacity .18s ease';
    setTimeout(()=>{ img.style.transform = `translateX(-50%) translateX(${offset}px) rotate(${rot}deg)`; }, 12);
    stack.push({el: img, type});
    updateStackCount();
  }

  // Undo
  if (undoBtn) undoBtn.addEventListener('click', ()=>{
    if (!stack.length) return;
    const last = stack.pop();
    if (last && last.el && last.el.parentElement) last.el.parentElement.removeChild(last.el);
    updateStackCount();
  });

  // tray dropzone also accepts plate items so they can be dragged back out
  if (window.interact && tray) {
    interact('#tray').dropzone({
      accept: '.plate-item',
      overlap: 0.25,
      ondragenter(event){
        event.target.classList.add('drop-target');
        event.relatedTarget.classList.add('can-drop');
      },
      ondragleave(event){
        event.target.classList.remove('drop-target');
        event.relatedTarget.classList.remove('can-drop');
      },
      ondrop(event){
        const el = event.relatedTarget;
        // remove from plate and stack
        if (el && el.parentElement === plate) {
          plate.removeChild(el);
          stack = stack.filter(item => item.el !== el);
          updateStackCount();
        }
      },
      ondropdeactivate(event){
        event.target.classList.remove('drop-target');
      }
    });
  }

  // Reset
  if (resetBtn) resetBtn.addEventListener('click', ()=>{
    while(stack.length){ const it = stack.pop(); if (it.el && it.el.parentElement) it.el.parentElement.removeChild(it.el); }
    updateStackCount();
  });

  // Create Dish (log to console)
  if (createBtn) createBtn.addEventListener('click', ()=>{
    const types = stack.map(s => s.type);
    console.log('BAZAR Dish:', types);
    alert('Dish logged to console. See developer console.');
  });

  // show user info if available
  if (welcomeUser) {
    const user = sessionStorage.getItem('bazar_user');
    if (user) {
      try{
        const u = JSON.parse(user);
        welcomeUser.textContent = `Hi, ${u.name}`;
        if (logoutBtn) logoutBtn.addEventListener('click', ()=>{ sessionStorage.removeItem('bazar_user'); location.href = 'index.html'; });
      }catch(e){ /* ignore */ }
    }
  }

  // helper: make a plate item draggable within the plate boundary
  function makePlateItemDraggable(el){
    if (!window.interact || !plate) return;
    interact(el).draggable({
      inertia: true,
      autoScroll: true,
      listeners: {
        start(event){
          const t = event.target;
          t.classList.add('dragging');
          // record current transform so that any previous reposition is preserved
          t.dataset.origTransform = t.style.transform || t.dataset.origTransform || '';
          // bring to front while moving
          t.style.zIndex = 10000;
          // reset incremental offsets; we'll add them onto origTransform
          t.dataset.x = 0;
          t.dataset.y = 0;
        },
        move(event){
          const t = event.target;
          const x = (parseFloat(t.dataset.x) || 0) + event.dx;
          const y = (parseFloat(t.dataset.y) || 0) + event.dy;
          const base = t.dataset.origTransform || '';
          t.style.transform = `${base} translate(${x}px, ${y}px)`;
          t.dataset.x = x;
          t.dataset.y = y;
        },
        end(event){
          const t = event.target;
          t.classList.remove('dragging');
          // store the new combined transform as the base for next drag
          t.dataset.origTransform = t.style.transform || '';
          // lower zIndex back to original stack position
          const idx = stack.findIndex(item=>item.el===t);
          t.style.zIndex = idx >= 0 ? (100 + idx) : '';
          // reset incremental translation
          t.dataset.x = 0; t.dataset.y = 0;
        }
      }
    });
  }

  // defensive: if interact isn't loaded and plate exists, show message
  if (plate && !window.interact) {
    console.error('interact.js not loaded. Drag & drop will not work.');
    const warn = document.createElement('div');
    warn.style.background = '#fff3cd';warn.style.color='#664d03';warn.style.padding='12px';warn.style.borderRadius='8px';warn.style.margin='12px';warn.textContent='Warning: interact.js failed to load — drag & drop disabled.';
    document.body.insertBefore(warn, document.body.firstChild);
  }

});
