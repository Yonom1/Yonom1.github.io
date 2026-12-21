(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const root = document.documentElement;
  const canvas = $('#bunny');
  const origin = $('#origin');
  const destination = $('#destination');
  const welcome = $('#welcome');
  const site = $('#site');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const english = root.lang.startsWith('en');
  const toggles = document.querySelectorAll('.motion');
  const ctx = canvas.getContext('2d');
  const { sin, cos, min, max, PI } = Math;
  const rad = PI / 180;
  let width, height, pixels, zBuffer, points;
  let active = !reduced.matches,
    visible = true,
    raf = 0,
    last = 0;
  let flight = null;

  // Local time moves only the key light, leaving depth and normal data untouched.
  let lightX, lightY, lightZ, lightMinute;
  function daylight() {
    const now = new Date();
    const minute = now.getHours() * 60 + now.getMinutes();
    if (minute === lightMinute) return;
    lightMinute = minute;
    const hour = (minute / 720) * PI;
    lightX = -0.44 - 0.25 * sin(hour);
    lightY = 0.71 - 0.12 * cos(hour);
    lightZ = 0.49;
    const length = Math.hypot(lightX, lightY, lightZ);
    lightX /= length;
    lightY /= length;
    lightZ /= length;
  }

  // Same canvas, orientation and angular velocity at both ends of the transition.
  function place() {
    previous = null;
    const cover = root.classList.contains('cover');
    site.inert = cover;
    if (welcome) welcome.inert = !cover;
    (cover ? origin : destination).append(canvas);
    canvas.removeAttribute('style');
    resize();
  }
  function enter() {
    if (!root.classList.contains('cover')) return;
    try {
      sessionStorage.setItem('lxr.entered', '1');
    } catch (_) {}
    if (location.hash === '#welcome') {
      try {
        history.replaceState(null, '', location.href.split('#')[0]);
      } catch (_) {}
    }
    const from = origin.getBoundingClientRect();
    window.scrollTo(0, 0);
    const to = destination.getBoundingClientRect();
    const moving = !reduced.matches && canvas.animate && points;
    root.classList.remove('cover');
    if (!moving) {
      place();
      $('#main').focus({ preventScroll: true });
      return;
    }
    root.classList.add('moving');
    welcome.inert = true;
    document.body.append(canvas);
    Object.assign(canvas.style, {
      left: from.x + 'px',
      top: from.y + 'px',
      width: from.width + 'px',
      height: from.height + 'px',
    });
    const factor =
      min(to.width * 0.76, to.height * 0.83) / min(from.width * 0.76, from.height * 0.83);
    const dx = to.x + to.width / 2 - from.x - (from.width * factor) / 2;
    const dy = to.y + to.height / 2 - from.y - (from.height * factor) / 2;
    const easing = 'cubic-bezier(.53,0,.16,1)';
    const fade = welcome.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'both' });
    const appear = site.animate([{ opacity: 0 }, { opacity: 1 }], {
      delay: 350,
      duration: 610,
      fill: 'both',
    });
    flight = canvas.animate(
      [
        { transform: 'translate(0,0) scale(1)' },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + factor + ')' },
      ],
      { duration: 960, easing, fill: 'both' },
    );
    flight.onfinish = () => {
      root.classList.remove('moving');
      fade.cancel();
      appear.cancel();
      flight.cancel();
      flight = null;
      place();
      $('#main').focus({ preventScroll: true });
    };
  }
  if (welcome) {
    $('#enter').addEventListener('click', (e) => {
      e.preventDefault();
      enter();
    });
    $('header .logo').addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      window.scrollTo(0, 0);
      root.classList.add('cover');
      place();
      $('#enter').focus({ preventScroll: true });
    });
    window.addEventListener('resize', () => flight?.finish());
    document.addEventListener('keydown', (e) => {
      if (
        root.classList.contains('cover') &&
        (e.key === 'Escape' || (e.key === 'Enter' && document.activeElement === document.body))
      )
        enter();
    });
    window.addEventListener('hashchange', () => {
      if (location.hash === '#welcome') {
        root.classList.add('cover');
        place();
      } else if (root.classList.contains('cover')) {
        root.classList.remove('cover');
        place();
      }
    });
  }

  // A unit quaternion keeps the rotation continuous for any screen-space direction.
  let q = [cos(0.055), sin(0.055), 0, 0];
  const idleSpeed = 1.8,
    movingSpeed = 7;
  let vx = idleSpeed,
    vy = 0,
    dirX = 1,
    dirY = 0,
    previous = null,
    lastMove = -Infinity;
  function steer(e) {
    if (!active || !visible || flight || e.pointerType !== 'mouse') return;
    if (e.currentTarget !== canvas.parentElement) return;
    // The cover's four corner marks sit 1% inside the canvas container.
    if (e.currentTarget === origin) {
      const box = origin.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width;
      const y = (e.clientY - box.top) / box.height;
      if (x < 0.01 || x > 0.99 || y < 0.01 || y > 0.99) {
        previous = null;
        return;
      }
    }
    const now = performance.now();
    if (previous) {
      const dx = e.clientX - previous.x,
        dy = e.clientY - previous.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 3) return; // Ignore noise when the pointer comes to rest.
      dirX = dx / distance;
      dirY = dy / distance;
      lastMove = now;
    }
    previous = { x: e.clientX, y: e.clientY };
  }
  // Only the active frame steers. Keep the last direction, but start a
  // fresh movement sample on re-entry so crossing the page cannot turn it.
  function resetPointer() {
    previous = null;
  }
  for (const frame of [origin, destination].filter(Boolean)) {
    frame.addEventListener('pointermove', steer, { passive: true });
    frame.addEventListener('pointerleave', resetPointer);
    frame.addEventListener('pointercancel', resetPointer);
  }
  window.addEventListener('blur', resetPointer);
  function advance(dt, now) {
    const speed =
      idleSpeed + (movingSpeed - idleSpeed) * Math.exp(-max(0, now - lastMove - 80) / 550);
    const ease = 1 - Math.exp(-dt / 0.34);
    vx += (dirX * speed - vx) * ease;
    vy += (dirY * speed - vy) * ease;
    const length = Math.hypot(vx, vy);
    if (length < 1e-6) return;
    const half = (length * rad * dt) / 2,
      k = sin(half) / length;
    const a = cos(half),
      b = vy * k,
      c = vx * k;
    const [w, x, y, z] = q;
    q = [
      a * w - b * x - c * y,
      a * x + b * w + c * z,
      a * y + c * w - b * z,
      a * z + b * y - c * x,
    ];
    const norm = Math.hypot(...q);
    q = q.map((value) => value / norm);
  }
  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (now - last < 32) return;
    advance(last ? min(0.08, (now - last) / 1000) : 0, now);
    last = now;
    render();
  }
  function update() {
    cancelAnimationFrame(raf);
    last = 0;
    if (active && visible && !document.hidden && points) raf = requestAnimationFrame(tick);
    const label = active
      ? english
        ? 'Pause motion'
        : '暂停动画'
      : english
        ? 'Play motion'
        : '播放动画';
    toggles.forEach((button) => {
      button.setAttribute('aria-label', label);
      button.title = label;
      button.classList.toggle('paused', !active);
    });
  }
  toggles.forEach(
    (button) =>
      (button.onclick = () => {
        active = !active;
        previous = null;
        update();
      }),
  );
  reduced.addEventListener('change', () => {
    active = !reduced.matches;
    update();
  });
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);
  new ResizeObserver(() => {
    if (!flight) resize();
  }).observe(canvas);

  // Reuse the point-cloud camera, quaternion and depth buffer in all four views.
  let mesh,
    fineMesh,
    mode = 'points',
    dark = root.dataset.theme === 'dark';
  const buttons = document.querySelectorAll('[data-mode]');
  const counter = $('#model-count');
  function selectMode(value) {
    mode = value;
    buttons.forEach((button) => {
      const selected = button.dataset.mode === mode;
      button.setAttribute('aria-pressed', String(selected));
      if (selected) canvas.setAttribute('aria-label', 'Stanford Bunny · ' + button.textContent);
    });
    if (counter) {
      counter.textContent =
        mode === 'points'
          ? ' / 17,800 PTS'
          : mode === 'mesh' || !fineMesh
            ? ' / 3,851 TRI'
            : ' / 16,301 TRI';
    }
    render();
  }
  buttons.forEach((button) =>
    button.addEventListener('click', () => selectMode(button.dataset.mode)),
  );
  window.addEventListener('themechange', () => {
    dark = root.dataset.theme === 'dark';
    render();
  });

  // The Stanford res3 data uses the same world coordinates as bun_zipper.
  // Compute area-weighted smooth normals once, before rotating any vertices.
  function decodeMesh(encoded) {
    const bytes = Uint8Array.from(atob(encoded), (ch) => ch.charCodeAt(0));
    const packed = new DataView(bytes.buffer);
    const n = packed.getUint16(0, true);
    const xyz = new Float32Array(3 * n);
    const normals = new Float32Array(3 * n);
    const faces = new Uint16Array((bytes.length - 2 - 6 * n) / 2);
    for (let i = 0; i < xyz.length; i++)
      xyz[i] = (packed.getUint16(2 + 2 * i, true) - 32768) / 30000;
    for (let i = 0; i < faces.length; i++) faces[i] = 3 * packed.getUint16(2 + 6 * n + 2 * i, true);
    for (let i = 0; i < faces.length; i += 3) {
      const a = faces[i],
        b = faces[i + 1],
        c = faces[i + 2];
      const x = xyz[b] - xyz[a],
        y = xyz[b + 1] - xyz[a + 1],
        z = xyz[b + 2] - xyz[a + 2];
      const u = xyz[c] - xyz[a],
        v = xyz[c + 1] - xyz[a + 1],
        w = xyz[c + 2] - xyz[a + 2];
      for (const j of [a, b, c]) {
        normals[j] += y * w - z * v;
        normals[j + 1] += z * u - x * w;
        normals[j + 2] += x * v - y * u;
      }
    }
    for (let i = 0; i < normals.length; i += 3) {
      const length = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
      for (let k = 0; k < 3; k++) normals[i + k] /= length;
    }
    return {
      xyz,
      normals,
      faces,
      projected: new Float32Array(3 * n),
      rotated: new Float32Array(3 * n),
    };
  }
  window.loadBunnyFine = (encoded) => {
    fineMesh = decodeMesh(encoded);
    if (mode === 'depth' || mode === 'normal') selectMode(mode);
    delete window.loadBunnyFine;
  };
  window.loadBunnyMesh = (encoded) => {
    mesh = decodeMesh(encoded);
    if (points) document.querySelectorAll('.modes').forEach((group) => (group.hidden = false));
    delete window.loadBunnyMesh;
  };

  // Far surfaces are indigo, near surfaces are yellow.
  const depthRamp = [
    [49, 32, 103],
    [48, 87, 169],
    [31, 171, 189],
    [118, 218, 155],
    [255, 225, 99],
  ];
  function drawTriangles(matrix, scale) {
    const {
      xyz,
      normals,
      faces,
      projected: p,
      rotated: n,
    } = mode === 'mesh' || !fineMesh ? mesh : fineMesh;
    const data = pixels.data;
    for (let i = 0; i < p.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        const j = k * 3;
        p[i + k] = matrix[j] * xyz[i] + matrix[j + 1] * xyz[i + 1] + matrix[j + 2] * xyz[i + 2];
        n[i + k] =
          matrix[j] * normals[i] + matrix[j + 1] * normals[i + 1] + matrix[j + 2] * normals[i + 2];
      }
      p[i] = width / 2 + scale * p[i];
      p[i + 1] = height / 2 - scale * p[i + 1];
    }
    for (let i = 0; i < faces.length; i += 3) {
      const a = faces[i],
        b = faces[i + 1],
        c = faces[i + 2];
      const ax = p[a],
        ay = p[a + 1],
        bx = p[b],
        by = p[b + 1],
        cx = p[c],
        cy = p[c + 1];
      const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      if (det >= -0.0001) continue;
      const x0 = max(0, Math.ceil(min(ax, bx, cx))),
        x1 = min(width - 1, Math.floor(max(ax, bx, cx)));
      const y0 = max(0, Math.ceil(min(ay, by, cy))),
        y1 = min(height - 1, Math.floor(max(ay, by, cy)));
      // Triangle altitudes turn barycentric weights into distances from edges.
      const ha = mode !== 'mesh' ? 0 : -det / Math.hypot(bx - cx, by - cy),
        hb = mode !== 'mesh' ? 0 : -det / Math.hypot(cx - ax, cy - ay),
        hc = mode !== 'mesh' ? 0 : -det / Math.hypot(ax - bx, ay - by);
      const light =
        mode !== 'mesh'
          ? 0
          : max(
              0,
              (lightX * (n[a] + n[b] + n[c]) +
                lightY * (n[a + 1] + n[b + 1] + n[c + 1]) +
                lightZ * (n[a + 2] + n[b + 2] + n[c + 2])) /
                3,
            );
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / det;
          const v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / det;
          const w = 1 - u - v;
          if (u < 0 || v < 0 || w < 0) continue;
          const z = u * p[a + 2] + v * p[b + 2] + w * p[c + 2];
          const pixel = y * width + x;
          if (z < zBuffer[pixel]) continue;
          zBuffer[pixel] = z;
          const k = pixel * 4;
          if (mode === 'mesh') {
            const edge = min(1, max(0, 0.8 + scale * 0.0007 - min(ha * u, hb * v, hc * w)));
            const value = dark ? 35 + light * 74 + edge * 92 : 116 + light * 99 - edge * 80;
            data[k] = value - 12;
            data[k + 1] = value + 14;
            data[k + 2] = value + 31;
          } else if (mode === 'normal') {
            const X = u * n[a] + v * n[b] + w * n[c],
              Y = u * n[a + 1] + v * n[b + 1] + w * n[c + 1],
              Z = u * n[a + 2] + v * n[b + 2] + w * n[c + 2];
            const normalize = 127.5 / Math.sqrt(X * X + Y * Y + Z * Z || 1);
            data[k] = 127.5 + normalize * X;
            data[k + 1] = 127.5 + normalize * Y;
            data[k + 2] = 127.5 + normalize * Z;
          } else {
            const t = min(3.9999, max(0, (z + 0.4) * 5)),
              lo = Math.floor(t),
              fraction = t - lo;
            for (let ch = 0; ch < 3; ch++)
              data[k + ch] = depthRamp[lo][ch] * (1 - fraction) + depthRamp[lo + 1][ch] * fraction;
          }
          data[k + 3] = 255;
        }
    }
    ctx.putImageData(pixels, 0, 0);
  }

  // Each sample packs xyz (9 bits each), ambient occlusion (5 bits) and its normal.
  function unpack(bytes) {
    points = new Float32Array(bytes.length);
    for (let i = 0; i < bytes.length; i += 7) {
      const flags = bytes[i + 3];
      for (let j = 0; j < 3; j++) {
        points[i + j] = (bytes[i + j] + ((flags >> j) & 1) * 256 - 256) / 500;
        points[i + 4 + j] = (bytes[i + 4 + j] - 128) / 127;
      }
      points[i + 3] = (flags >> 3) / 31;
    }
    resize();
    update();
  }
  function resize() {
    if (!points) return;
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    const ratio = min(880 / canvas.clientWidth, 2, max(1.5, devicePixelRatio));
    width = canvas.width = Math.round(canvas.clientWidth * ratio);
    height = canvas.height = Math.round(canvas.clientHeight * ratio);
    if (!width || !height) return;
    pixels = ctx.createImageData(width, height);
    zBuffer = new Float32Array(width * height);
    render();
  }
  function render() {
    if (!pixels) return;
    if (mode === 'points' || mode === 'mesh') daylight();
    const [w, x, y, z] = q;
    const m00 = 1 - 2 * (y * y + z * z),
      m01 = 2 * (x * y - w * z),
      m02 = 2 * (x * z + w * y);
    const m10 = 2 * (x * y + w * z),
      m11 = 1 - 2 * (x * x + z * z),
      m12 = 2 * (y * z - w * x);
    const m20 = 2 * (x * z - w * y),
      m21 = 2 * (y * z + w * x),
      m22 = 1 - 2 * (x * x + y * y);
    const scale = min(width * 0.76, height * 0.83),
      r = scale * 0.006,
      r2 = r * r;
    const data = pixels.data;
    data.fill(0);
    zBuffer.fill(-2);
    if (mode !== 'points') {
      drawTriangles([m00, m01, m02, m10, m11, m12, m20, m21, m22], scale);
      return;
    }
    for (let i = 0; i < points.length; i += 7) {
      const nx = points[i + 4],
        ny = points[i + 5],
        nz = points[i + 6];

      const facing = m20 * nx + m21 * ny + m22 * nz;
      if (facing < -0.13) continue;
      const X = points[i],
        Y = points[i + 1],
        Z = points[i + 2];
      const z = m20 * X + m21 * Y + m22 * Z;
      const u = width * 0.5 + scale * (m00 * X + m01 * Y + m02 * Z),
        v = height * 0.5 - scale * (m10 * X + m11 * Y + m12 * Z);
      const light = max(
        0,
        lightX * (m00 * nx + m01 * ny + m02 * nz) +
          lightY * (m10 * nx + m11 * ny + m12 * nz) +
          lightZ * facing,
      );
      const shade = max(0, light * 0.83 + z * 0.19 - 0.45 * points[i + 3]);
      const red = dark ? 99 + 160 * shade : 13 + 120 * shade,
        green = dark ? 132 + 135 * shade : 42 + 113 * shade,
        blue = dark ? 156 + 110 * shade : 61 + 115 * shade;
      const opacity = dark ? 185 + 80 * shade : 252 - 78 * shade;
      const endX = min(width - 1, u + r),
        endY = min(height - 1, v + r);
      for (let py = max(0, Math.ceil(v - r)); py <= endY; py++) {
        const dy = py - v;
        for (let px = max(0, Math.ceil(u - r)); px <= endX; px++) {
          const dx = px - u,
            dist = dx * dx + dy * dy;
          if (dist >= r2) continue;
          const at = py * width + px,
            k = at * 4;
          const alpha = opacity * min(1, (r2 - dist) / r);
          if (z < zBuffer[at] - 0.025 || (Math.abs(z - zBuffer[at]) < 0.025 && data[k + 3] > alpha))
            continue;
          zBuffer[at] = z;
          data[k] = red;
          data[k + 1] = green;
          data[k + 2] = blue;
          data[k + 3] = alpha;
        }
      }
    }
    ctx.putImageData(pixels, 0, 0);
  }
  place();
  update();
  root.classList.add('ready');
  window.loadBunny = (encoded) => {
    if (ctx) unpack(Uint8Array.from(atob(encoded), (ch) => ch.charCodeAt(0)));
    delete window.loadBunny;
  };
})();
