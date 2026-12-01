(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, p) => a + (b - a) * p;
  function interval(value, from, to) {
    const p = clamp((value - from) / (to - from));
    return p * p * (3 - 2 * p);
  }

  // Door and window apertures are [center x, center y, width, height] in the cropped exterior. Surface coordinates
  // refer to the full 1920 × 1080 interior artboard, in fractional units.
  const destinations = [
    { id: 'bank', window: [.515,.648,.141,.256], surface: [.66,.34,.49,.43], tilt: -5, side: -1 },
    { id: 'school', window: [.511,.579,.059,.132], surface: [.425,.35,.34,.33], tilt: 0, side: 1 },
    { id: 'university', window: [.516,.358,.366,.380], surface: [.40,.35,.40,.46], tilt: 0, side: -1 },
    { id: 'hospital', window: [.512,.887,.158,.167], surface: [.63,.34,.42,.32], tilt: 0, side: 1 },
    { id: 'tech', window: [.310,.668,.318,.132], surface: [.66,.32,.46,.38], tilt: 0, side: -1 }
  ];
  const stops = destinations.map(config => ({
    ...config, section: byId(config.id), board: byId(config.id + '-board')
  }));
  const stage = byId('stage'), desk = byId('desk'), computer = byId('computer');
  const world = byId('world'), interior = byId('interior'), room = byId('room');
  const jeep = byId('jeep'), gates = byId('gates'), building = byId('building');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const clouds = document.querySelector('.clouds');
  const farHills = document.querySelector('.hills.far');
  const nearHills = document.querySelector('.hills.near');
  const asset = name => 'assets/' + name + '.svg';
  // Move the illustrator's six brushstrokes down the road in perspective.
  stage.hidden = false;
  const marks = [...byId('marks').children].map(path => ({path, box: path.getBBox()}));
  const horizon = 681.56 / 1080;
  const roadCenter = 978 / 1920;
  let width, height, inset, lower, introLength, finish, spinner, computerBox;
  const blocks = [...document.querySelectorAll('.charts, .passage')];
  let activeArt = null, scheduled = false;

  function measure() {
    width = document.documentElement.clientWidth;
    height = stage.clientHeight;
    inset = 0;
    lower = height;
    introLength = byId('opening').offsetHeight;
    finish = byId('closing').offsetTop;
    computer.style.transform = 'none';
    computerBox = computer.getBoundingClientRect();
    const bounds = byId('spinner').getBoundingClientRect();
    spinner = { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2, cell: bounds.width / 3 };
    for (const stop of stops) {
      stop.start = stop.section.offsetTop;
      stop.top = stop.start + stop.board.offsetTop;
      stop.enter = stop.top - inset;
      stop.bottom = stop.top + stop.board.offsetHeight;
      stop.leave = Math.max(stop.enter + 1, stop.bottom - lower);
    }
    for (const block of blocks) {
      const stop = stops.find(item => item.board.contains(block));
      block.revealAt = stop.top + block.offsetTop - height;
    }
    paint();
  }

  function landscape(day, travel) {
    const dusk = interval(day, .47, .96);
    world.style.setProperty('--dusk', dusk);
    world.style.setProperty('--twilight', (dusk * 100) + '%');
    byId('sun').style.left = mix(18, roadCenter * 100, day) + '%';
    byId('sun').style.top = mix(23, 48, day) - 9 * Math.sin(Math.PI * day) + '%';
    const drift = preference.matches ? Math.round(day * 5) / 5 : day;
    clouds.style.left = (-170.84 * drift) + '%';
    farHills.style.left = (-87.5 * drift) + '%';
    nearHills.style.left = (-118.75 * drift) + '%';
    marks.forEach(({path, box}, i) => {
      const progress = (1 - i / marks.length + travel * .46) % 1;
      const depth = progress ** 1.8;
      const scale = Math.max(.001, depth * 45 / box.width);
      const x = 978 - (box.x + box.width / 2) * scale;
      const y = 681.56 + depth * 510 - box.y * scale;
      path.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + scale + ')');
    });
  }

  function vehicle(scale, rise, bounce = 0, shift = 0) {
    jeep.style.setProperty('--bounce', bounce + 'px');
    jeep.style.transform = 'translate(calc(-50% + ' + shift + 'px),' + rise + 'px) scale(' + scale + ')';
  }
  function showOpening(y) {
    const p = clamp(y / introLength), quiet = preference.matches;
    desk.style.visibility = p < .43 ? 'visible' : 'hidden';
    stage.style.opacity = quiet ? Number(p >= .46) : interval(p, .065, .14);
    interior.style.opacity = 0;
    building.style.visibility = 'hidden';
    world.hidden = false;
    world.style.transform = 'none';
    gates.style.visibility = p < .96 ? 'visible' : 'hidden';
    let opening = interval(p, .42,.63), through = interval(p,.70,.96);
    if (quiet) {
      stage.style.clipPath = p < .46 ? 'inset(50%)' : 'none';
      opening = Number(p >= .58); through = Number(p >= .78);
      computer.style.transform = 'none';
    } else {
      const pan = interval(p,.025,.32), zoom = interval(p,.035,.42);
      const cx = mix(spinner.x,width*.5,pan), cy = mix(spinner.y,height*.5,pan);
      const scale = Math.exp(zoom * Math.log((Math.max(width,height)*1.16) / Math.max(1,spinner.cell)));
      const size = spinner.cell * scale / 2;
      computer.style.transformOrigin = (spinner.x-computerBox.left) + 'px ' + (spinner.y-computerBox.top) + 'px';
      computer.style.transform = 'translate(' + (cx-spinner.x) + 'px,' + (cy-spinner.y) + 'px) scale(' + scale + ')';
      stage.style.clipPath = p >= .42 ? 'none' : 'inset(' + [cy-size,width-cx-size,height-cy-size,cx-size].map(v => Math.max(0,v)+'px').join(' ') + ')';
    }
    const gateFit = Math.min(width/1920, height/1080);
    const gateWidth = 1920 * gateFit;
    // Match the 544-unit opening between the hinges to the two edges of the
    // illustrated road at that depth. Both road edges are quadratic Béziers.
    const roadSpan = 544 * gateFit * 1920 / width;
    const t = (roadSpan - 4) / (505 + Math.sqrt(505 ** 2 + 137 * (roadSpan - 4)));
    const roadY = mix(mix(681.56, 893, t), mix(893, 1082, t), t);
    const roadX = mix(mix(978, 989.5, t), mix(989.5, 984.5, t), t);
    const x = roadX / 1920 * width - 984 * gateFit;
    const yOffset = roadY / 1080 * height - 1003 * gateFit;
    const passScale = 1 + Math.max(width, height) / (150 * gateFit);
    Object.assign(gates.style, {
      width: gateWidth + 'px', height: (1080 * gateFit) + 'px',
      left: x + 'px', top: yOffset + 'px',
      transformOrigin: (984 * gateFit) + 'px ' + (690 * gateFit) + 'px',
      transform: 'scale(' + (quiet ? 1 : passScale ** through) + ')'
    });
    for (const [id, hinge, sign] of [['west',710,1],['east',1256,-1]]) {
      byId(id).style.transformOrigin = (hinge * gateFit) + 'px 65%';
      byId(id).style.transform = 'perspective(1200px) rotateY('+sign*opening*86+'deg)';
    }
    jeep.style.opacity = quiet ? Number(p >= .72) : interval(p,.58,.70);
    const arrival = quiet ? Number(p >= .72) : interval(p,.58,.76);
    vehicle(1-through*.13,(1-arrival)*height*.42,0);
    landscape(0, quiet ? 0 : through);
  }

  // Keep each decoded image pair together. Reusing img.src can paint the
  // previous room (or a magnified, empty doorway) while the new SVG loads.
  function prepareArt(stop) {
    if (stop.art) return;
    const exterior = new Image(), inside = new Image();
    exterior.alt = inside.alt = '';
    exterior.src = asset(stop.id);
    inside.src = asset(stop.id + '-room');
    stop.art = {exterior, inside, ready: false};
    stop.section.classList.add('awaiting-art');
    Promise.all([exterior.decode(), inside.decode()]).then(() => {
      stop.art.ready = true;
      stop.section.classList.remove('awaiting-art');
      requestPaint();
    }).catch(() => {
      // The reporting remains readable against its fallback surface.
    });
  }

  function showRoom(stop, entrance, approach) {
    prepareArt(stop);
    if (!stop.art.ready) {
      building.style.visibility = interior.style.visibility = 'hidden';
      world.hidden = false;
      world.style.transform = 'none';
      return;
    }
    if (activeArt !== stop.art) {
      activeArt = stop.art;
      building.replaceChildren(activeArt.exterior);
      room.replaceChildren(activeArt.inside);
    }
    const quiet = preference.matches;
    const depth = quiet ? (approach < .45 || approach > 1.6 ? 0 : 1) : approach;
    const aspect = {bank:752/712, school:714/508, university:992/534, hospital:704/554, tech:548/792}[stop.id];
    const bw = Math.min(width * .32, height * .56 * aspect) * depth;
    const bh = bw / aspect;
    const shoulder = width * (roadCenter + stop.side * .167 * depth);
    const bx = stop.side < 0 ? shoulder - bw : shoulder;
    const by = height * (horizon + .17 * depth) - bh;
    Object.assign(building.style, {visibility: depth > 0 ? 'visible' : 'hidden',
      width: bw+'px', height: bh+'px', left: bx+'px', top: by+'px'});

    if (!depth) {
      interior.style.visibility = 'hidden';
      world.hidden = false;
      world.style.transform = 'none';
      return;
    }

    // Project the window and its interior through the same camera. As the
    // aperture crosses each screen edge, that edge stops clipping the room.
    const [ax, ay, aw, ah] = stop.window;
    const wx = bx + bw * ax, wy = by + bh * ay;
    const zoom = quiet ? Number(entrance > .42) : interval(entrance, 0, .64);
    const magnify = (1.04 * Math.max(width / (aw*bw), height / (ah*bh))) ** zoom;
    const cx = mix(wx, width/2, zoom), cy = mix(wy, height/2, zoom);
    const pw = aw * bw * magnify, ph = ah * bh * magnify;
    // Once the room covers the viewport, release the enlarged outdoor layer.
    world.hidden = zoom === 1;
    world.style.transform = world.hidden ? 'none' : 'translate(' + (cx-wx*magnify) + 'px,' + (cy-wy*magnify) + 'px) scale(' + magnify + ')';
    interior.style.visibility = 'visible';
    interior.style.opacity = quiet ? zoom : interval(zoom, .08, .65);
    const clip = [cy-ph/2, width-cx-pw/2, height-cy-ph/2, cx-pw/2];
    interior.style.clipPath = 'inset(' + clip.map(n => Math.max(0,n)+'px').join(' ') + ')';

    const [sx,sy,sw,sh] = stop.surface;
    const fit = Math.max(width/1920,height/1080);
    const rw = 1920*fit, rh = 1080*fit;
    const initialX = clamp(width/2-sx*rw,width-rw,0);
    const initialY = clamp(height/2-sy*rh,height-rh,0);
    const straighten = quiet ? Number(entrance >= .85) : interval(entrance, .67, .99);
    const target = Math.max(width/(rw*sw),height/(rh*sh))*1.09;
    const framed = Math.min(1, Math.max(pw/width, ph/height));
    const scale = framed * target ** straighten;
    const centerX = cx + (initialX+sx*rw-width/2) * framed * (1-straighten);
    const centerY = cy + (initialY+sy*rh-height/2) * framed * (1-straighten);
    Object.assign(room.style,{width:rw+'px',height:rh+'px',left:'0',top:'0',
      transform:'translate('+centerX+'px,'+centerY+'px) rotate('+(stop.tilt*straighten)+'deg) scale('+scale+') translate('+(-sx*rw)+'px,'+(-sy*rh)+'px)'});
  }

  function paint() {
    scheduled = false;
    const y = Math.max(0,window.scrollY);
    let current = null;
    for (const stop of stops) {
      if (y >= stop.start) current = stop;
      const edge = Math.min(56, height*.07);
      const active = y >= stop.enter-edge && y <= stop.leave+edge;
      stop.board.classList.toggle('active',active);
      if (active) {
        const opacity = Math.min(interval(y,stop.enter-edge,stop.enter),1-interval(y,stop.leave,stop.leave+edge));
        stop.board.style.opacity = preference.matches ? Number(opacity > .5) : opacity;
        stop.board.style.setProperty('--cut-top',Math.max(0,inset-(stop.top-y))+'px');
        stop.board.style.setProperty('--cut-bottom',Math.max(0,stop.bottom-y-lower)+'px');
      }
    }
    for (const block of blocks) {
      block.style.opacity = preference.matches ? 1 : interval(y, block.revealAt, block.revealAt + Math.min(120, height * .16));
    }
    if (!current) { showOpening(y); return; }
    desk.style.visibility = 'hidden'; stage.style.opacity = 1; stage.style.clipPath = 'none';
    gates.style.visibility = 'hidden'; jeep.style.opacity = 1;
    const i = stops.indexOf(current);
    const end = stops[i+1]?.start ?? (current.start + current.section.offsetHeight);
    const arriving = y <= current.enter;
    const travelingOut = y > current.leave;
    const phase = arriving ? clamp((y-current.start)/(current.enter-current.start))
      : travelingOut ? clamp((y-current.leave)/(end-current.leave)) : 1;
    const entrance = arriving ? interval(phase,.42,1) : travelingOut ? 1-interval(phase,0,.59) : 1;
    const approach = arriving ? interval(phase,.03,.45) : travelingOut ? 1 + 2.4 * interval(phase,.56,1) : 1;
    const travel = i + (arriving ? .52*interval(phase,0,.42) : .52 + (travelingOut ? .48*interval(phase,.62,1) : 0));
    const finale = i === stops.length-1 ? interval(y, end, finish-height) : 0;
    const drive = preference.matches ? Number(finale >= .5) : finale;
    const day = (travel + finale) / (stops.length + 1);
    const distance = travel * 3 + 1 + drive * 4;
    landscape(day, preference.matches ? 0 : distance);
    showRoom(current, entrance, approach);
    const bounce = preference.matches ? 0 : Math.sin(distance * 32) * 2.6 * (arriving ? 1-approach : interval(phase,.56,.88)) * (1-drive);
    vehicle(.87 * (1-drive), (horizon-.97)*height*drive, bounce, (roadCenter-.5)*width*drive);
  }

  function requestPaint() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(paint); }
  }
  // Load each stop's published charts before the camera reaches the reading surface.
  function loadChart(figure) {
    const mount = figure.querySelector('.chart-mount');
    const dark = !!figure.closest('.bank, .school');
    const script = document.createElement('script');
    script.src = figure.querySelector('.chart-link').href + 'embed.js';
    script.dataset.transparent = 'true';
    script.dataset.dark = String(dark);
    const observer = new MutationObserver(() => {
      const chart = mount.querySelector('.datawrapper-script-embed > :first-child');
      if (!chart?.shadowRoot) return;
      const fonts = document.createElement('style');
      fonts.textContent = `
        :host, .web-component-body * { font-family: Georgia, "Times New Roman", serif !important; }
        .block-source a, .block-attribution a, .block-get-data a {
          color: ${dark ? '#fff4d9' : '#193c46'} !important;
          text-decoration: underline;
        }
      `;
      chart.shadowRoot.append(fonts);
      mount.classList.add('ready');
      observer.disconnect();
    });
    observer.observe(mount, {childList: true, subtree: true});
    script.onerror = () => { mount.classList.add('failed'); observer.disconnect(); };
    mount.append(script);
  }
  const preload = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      preload.unobserve(entry.target);
      prepareArt(stops.find(stop => stop.section === entry.target));
      entry.target.querySelectorAll('figure').forEach(loadChart);
    }
  }, {rootMargin: '100% 0px'});
  prepareArt(stops[0]);
  stops.forEach(stop => preload.observe(stop.section));

  document.documentElement.classList.add('enhanced');
  window.addEventListener('scroll',requestPaint,{passive:true});
  window.addEventListener('resize',measure);
  window.addEventListener('pageshow',measure);
  preference.addEventListener('change',measure);
  const observer = new ResizeObserver(measure);
  stops.forEach(stop => observer.observe(stop.board));
  document.querySelector('.skip').addEventListener('click',event => {
    event.preventDefault(); window.scrollTo(0,stops[0].enter); paint(); stops[0].board.focus({preventScroll:true});
  });
  document.addEventListener('focusin', event => {
    const row = event.target.closest('.charts');
    if (!row) return;
    const stop = stops.find(item => item.board.contains(row));
    const top = stop.top + row.offsetTop;
    if (top < window.scrollY + inset || top + row.offsetHeight > window.scrollY + lower) {
      window.scrollTo(0,clamp(top-inset,stop.enter,stop.leave));
      paint();
    }
  });
  measure();
})();
