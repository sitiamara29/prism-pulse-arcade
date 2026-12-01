import { CONFIG } from './config.js';
import { InputManager } from './input.js';
import { Player } from './player.js';
import { BulletManager } from './bullets.js';
import { EnemyManager } from './enemies.js';
import { ParticleSystem } from './particles.js';
import { WaveManager } from './waves.js';
import { SynthSFX } from './sfx.js';
import { Renderer } from './render.js';
import { HUD } from './hud.js';
import { initShots } from './shots.js';

export class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.renderer = new Renderer(this.canvas);
    this.input = new InputManager(this.canvas);
    this.player = new Player(this.canvas.width / 2, this.canvas.height / 2);
    this.bullets = new BulletManager();
    this.enemyManager = new EnemyManager();
    this.particleSystem = new ParticleSystem();
    this.waveManager = new WaveManager();
    this.sfx = new SynthSFX();
    this.hud = new HUD();

    this.state = 'title'; // title, playing, gameover
    this.score = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.lastTime = performance.now();

    initShots(this);
  }

  start() {
    this.sfx.init();
    this.score = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.player.reset(this.canvas.width / 2, this.canvas.height / 2);
    this.bullets.clear();
    this.enemyManager.clear();
    this.particleSystem.clear();
    this.waveManager.reset();
    this.waveManager.startWave(1, this.enemyManager, this.canvas.width, this.canvas.height);
    this.state = 'playing';
  }

  addScore(pts) {
    this.score += pts * this.combo;
  }

  addCombo() {
    this.combo = Math.min(CONFIG.maxCombo, this.combo + 1);
    this.comboTimer = 3.0; // reset decay timer
  }

  update(dt) {
    // Combo timer decay
    if (this.comboTimer > 0) {
      this.comboTimer = Math.max(0, this.comboTimer - dt);
      if (this.comboTimer === 0) {
        this.combo = 1;
      }
    }

    if (this.state === 'title') {
      if (this.input.consumeEnter() || this.input.consumeSpace() || this.input.mouse.down) {
        this.start();
      }
    } else if (this.state === 'playing') {
      // Player firing
      if (this.input.isDown('Space') || this.input.mouse.down) {
        if (this.player.canFire()) {
          this.bullets.fire(this.player.x, this.player.y, this.player.angle);
          this.player.resetFireCooldown();
          this.sfx.playLaser();
        }
      }

      this.player.update(dt, this.input, this.canvas.width, this.canvas.height);
      this.bullets.update(dt, this.canvas.width, this.canvas.height);
      this.enemyManager.update(dt, this.canvas.width, this.canvas.height, this.player, this.particleSystem, this.sfx, (p) => this.addScore(p), () => this.addCombo());
      
      this.enemyManager.checkBulletCollisions(this.bullets.bullets, this.particleSystem, this.sfx, (p) => this.addScore(p), () => this.addCombo());

      this.waveManager.update(dt, this.enemyManager, this.canvas.width, this.canvas.height);
      this.particleSystem.update(dt);

      if (this.player.lives <= 0) {
        this.state = 'gameover';
        this.sfx.playExplosion('large');
        this.particleSystem.spawnExplosion(this.player.x, this.player.y, '#00f3ff', 55);
        this.particleSystem.triggerShake(0.8, 25);
      }
    } else if (this.state === 'gameover') {
      if (this.input.consumeEnter() || this.input.consumeSpace() || this.input.mouse.down) {
        this.start();
      }
    }

    this.input.resetFrame();
  }

  render() {
    const shake = this.particleSystem.getShakeOffset();
    const ctx = this.renderer.ctx;

    ctx.save();
    ctx.translate(shake.x, shake.y);

    this.renderer.clear();
    this.renderer.drawStarfield(0.016);

    if (this.state === 'title') {
      this.renderer.drawTitleScreen();
    } else if (this.state === 'playing' || this.state === 'gameover') {
      this.renderer.drawBullets(this.bullets.bullets);
      this.renderer.drawEnemies(this.enemyManager);
      this.renderer.drawPlayer(this.player);
      this.renderer.drawParticles(this.particleSystem);
      this.hud.draw(ctx, this.canvas.width, this.score, this.player.lives, this.waveManager.wave, this.combo, this.comboTimer);

      if (this.waveManager.messageTimer > 0) {
        ctx.save();
        ctx.fillStyle = '#ffbb00';
        ctx.shadowColor = '#ffbb00';
        ctx.shadowBlur = 18;
        ctx.font = 'bold 28px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(this.waveManager.messageText, this.canvas.width / 2, this.canvas.height / 2 - 110);
        ctx.restore();
      }

      if (this.state === 'gameover') {
        this.renderer.drawGameOverScreen(this.score, this.waveManager.wave);
      }
    }

    ctx.restore();
  }

  renderFrameForShot() {
    this.render();
  }

  loop(timestamp) {
    const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000);
    this.lastTime = timestamp;

    if (!this.__frozen) this.update(dt);
    this.render();

    requestAnimationFrame((ts) => this.loop(ts));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  requestAnimationFrame((ts) => game.loop(ts));
});
