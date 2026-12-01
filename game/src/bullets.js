import { CONFIG } from './config.js';

export class BulletManager {
  constructor() {
    this.bullets = [];
  }

  fire(x, y, angle) {
    this.bullets.push({
      x,
      y,
      vx: Math.cos(angle) * CONFIG.bulletSpeed,
      vy: Math.sin(angle) * CONFIG.bulletSpeed,
      radius: 4,
      active: true
    });
  }

  update(dt, width, height) {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (b.x < -20 || b.x > width + 20 || b.y < -20 || b.y > height + 20) {
        this.bullets.splice(i, 1);
      }
    }
  }

  clear() {
    this.bullets = [];
  }
}
