/**
 * CYBER SHIELD — Subtle Cybersecurity Network Mesh Canvas
 * Renders a restrained, low-contrast node-and-link topology in the hero background.
 * Respects prefers-reduced-motion for accessibility.
 */

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('hero-mesh-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let nodes = [];
  let mouse = { x: null, y: null };
  let animationId = null;

  function resizeCanvas() {
    const hero = canvas.parentElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = hero.clientWidth;
    height = hero.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Keep node count proportional and restrained so the hero stays clean
    const count = Math.min(48, Math.max(22, Math.floor((width * height) / 22000)));
    nodes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      radius: i % 4 === 0 ? 2.2 : 1.5,
      isIndigo: i % 3 === 0
    }));
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);
    const maxDist = 135;

    // Update & draw connections
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];

      if (!prefersReducedMotion) {
        a.x += a.vx;
        a.y += a.vy;

        if (a.x <= 0 || a.x >= width) a.vx *= -1;
        if (a.y <= 0 || a.y >= height) a.vy *= -1;
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);

        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.14;
          ctx.strokeStyle = `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Subtle cursor connection when hovering over the hero
      if (mouse.x !== null && mouse.y !== null) {
        const mdx = a.x - mouse.x;
        const mdy = a.y - mouse.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < 150) {
          const mAlpha = (1 - mdist / 150) * 0.22;
          ctx.strokeStyle = `rgba(99, 102, 241, ${mAlpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    for (const node of nodes) {
      ctx.fillStyle = node.isIndigo
        ? 'rgba(99, 102, 241, 0.45)'
        : 'rgba(34, 211, 238, 0.42)';
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!prefersReducedMotion) {
      animationId = requestAnimationFrame(drawFrame);
    }
  }

  const heroSection = canvas.parentElement;
  heroSection.addEventListener('mousemove', (e) => {
    const rect = heroSection.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  heroSection.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  window.addEventListener('resize', () => {
    if (animationId) cancelAnimationFrame(animationId);
    resizeCanvas();
    drawFrame();
  });

  resizeCanvas();
  drawFrame();
});

