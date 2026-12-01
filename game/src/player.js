import { CONFIG } from './config.js';

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 16;
    this.angle = -Math.PI / 2;
    this.lives = CONFIG.maxLives;
    this.invulnerableTimer = 0;
    this.fireCooldown = 0;
  }

  update(dt, input, width, height) {
    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer = Math.max(0, this.invulnerableTimer - dt);
    }
    if (this.fireCooldown > 0) {
      this.fireCooldown = Math.max(0, this.fireCooldown - dt);
    }

    let ax = 0;
    let ay = 0;
    const accel = CONFIG.playerAccel;

    if (input.isDown('ArrowLeft') || input.isDown('KeyA')) ax -= accel;
    if (input.isDown('ArrowRight') || input.isDown('KeyD')) ax += accel;
    if (input.isDown('ArrowUp') || input.isDown('KeyW')) ay -= accel;
    if (input.isDown('ArrowDown') || input.isDown('KeyS')) ay += accel;

    // Movement via keyboard acceleration + friction
    if (ax !== 0 || ay !== 0) {
      // Normalize diagonal acceleration
      const len = Math.hypot(ax, ay);
      if (len > 0) {
        ax = (ax / len) * accel;
        ay = (ay / len) * accel;
      }
      this.vx += ax * dt;
      this.vy += ay * dt;
    } else {
      // Friction
      const speed = Math.hypot(this.vx, this.vy);
      if (speed > 0) {
        const drop = speed * CONFIG.playerFriction * dt / CONFIG.playerMaxSpeed;
        const newSpeed = Math.max(0, speed - drop);
        this.vx = (this.vx / speed) * newSpeed;
        this.vy = (this.vy / speed) * newSpeed;
      }
    }

    // Clamp max speed
    const currentSpeed = Math.hypot(this.vx, this.vy);
    if (currentSpeed > CONFIG.playerMaxSpeed) {
      this.vx = (this.vx / currentSpeed) * CONFIG.playerMaxSpeed;
      this.vy = (this.vy / currentSpeed) * CONFIG.playerMaxSpeed;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Screen bounds padding
    const pad = this.radius + 4;
    if (this.x < pad) { this.x = pad; this.vx *= -0.3; }
    if (this.x > width - pad) { this.x = width - pad; this.vx *= -0.3; }
    if (this.y < pad) { this.y = pad; this.vy *= -0.3; }
    if (this.y > height - pad) { this.y = height - pad; this.vy *= -0.3; }

    // Orientation: if mouse active, point to mouse; otherwise point to velocity or straight up
    if (input.mouse.active) {
      this.angle = Math.atan2(input.mouse.y - this.y, input.mouse.x - this.x);
    } else if (Math.hypot(this.vx, this.vy) > 10) {
      this.angle = Math.atan2(this.vy, this.vx);
    }
  }

  canFire() {
    return this.fireCooldown <= 0;
  }

  resetFireCooldown() {
    this.fireCooldown = CONFIG.fireRate;
  }

  hit() {
    if (this.invulnerableTimer > 0) return false;
    this.lives = Math.max(0, this.lives - 1);
    this.invulnerableTimer = CONFIG.invulnerableTime;
    return true;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.lives = CONFIG.maxLives;
    this.invulnerableTimer = 0;
    this.fireCooldown = 0;
  }
}
