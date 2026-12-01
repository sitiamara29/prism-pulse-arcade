export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.popups = [];
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
  }

  spawnExplosion(x, y, color, count = 20) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 220;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        size: 1.5 + Math.random() * 3,
        alpha: 1,
        decay: 0.8 + Math.random() * 1.5
      });
    }
  }

  spawnPopup(x, y, text, color = '#ffbb00') {
    this.popups.push({
      x,
      y,
      text,
      color,
      alpha: 1,
      vy: -40,
      life: 0.8
    });
  }

  triggerShake(duration, intensity) {
    this.shakeTimer = Math.max(this.shakeTimer, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  update(dt) {
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.shakeTimer === 0) {
        this.shakeIntensity = 0;
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.alpha -= p.decay * dt;
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.y += pop.vy * dt;
      pop.life -= dt;
      pop.alpha = Math.max(0, pop.life / 0.8);
      if (pop.life <= 0) {
        this.popups.splice(i, 1);
      }
    }
  }

  getShakeOffset() {
    if (this.shakeTimer <= 0) return { x: 0, y: 0 };
    return {
      x: (Math.random() - 0.5) * this.shakeIntensity * 2,
      y: (Math.random() - 0.5) * this.shakeIntensity * 2
    };
  }

  clear() {
    this.particles = [];
    this.popups = [];
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
  }
}
