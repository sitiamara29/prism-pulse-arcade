import { CONFIG } from './config.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.starfield = [];
    this.initStarfield();
  }

  initStarfield() {
    for (let i = 0; i < 120; i++) {
      this.starfield.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: Math.random() * 2.2 + 0.5,
        speed: Math.random() * 25 + 10,
        brightness: Math.random() * 0.7 + 0.3
      });
    }
  }

  clear() {
    this.ctx.fillStyle = '#06060c';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawStarfield(dt) {
    const ctx = this.ctx;
    ctx.save();
    for (let s of this.starfield) {
      s.y += s.speed * dt;
      if (s.y > this.canvas.height) {
        s.y = 0;
        s.x = Math.random() * this.canvas.width;
      }
      ctx.fillStyle = `rgba(0, 243, 255, ${s.brightness})`;
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = s.size > 1.8 ? 8 : 0;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
    ctx.restore();
  }

  drawPlayer(player) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    // Invulnerability flashing
    if (player.invulnerableTimer > 0 && Math.floor(Date.now() / 60) % 2 === 0) {
      ctx.globalAlpha = 0.4;
    }

    // Engine thrust glow
    ctx.fillStyle = '#ff00aa';
    ctx.shadowColor = '#ff00aa';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.moveTo(-16, -6);
    ctx.lineTo(-26 - Math.random() * 8, 0);
    ctx.lineTo(-16, 6);
    ctx.closePath();
    ctx.fill();

    // Ship hull (Neon fighter)
    ctx.strokeStyle = '#00f3ff';
    ctx.fillStyle = '#0a0a20';
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 16;
    ctx.lineWidth = 2.5;

    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(-14, -13);
    ctx.lineTo(-8, -4);
    ctx.lineTo(-14, 0);
    ctx.lineTo(-8, 4);
    ctx.lineTo(-14, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cockpit glow
    ctx.fillStyle = '#ff00aa';
    ctx.shadowColor = '#ff00aa';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(4, 0, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawBullets(bullets) {
    const ctx = this.ctx;
    ctx.save();
    for (let b of bullets) {
      ctx.fillStyle = '#00f3ff';
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();

      // Core white highlight
      ctx.fillStyle = '#ffffff';
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawEnemies(enemyManager) {
    const ctx = this.ctx;
    ctx.save();

    // Draw normal shards
    for (let e of enemyManager.enemies) {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot);

      const color = e.size === 'large' ? '#ff00ff' : (e.size === 'medium' ? '#ff00aa' : '#00f3ff');
      ctx.strokeStyle = color;
      ctx.fillStyle = '#0a0614';
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.lineWidth = 2;

      ctx.beginPath();
      const pts = e.size === 'large' ? 6 : (e.size === 'medium' ? 5 : 4);
      for (let i = 0; i < pts; i++) {
        const a = (i / pts) * Math.PI * 2;
        const r = e.radius * (0.8 + Math.sin(i * 3 + Date.now() * 0.005) * 0.2);
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner crystal core
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius * 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // Draw Boss if present
    if (enemyManager.boss) {
      const b = enemyManager.boss;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);

      ctx.strokeStyle = '#ff00aa';
      ctx.fillStyle = '#14061a';
      ctx.shadowColor = '#ff00aa';
      ctx.shadowBlur = 24;
      ctx.lineWidth = 3;

      ctx.beginPath();
      const bpts = 8;
      for (let i = 0; i < bpts; i++) {
        const a = (i / bpts) * Math.PI * 2;
        const r = b.radius * (0.85 + (i % 2 === 0 ? 0.25 : 0));
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#00f3ff';
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius * 0.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Boss Health Bar
      const barW = 320;
      const barH = 10;
      const bx = this.canvas.width / 2 - barW / 2;
      const by = 75;
      ctx.fillStyle = '#111122';
      ctx.fillRect(bx, by, barW, barH);
      const hpPct = Math.max(0, b.hp / b.maxHp);
      ctx.fillStyle = '#ff00aa';
      ctx.shadowColor = '#ff00aa';
      ctx.shadowBlur = 12;
      ctx.fillRect(bx, by, barW * hpPct, barH);

      ctx.fillStyle = '#ffbb00';
      ctx.shadowColor = '#ffbb00';
      ctx.shadowBlur = 8;
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('GUARDIAN PRISM BOSS', this.canvas.width / 2, by - 6);
    }

    ctx.restore();
  }

  drawParticles(particles) {
    const ctx = this.ctx;
    ctx.save();
    for (let p of particles.particles) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = p.size > 2 ? 10 : 4;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    for (let pop of particles.popups) {
      ctx.globalAlpha = pop.alpha;
      ctx.fillStyle = pop.color;
      ctx.shadowColor = pop.color;
      ctx.shadowBlur = 12;
      ctx.font = 'bold 17px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.restore();
  }

  drawTitleScreen() {
    const ctx = this.ctx;
    ctx.save();

    ctx.fillStyle = 'rgba(6, 6, 12, 0.88)';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.textAlign = 'center';

    // Title Pulse Effect
    const pulse = Math.sin(Date.now() * 0.005) * 6;
    ctx.fillStyle = '#00f3ff';
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 24 + pulse;
    ctx.font = 'bold 58px monospace';
    ctx.fillText('PRISM PULSE', this.canvas.width / 2, this.canvas.height / 2 - 80);

    ctx.fillStyle = '#ff00aa';
    ctx.shadowColor = '#ff00aa';
    ctx.shadowBlur = 16;
    ctx.font = 'bold 20px monospace';
    ctx.fillText('NEON WAVE-SURVIVAL ARCADE SHOOTER', this.canvas.width / 2, this.canvas.height / 2 - 25);

    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 0;
    ctx.font = '15px monospace';
    ctx.fillText('WASD / ARROWS to Move  |  MOUSE to Aim & Steer', this.canvas.width / 2, this.canvas.height / 2 + 30);
    ctx.fillText('CLICK / SPACE to Fire & Shatter Crystalline Shards', this.canvas.width / 2, this.canvas.height / 2 + 58);

    if (Math.floor(Date.now() / 400) % 2 === 0) {
      ctx.fillStyle = '#ffbb00';
      ctx.shadowColor = '#ffbb00';
      ctx.shadowBlur = 14;
      ctx.font = 'bold 24px monospace';
      ctx.fillText('PRESS ENTER TO START', this.canvas.width / 2, this.canvas.height / 2 + 130);
    }

    ctx.restore();
  }

  drawGameOverScreen(finalScore, finalWave) {
    const ctx = this.ctx;
    ctx.save();

    ctx.fillStyle = 'rgba(6, 6, 12, 0.92)';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.textAlign = 'center';

    ctx.fillStyle = '#ff00aa';
    ctx.shadowColor = '#ff00aa';
    ctx.shadowBlur = 30;
    ctx.font = 'bold 54px monospace';
    ctx.fillText('SYSTEM OVERRIDE', this.canvas.width / 2, this.canvas.height / 2 - 90);

    ctx.fillStyle = '#00f3ff';
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 18;
    ctx.font = 'bold 30px monospace';
    ctx.fillText(`FINAL SCORE: ${String(finalScore).padStart(6, '0')}`, this.canvas.width / 2, this.canvas.height / 2 - 25);

    ctx.fillStyle = '#ffbb00';
    ctx.shadowColor = '#ffbb00';
    ctx.shadowBlur = 12;
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`WAVES SURVIVED: ${finalWave}`, this.canvas.width / 2, this.canvas.height / 2 + 20);

    if (Math.floor(Date.now() / 400) % 2 === 0) {
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 14;
      ctx.font = 'bold 22px monospace';
      ctx.fillText('PRESS ENTER TO RESTART', this.canvas.width / 2, this.canvas.height / 2 + 105);
    }

    ctx.restore();
  }
}
