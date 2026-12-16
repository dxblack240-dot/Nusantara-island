export function createPhysicsTable(variant = '8ball') {
  const width = 760;
  const height = 400;
  const r = variant === 'karambol' ? 14 : 12;
  const pockets = [
    { x: 24, y: 24, r: 22 }, { x: width / 2, y: 20, r: 20 }, { x: width - 24, y: 24, r: 22 },
    { x: 24, y: height - 24, r: 22 }, { x: width / 2, y: height - 20, r: 20 }, { x: width - 24, y: height - 24, r: 22 }
  ];
  const karambolPockets = [
    { x: 28, y: 28, r: 24 }, { x: width - 28, y: 28, r: 24 },
    { x: 28, y: height - 28, r: 24 }, { x: width - 28, y: height - 28, r: 24 }
  ];

  const balls = [];
  if (variant === 'karambol') {
    balls.push({ id: 0, x: 160, y: height / 2, vx: 0, vy: 0, r: 16, color: '#F8FAFC', isCue: true, pocketed: false });
    balls.push({ id: 9, x: width / 2, y: height / 2, vx: 0, vy: 0, r, color: '#E74C3C', label: 'Q', pocketed: false });
    const ring = 6;
    for (let i = 0; i < ring; i++) {
      const ang = (i / ring) * Math.PI * 2;
      balls.push({
        id: i + 1,
        x: width / 2 + Math.cos(ang) * 32,
        y: height / 2 + Math.sin(ang) * 32,
        vx: 0, vy: 0, r,
        color: i % 2 === 0 ? '#F5B731' : '#2C3E50',
        label: String(i + 1),
        pocketed: false
      });
    }
  } else {
    balls.push({ id: 0, x: 180, y: height / 2, vx: 0, vy: 0, r, color: '#FFFFFF', isCue: true, pocketed: false });
    const count = variant === '9ball' ? 9 : 15;
    const colors = ['#F1C40F','#2980B9','#E74C3C','#8E44AD','#E67E22','#27AE60','#922B21','#1B2631','#F4D03F','#5DADE2','#EC7063','#AF7AC5','#EB984E','#58D68D','#C0392B'];
    let idx = 1;
    let row = 0;
    while (idx <= count) {
      for (let col = 0; col <= row && idx <= count; col++) {
        balls.push({
          id: idx,
          x: 520 + row * (r * 1.85),
          y: height / 2 + (col - row / 2) * (r * 2.1),
          vx: 0, vy: 0, r,
          color: colors[(idx - 1) % colors.length],
          label: String(idx),
          pocketed: false
        });
        idx++;
      }
      row++;
    }
  }

  return {
    type: 'physics',
    variant,
    width,
    height,
    pockets: variant === 'karambol' ? karambolPockets : pockets,
    balls,
    turn: 0,
    scores: [0, 0],
    shots: 0,
    finished: false,
    winner: null
  };
}

export function shootCueBall(table, vx, vy) {
  const cue = table.balls[0];
  if (!cue || cue.pocketed) return false;
  cue.vx = vx;
  cue.vy = vy;
  table.shots += 1;
  return true;
}

export function stepPhysics(table, dt = 1 / 60) {
  const subSteps = 3;
  const sdt = dt / subSteps;
  const friction = Math.pow(0.985, 60 * sdt);
  let moving = false;

  for (let s = 0; s < subSteps; s++) {
    for (const b of table.balls) {
      if (b.pocketed) continue;
      b.x += b.vx * sdt;
      b.y += b.vy * sdt;
      b.vx *= friction;
      b.vy *= friction;
      if (Math.hypot(b.vx, b.vy) < 4) {
        b.vx = 0; b.vy = 0;
      } else {
        moving = true;
      }

      // Wall bounce
      const margin = 26;
      if (b.x - b.r < margin) { b.x = margin + b.r; b.vx = Math.abs(b.vx) * 0.85; }
      if (b.x + b.r > table.width - margin) { b.x = table.width - margin - b.r; b.vx = -Math.abs(b.vx) * 0.85; }
      if (b.y - b.r < margin) { b.y = margin + b.r; b.vy = Math.abs(b.vy) * 0.85; }
      if (b.y + b.r > table.height - margin) { b.y = table.height - margin - b.r; b.vy = -Math.abs(b.vy) * 0.85; }

      // Pocket check
      for (const p of table.pockets) {
        if (Math.hypot(b.x - p.x, b.y - p.y) < p.r) {
          if (b.isCue) {
            b.x = 160; b.y = table.height / 2; b.vx = 0; b.vy = 0;
          } else {
            b.pocketed = true;
            b.vx = 0; b.vy = 0;
            table.scores[table.turn] += 1;
            if (table.variant === '9ball' && b.id === 9) {
              table.finished = true;
              table.winner = table.turn;
            }
          }
          break;
        }
      }
    }

    // Ball-ball elastic collision
    for (let i = 0; i < table.balls.length; i++) {
      const a = table.balls[i];
      if (a.pocketed) continue;
      for (let j = i + 1; j < table.balls.length; j++) {
        const b = table.balls[j];
        if (b.pocketed) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = a.r + b.r;
        if (dist > 0 && dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minDist - dist) / 2;
          a.x -= nx * overlap; a.y -= ny * overlap;
          b.x += nx * overlap; b.y += ny * overlap;
          const dvx = a.vx - b.vx;
          const dvy = a.vy - b.vy;
          const rel = dvx * nx + dvy * ny;
          if (rel > 0) {
            a.vx -= rel * nx * 0.94;
            a.vy -= rel * ny * 0.94;
            b.vx += rel * nx * 0.94;
            b.vy += rel * ny * 0.94;
          }
        }
      }
    }
  }

  const remaining = table.balls.filter((b) => !b.isCue && !b.pocketed);
  if (remaining.length === 0 && !table.finished) {
    table.finished = true;
    table.winner = table.scores[0] >= table.scores[1] ? 0 : 1;
  }
  return moving;
}
