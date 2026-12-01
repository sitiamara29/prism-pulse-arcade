import { CONFIG } from './config.js';

export class EnemyManager {
  constructor() {
    this.enemies = [];
    this.boss = null;
  }

  spawnShard(x, y, size) {
    const cfg = CONFIG.shardSizes[size];
    const angle = Math.random() * Math.PI * 2;
    const speed = cfg.speed + Math.random() * 40;
    this.enemies.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: cfg.radius,
      hp: cfg.hp,
      maxHp: cfg.hp,
      points: cfg.points,
      size,
      rot: Math.random() * Math.PI,
      rotSpeed: (Math.random() - 0.5) * 2.5
    });
  }

  spawnBoss(width, height) {
    const cfg = CONFIG.boss;
    this.boss = {
      x: width / 2,
      y: -100,
      targetY: 150,
      vx: 0,
      vy: 180,
      radius: cfg.radius,
      hp: cfg.hp,
      maxHp: cfg.hp,
      points: cfg.points,
      rot: 0,
      state: 'entering'
    };
  }

  update(dt, width, height, player, particles, sfx, addScore, addCombo) {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.rot += e.rotSpeed * dt;

      // Bounce off walls smoothly
      const pad = e.radius;
      if (e.x < pad) { e.x = pad; e.vx *= -1; }
      if (e.x > width - pad) { e.x = width - pad; e.vx *= -1; }
      if (e.y < pad) { e.y = pad; e.vy *= -1; }
      if (e.y > height - pad) { e.y = height - pad; e.vy *= -1; }

      const dist = Math.hypot(player.x - e.x, player.y - e.y);
      if (dist < player.radius + e.radius) {
        if (player.hit()) {
          sfx.playPlayerHit();
          particles.triggerShake(0.45, 12);
          particles.spawnExplosion(player.x, player.y, '#00f3ff', 25);
        }
      }
    }

    if (this.boss) {
      const b = this.boss;
      b.rot += 0.8 * dt;

      if (b.state === 'entering') {
        b.y += b.vy * dt;
        if (b.y >= b.targetY) {
          b.y = b.targetY;
          b.state = 'combat';
          sfx.playBossSpawn();
          particles.triggerShake(0.7, 18);
        }
      } else {
        b.vx = Math.sin(Date.now() * 0.002) * 180;
        b.x += b.vx * dt;
        if (b.x < b.radius + 40) b.x = b.radius + 40;
        if (b.x > width - b.radius - 40) b.x = width - b.radius - 40;

        const dist = Math.hypot(player.x - b.x, player.y - b.y);
        if (dist < player.radius + b.radius) {
          if (player.hit()) {
            sfx.playPlayerHit();
            particles.triggerShake(0.5, 15);
            particles.spawnExplosion(player.x, player.y, '#00f3ff', 30);
          }
        }
      }
    }
  }

  checkBulletCollisions(bullets, particles, sfx, addScore, addCombo) {
    let bossDestroyed = false;

    for (let bi = bullets.length - 1; bi >= 0; bi--) {
      const b = bullets[bi];
      let bulletConsumed = false;

      if (this.boss && this.boss.state === 'combat') {
        const bo = this.boss;
        const dist = Math.hypot(b.x - bo.x, b.y - bo.y);
        if (dist < bo.radius + b.radius) {
          bulletConsumed = true;
          bo.hp--;
          sfx.playHit();
          particles.spawnExplosion(b.x, b.y, '#ff00aa', 6);
          particles.triggerShake(0.15, 4);

          if (bo.hp <= 0) {
            bossDestroyed = true;
            addScore(bo.points);
            addCombo();
            sfx.playExplosion('large');
            particles.spawnExplosion(bo.x, bo.y, '#ff00aa', 75);
            particles.spawnPopup(bo.x, bo.y, `+${bo.points}`, '#ff00aa');
            particles.triggerShake(0.9, 25);
            this.boss = null;
          }
        }
      }

      if (bulletConsumed) {
        bullets.splice(bi, 1);
        continue;
      }

      for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
        const e = this.enemies[ei];
        const dist = Math.hypot(b.x - e.x, b.y - e.y);
        if (dist < e.radius + b.radius) {
          bulletConsumed = true;
          e.hp--;
          sfx.playHit();
          particles.spawnExplosion(b.x, b.y, '#ff00aa', 5);

          if (e.hp <= 0) {
            addScore(e.points);
            addCombo();
            sfx.playExplosion(e.size);
            particles.spawnExplosion(e.x, e.y, e.size === 'large' ? '#ff00ff' : '#00f3ff', e.size === 'large' ? 35 : 18);
            particles.spawnPopup(e.x, e.y, `+${e.points}`, '#ffbb00');

            if (e.size === 'large') {
              this.spawnShard(e.x - 10, e.y, 'medium');
              this.spawnShard(e.x + 10, e.y, 'medium');
            } else if (e.size === 'medium') {
              this.spawnShard(e.x - 8, e.y, 'small');
              this.spawnShard(e.x + 8, e.y, 'small');
            }

            this.enemies.splice(ei, 1);
          }
          break;
        }
      }

      if (bulletConsumed) {
        bullets.splice(bi, 1);
      }
    }

    return bossDestroyed;
  }

  clear() {
    this.enemies = [];
    this.boss = null;
  }
}
