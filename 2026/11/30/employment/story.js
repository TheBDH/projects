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
    { id: 'hospital', window: [.519,.521,.065,.108], surface: [.63,.34,.42,.32], tilt: 0, side: 1 },
    { id: 'tech', roomRevision: 2, window: [.310,.668,.318,.132], surface: [.477,.335,.54,.41], tilt: 0, side: -1 }
  ];
  const stops = destinations.map(config => ({
    ...config, section: byId(config.id), board: byId(config.id + '-board'),
    blocks: [...byId(config.id + '-board').querySelectorAll('figure, .passage')]
  }));
  const stage = byId('stage'), desk = byId('desk'), computer = byId('computer');
  const computerArt = byId('computer-art'), computerContent = byId('computer-content');
  const world = byId('world'), canvas = byId('architecture');
  const context = canvas.getContext('2d');
  if (!context) return;
  const jeep = byId('jeep'), gates = byId('gates');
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
  let width, height, introLength, finish, spinner, computerBox;
  const blocks = stops.flatMap(stop => stop.blocks);
  let resizeAnchor, anchorScrollY, pageHeight;
  let scheduled = false, paintedStop = null, paintedEntrance, paintedDepth, paintedQuiet, paintedDusk;

  // Capture against the previous layout: by the time resize fires the DOM has
  // already reflowed. On the road the landmark is a camera phase; in a room
  // it is the paragraph or figure the reader can actually see.
  function readingPosition(y) {
    function between(start, end) {
      const fraction = clamp((y - start()) / Math.max(1, end() - start()));
      return () => mix(start(), end(), fraction);
    }
    if (y < introLength) return between(() => 0, () => introLength);
    for (const stop of stops) {
      if (y < stop.enter) return between(() => stop.start, () => stop.enter);
      if (y <= stop.leave) {
        const eye = Math.min(150, height * .2);
        const block = stop.blocks.find(el => el.pageTop + el.pageHeight > y + eye);
        if (block) {
          const topOnScreen = block.pageTop - y;
          if (block.matches('figure') && topOnScreen < 0) {
            const fraction = clamp((eye - topOnScreen) / block.pageHeight);
            return () => block.pageTop + fraction * block.pageHeight - eye;
          }
          return () => block.pageTop - topOnScreen;
        }
        const remaining = stop.leave - y;
        return () => stop.leave - remaining;
      }
      if (y < stop.end) return between(() => stop.leave, () => stop.end);
    }
    const last = stops[stops.length - 1];
    if (y < finish - height) return between(() => last.end, () => finish - height);
    const creditsTop = finish - y;
    return () => finish - creditsTop;
  }

  function measure() {
    const y = window.scrollY;
    const sameViewport = width === document.documentElement.clientWidth && height === stage.clientHeight;
    // A shorter document can clamp scrollY before the resize event is delivered.
    // In that case the last painted reading position is the one to restore.
    if (height && sameViewport && Math.abs(y - anchorScrollY) > 1 &&
        y < document.documentElement.scrollHeight - window.innerHeight - 1) {
      resizeAnchor = readingPosition(y);
    }
    width = document.documentElement.clientWidth;
    height = stage.clientHeight;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * pixelRatio), pixelHeight = Math.round(height * pixelRatio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      paintedStop = null;
    }
    introLength = byId('opening').offsetHeight;
    finish = byId('closing').offsetTop;
    computerContent.removeAttribute('style');
    computerBox = computer.getBoundingClientRect();
    Object.assign(computerArt.style, {
      left: -computerBox.left + 'px', top: -computerBox.top + 'px',
      width: width + 'px', height: height + 'px'
    });
    const bounds = byId('spinner').getBoundingClientRect();
    spinner = { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2, cell: bounds.width / 3 };
    for (const stop of stops) {
      stop.start = stop.section.offsetTop;
      stop.end = stop.start + stop.section.offsetHeight;
      stop.enter = stop.start + stop.board.offsetTop;
      // The trailing viewport of padding keeps the room parked until the final line scrolls past the top.
      const lastBlock = stop.board.lastElementChild;
      stop.leave = stop.enter + lastBlock.offsetTop + lastBlock.offsetHeight;
    }
    for (const block of blocks) {
      const bounds = block.getBoundingClientRect();
      block.pageTop = window.scrollY + bounds.top;
      block.pageHeight = bounds.height;
      block.revealAt = block.pageTop - height;
    }
    pageHeight = document.documentElement.scrollHeight;
    if (resizeAnchor) {
      const target = clamp(resizeAnchor(), 0, document.documentElement.scrollHeight - window.innerHeight);
      if (Math.abs(target - window.scrollY) > 1) window.scrollTo(0, target);
    }
    anchorScrollY = window.scrollY;
    paint();
  }

  function landscape(day, travel) {
    // The sky, sun and clouds all repaint when dusk changes, so step it in 1% increments
    // instead of repainting them on every scroll frame.
    const dusk = Math.round(interval(day, .47, .96) * 100) / 100;
    if (dusk !== paintedDusk) {
      paintedDusk = dusk;
      world.style.setProperty('--dusk', dusk);
      world.style.setProperty('--twilight', (dusk * 100) + '%');
    }
    // Move the scenery with translate, which the compositor can apply without layout or repaint.
    const sunX = mix(18, roadCenter * 100, day) / 100 * width;
    const sunY = (mix(23, 48, day) - 9 * Math.sin(Math.PI * day)) / 100 * height;
    byId('sun').style.translate = sunX + 'px ' + sunY + 'px';
    const drift = preference.matches ? Math.round(day * 5) / 5 : day;
    clouds.style.translate = (-1.7084 * width * drift) + 'px 0';
    farHills.style.translate = (-.875 * width * drift) + 'px 0';
    nearHills.style.translate = (-1.1875 * width * drift) + 'px 0';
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
  // Size the lettering at its displayed resolution. Project the
  // illustration into a viewport-sized SVG so deep zooms only paint visible paths.
  function frameComputer(scale, cx, cy) {
    const left = cx + (computerBox.left - spinner.x) * scale;
    const top = cy + (computerBox.top - spinner.y) * scale;
    const drawnWidth = computerBox.width * scale, drawnHeight = computerBox.height * scale;
    Object.assign(computerContent.style, {
      left: (left - computerBox.left) + 'px', top: (top - computerBox.top) + 'px',
      width: drawnWidth + 'px', height: drawnHeight + 'px'
    });
    computerContent.style.setProperty('--spinner-gap', scale + 'px');
    const unitsX = 1160 / drawnWidth, unitsY = 1010 / drawnHeight;
    computerArt.setAttribute('viewBox', [-left * unitsX, -top * unitsY, width * unitsX, height * unitsY].join(' '));
  }

  function showOpening(y) {
    const p = clamp(y / introLength), quiet = preference.matches;
    desk.style.visibility = p < .43 ? 'visible' : 'hidden';
    stage.style.opacity = quiet ? Number(p >= .46) : interval(p, .065, .14);
    canvas.hidden = true;
    paintedStop = null;
    world.style.transform = 'none';
    gates.style.visibility = p < .96 ? 'visible' : 'hidden';
    let opening = interval(p,.42,.54), through = interval(p,.59,.93);
    if (quiet) {
      stage.style.clipPath = p < .46 ? 'inset(50%)' : 'none';
      opening = Number(p >= .50); through = Number(p >= .68);
      frameComputer(1, spinner.x, spinner.y);
    } else if (p >= .42) {
      stage.style.clipPath = 'none';
    } else {
      const pan = interval(p,0,.32), zoom = p / .42;
      const cx = mix(spinner.x,width*.5,pan), cy = mix(spinner.y,height*.5,pan);
      const scale = Math.exp(zoom * Math.log((Math.max(width,height)*1.16) / Math.max(1,spinner.cell)));
      const size = spinner.cell * scale / 2;
      frameComputer(scale, cx, cy);
      stage.style.clipPath = 'inset(' + [cy-size,width-cx-size,height-cy-size,cx-size].map(v => Math.max(0,v)+'px').join(' ') + ')';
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
    jeep.style.opacity = quiet ? Number(p >= .58) : interval(p,.50,.60);
    const arrival = quiet ? Number(p >= .58) : interval(p,.50,.64);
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
    inside.src = asset(stop.id + '-room') + (stop.roomRevision ? '?v=' + stop.roomRevision : '');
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
    const quiet = preference.matches;
    const depth = quiet ? (approach < .45 || approach > 1.6 ? 0 : 1) : approach;
    if (!stop.art.ready || !depth) {
      canvas.hidden = true;
      world.style.transform = 'none';
      paintedStop = null;
      return;
    }
    canvas.hidden = false;
    if (paintedStop === stop && paintedEntrance === entrance && paintedDepth === depth && paintedQuiet === quiet) return;
    paintedStop = stop;
    paintedEntrance = entrance;
    paintedDepth = depth;
    paintedQuiet = quiet;
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    context.clearRect(0, 0, width, height);
    const aspect = {bank:752/712, school:714/508, university:992/534, hospital:704/554, tech:548/792}[stop.id];
    const bw = Math.min(width * .32, height * .56 * aspect) * depth;
    const bh = bw / aspect;
    const shoulder = width * (roadCenter + stop.side * .167 * depth);
    const bx = stop.side < 0 ? shoulder - bw : shoulder;
    const by = height * (horizon + .17 * depth) - bh;
    // Project the façade and clipped interior into the same viewport-sized frame.
    const [ax, ay, aw, ah] = stop.window;
    const wx = bx + bw * ax, wy = by + bh * ay;
    const zoom = quiet ? Number(entrance > .42) : interval(entrance, 0, .64);
    const straighten = quiet ? Number(entrance >= .85) : interval(entrance, .67, .99);
    const magnify = (1.04 * Math.max(width / (aw*bw), height / (ah*bh))) ** zoom;
    const cx = mix(wx, width/2, zoom), cy = mix(wy, height/2, zoom);
    const pw = aw * bw * magnify, ph = ah * bh * magnify;
    // Only the outdoor scenery needs a modest zoom. Once close, the façade
    // occludes it. Keep that layer painted behind the window on the way out.
    const backgroundScale = Math.min(3, magnify);
    const backgroundX = clamp(cx-wx*backgroundScale, width*(1-backgroundScale), 0);
    const backgroundY = clamp(cy-wy*backgroundScale, height*(1-backgroundScale), 0);
    world.style.transform = 'translate(' + backgroundX + 'px,' + backgroundY + 'px) scale(' + backgroundScale + ')';
    if (zoom < 1 || pw < width || ph < height) {
      context.drawImage(stop.art.exterior, cx - ax*bw*magnify, cy - ay*bh*magnify, bw*magnify, bh*magnify);
    }
    if (zoom === 0) return;

    const [sx,sy,sw,sh] = stop.surface;
    const fit = Math.max(width/1920,height/1080);
    const rw = 1920*fit, rh = 1080*fit;
    const initialX = clamp(width/2-sx*rw,width-rw,0);
    const initialY = clamp(height/2-sy*rh,height-rh,0);
    const target = Math.max(width/(rw*sw),height/(rh*sh))*1.09;
    const framed = Math.min(1, Math.max(pw/width, ph/height));
    const scale = framed * target ** straighten;
    const centerX = cx + (initialX+sx*rw-width/2) * framed * (1-straighten);
    const centerY = cy + (initialY+sy*rh-height/2) * framed * (1-straighten);
    context.save();
    context.beginPath();
    context.rect(cx-pw/2, cy-ph/2, pw, ph);
    context.clip();
    context.globalAlpha = quiet ? 1 : interval(zoom, .08, .65);
    context.translate(centerX, centerY);
    context.rotate(stop.tilt * straighten * Math.PI / 180);
    context.scale(scale, scale);
    context.drawImage(stop.art.inside, -sx*rw, -sy*rh, rw, rh);
    context.restore();
  }

  function paint() {
    scheduled = false;
    const y = Math.max(0,window.scrollY);
    if (!resizeAnchor || Math.abs(y - anchorScrollY) > 1) {
      resizeAnchor = readingPosition(y);
      anchorScrollY = y;
    }
    let current = null;
    for (const stop of stops) {
      if (y >= stop.start) current = stop;
      const edge = Math.min(56, height*.07);
      const active = y >= stop.enter-edge && y <= stop.leave+edge;
      stop.board.classList.toggle('active',active);
      if (active) {
        const opacity = Math.min(interval(y,stop.enter-edge,stop.enter),1-interval(y,stop.leave,stop.leave+edge));
        stop.board.style.opacity = preference.matches ? Number(opacity > .5) : opacity;
      }
    }
    for (const block of blocks) {
      const opacity = preference.matches ? 1 : Math.round(100 * interval(y, block.revealAt, block.revealAt + Math.max(1, Math.min(120, height * .16, block.pageHeight - 1)))) / 100;
      if (block.paintedOpacity === opacity) continue;
      block.paintedOpacity = opacity;
      block.style.opacity = opacity;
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
    const entrance = arriving ? interval(phase,.42,1) : travelingOut ? 1-clamp(phase/.59) : 1;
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
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      if (width !== document.documentElement.clientWidth || height !== stage.clientHeight ||
          pageHeight !== document.documentElement.scrollHeight) measure();
      else paint();
    });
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
      const styles = document.createElement('style');
      styles.textContent = `
        :host, .web-component-body * { font-family: Georgia, "Times New Roman", serif !important; }
        .container-footer, .container-footer * { color: var(--type) !important; }
        .container-footer a { text-decoration: underline; }
      `;
      chart.shadowRoot.append(styles);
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
  // Mobile browsers fire resize whenever the address bar slides in or out. The stage is sized to the
  // largest viewport, so those events change nothing; re-measuring would stall the scroll.
  window.addEventListener('resize',() => {
    if (width === document.documentElement.clientWidth && height === stage.clientHeight) requestPaint();
    else measure();
  });
  window.addEventListener('pageshow',measure);
  preference.addEventListener('change',measure);
  const observer = new ResizeObserver(measure);
  stops.forEach(stop => observer.observe(stop.board));
  document.querySelector('.skip').addEventListener('click',event => {
    event.preventDefault(); window.scrollTo(0,stops[0].enter); paint(); stops[0].board.focus({preventScroll:true});
  });
  document.addEventListener('focusin', event => {
    const figure = event.target.closest('figure');
    if (!figure || !event.target.matches(':focus-visible')) return;
    const stop = stops.find(item => item.board.contains(figure));
    if (window.scrollY < stop.enter || window.scrollY > stop.leave) {
      const top = window.scrollY + figure.getBoundingClientRect().top;
      window.scrollTo(0,clamp(top,stop.enter,stop.leave));
      paint();
    }
  });
  measure();
})();
