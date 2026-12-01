export const CONFIG = {
  canvasWidth: 960,
  canvasHeight: 540,
  playerSpeed: 420,
  playerMaxSpeed: 520,
  playerAccel: 2200,
  playerFriction: 1400,
  bulletSpeed: 900,
  fireRate: 0.12, // seconds between shots
  maxLives: 3,
  invulnerableTime: 1.5,
  comboDecayRate: 0.7, // combo score multiplier decays per sec
  maxCombo: 9,
  shardSizes: {
    large: { radius: 36, points: 100, hp: 3, speed: 90 },
    medium: { radius: 22, points: 250, hp: 2, speed: 140 },
    small: { radius: 12, points: 500, hp: 1, speed: 200 }
  },
  boss: {
    radius: 65,
    hp: 45,
    points: 5000,
    speed: 70
  }
};
