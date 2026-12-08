/** Sparks, bubbles, and short-lived glow motes. */
export function createParticles() {
  const list = [];
  function push(p) {
    list.push(p);
    if (list.length > 320) list.splice(0, list.length - 320);
  }
  return {
    list,
    burst(x, y, color, n, speed, rng) {
      for (let i = 0; i < n; i++) {
        const a = rng.next() * Math.PI * 2;
        const s = speed * (0.35 + rng.next());
        push({
          kind: 'spark', x, y,
          vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30,
          life: 0.35 + rng.next() * 0.45, age: 0,
          color, size: 1.4 + rng.next() * 2.2,
        });
      }
    },
    bubbles(x, y, n, rng) {
      for (let i = 0; i < n; i++) {
        push({
          kind: 'bubble',
          x: x + (rng.next() - 0.5) * 24,
          y: y + (rng.next() - 0.5) * 10,
          vx: (rng.next() - 0.5) * 18,
          vy: -28 - rng.next() * 36,
          life: 1.4 + rng.next() * 1.2,
          age: 0,
          color: '#bffcff',
          size: 1.5 + rng.next() * 3.2,
        });
      }
    },
    mote(x, y, color, rng) {
      push({
        kind: 'spark', x, y,
        vx: (rng.next() - 0.5) * 20,
        vy: -10 - rng.next() * 16,
        life: 2.2, age: rng.next() * 0.4,
        color, size: 1.2 + rng.next() * 1.6,
      });
    },
    tick(dt) {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.age += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === 'bubble') p.vx += Math.sin((p.age + p.x) * 3) * 8 * dt;
        else p.vy += 40 * dt;
        if (p.age >= p.life) list.splice(i, 1);
      }
    },
    draw(ctx) {
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        const t = 1 - p.age / p.life;
        if (t <= 0) continue;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (p.kind === 'bubble') {
          ctx.globalAlpha = 0.35 * t;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.globalAlpha = t;
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * t, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    },
  };
}
