  // Custom cursor
  const cursor = document.getElementById('cursor');
  const ring = document.getElementById('cursorRing');
  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = (mx - 6) + 'px';
    cursor.style.top = (my - 6) + 'px';
  });

  (function animateRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = (rx - 18) + 'px';
    ring.style.top = (ry - 18) + 'px';
    requestAnimationFrame(animateRing);
  })();

  document.querySelectorAll('a, button').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform = 'scale(2.5)';
      ring.style.opacity = '0.3';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.transform = 'scale(1)';
      ring.style.opacity = '0.6';
    });
  });

  // Scroll reveal + skill bars
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        e.target.querySelectorAll('.skill-bar').forEach(bar => {
          bar.style.width = bar.dataset.width + '%';
        });
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  // Mobile menu
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  // Toggle the visual state of the hamburger icon lines
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
});

// Remove the state when links are clicked
const originalCloseMenu = closeMenu;
closeMenu = function() {
  hamburger.classList.remove('open');
  originalCloseMenu();
}

  function closeMenu() {
    navLinks.classList.remove('open');
  }

  // Smooth cursor hide on mobile
  if ('ontouchstart' in window) {
    cursor.style.display = 'none';
    ring.style.display = 'none';
    document.body.style.cursor = 'auto';
  }

/* ---------- snowfall overlay (real snowflake shapes) ---------- */
(function () {
  // Show snow only in the festive season (1 Dec to 5 Jan). Delete these 2 lines to show it all year.
  const d = new Date(), m = d.getMonth(), day = d.getDate();
  if (!(m === 11 || (m === 0 && day <= 5))) return;

  // Visitors who turned animations off get no snow
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const cv = document.createElement("canvas");
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999";
  document.body.appendChild(cv);
  const ctx = cv.getContext("2d");

  /* Draw one crystal once into a small hidden canvas, then reuse it for every flake (fast) */
  function makeSprite(type) {
    const S = 96, c = document.createElement("canvas");
    c.width = c.height = S;
    const g = c.getContext("2d");
    g.translate(S / 2, S / 2);
    g.lineCap = "round";
    g.lineJoin = "round";
    const L = S / 2 - 6;                                   // arm length

    // branches: [distance along the arm, branch length], both as a share of L
    const designs = [
      [[0.45, 0.28], [0.72, 0.2]],
      [[0.6, 0.36]],
      [[0.32, 0.2], [0.55, 0.26], [0.78, 0.16]]
    ];

    g.beginPath();
    for (let i = 0; i < 6; i++) {
      g.save();
      g.rotate((i * Math.PI) / 3);
      g.moveTo(0, 0);
      g.lineTo(0, -L);
      for (const [p, b] of designs[type]) {
        const y = -p * L, bl = b * L;
        g.moveTo(0, y); g.lineTo( bl * 0.866, y - bl * 0.5);
        g.moveTo(0, y); g.lineTo(-bl * 0.866, y - bl * 0.5);
      }
      g.restore();
    }
    g.strokeStyle = "rgba(125,165,220,0.95)"; g.lineWidth = 8;   // blue edge, so flakes show on white sections
    g.stroke();
    g.strokeStyle = "#ffffff"; g.lineWidth = 4.5;                // white centre, shows on the red hero and footer
    g.stroke();
    return c;
  }
  const sprites = [makeSprite(0), makeSprite(1), makeSprite(2)];

  let w, h, flakes = [], running = true;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function make(anywhere) {
    const size = Math.random() * 16 + 12;                         // 12 to 28 px
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -size,
      size,
      img: sprites[Math.floor(Math.random() * 3)],
      s: 0.4 + size / 40,                                         // bigger flakes fall faster
      a: Math.random() * Math.PI * 2,                             // sway angle
      v: Math.random() * 0.02 + 0.005,                            // sway speed
      rot: Math.random() * Math.PI * 2,
      rs: (Math.random() - 0.5) * 0.02,                           // spin speed
      o: 0.6 + Math.random() * 0.4                                // opacity
    };
  }

  function size() {
    w = innerWidth; h = innerHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(70, Math.round(w / 18));               // fewer flakes on small screens
    while (flakes.length < count) flakes.push(make(true));
    flakes.length = count;
  }

  function draw() {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += f.s;
      f.a += f.v;
      f.x += Math.sin(f.a) * 0.6;
      f.rot += f.rs;
      if (f.y > h + f.size) Object.assign(f, make(false));
      ctx.save();
      ctx.globalAlpha = f.o;
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.drawImage(f.img, -f.size / 2, -f.size / 2, f.size, f.size);
      ctx.restore();
    }
    requestAnimationFrame(draw);
  }

  // Stop drawing while the tab is hidden (saves battery)
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) requestAnimationFrame(draw);
  });

  addEventListener("resize", size);
  size();
  requestAnimationFrame(draw);
})();