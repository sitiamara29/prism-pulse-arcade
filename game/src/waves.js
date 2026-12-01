export class WaveManager {
  constructor() {
    this.wave = 1;
    this.waveTimer = 0;
    this.state = 'spawning'; // spawning, active, boss, completed
    this.messageTimer = 0;
    this.messageText = '';
  }

  startWave(waveNum, enemyManager, width, height) {
    this.wave = waveNum;
    this.state = 'active';
    this.messageTimer = 2.5;

    if (this.wave % 5 === 0) {
      this.messageText = `WAVE ${this.wave}: GUARDIAN PRISM`;
      enemyManager.spawnBoss(width, height);
    } else {
      this.messageText = `WAVE ${this.wave}`;
      const count = 2 + Math.floor(this.wave * 1.5);
      for (let i = 0; i < count; i++) {
        // Spawn near edges avoiding center
        let x = Math.random() < 0.5 ? Math.random() * 150 : width - Math.random() * 150;
        let y = Math.random() < 0.5 ? Math.random() * 150 : height - Math.random() * 150;
        enemyManager.spawnShard(x, y, 'large');
      }
    }
  }

  update(dt, enemyManager, width, height) {
    if (this.messageTimer > 0) {
      this.messageTimer = Math.max(0, this.messageTimer - dt);
    }

    // Check if wave is cleared
    if (this.state === 'active') {
      const allShardsDead = enemyManager.enemies.length === 0;
      const bossDead = (this.wave % 5 === 0) ? enemyManager.boss === null : true;

      if (allShardsDead && bossDead) {
        this.state = 'completed';
        this.waveTimer = 1.5; // brief pause before next wave
      }
    } else if (this.state === 'completed') {
      this.waveTimer -= dt;
      if (this.waveTimer <= 0) {
        this.startWave(this.wave + 1, enemyManager, width, height);
      }
    }
  }

  reset() {
    this.wave = 1;
    this.waveTimer = 0;
    this.state = 'spawning';
    this.messageTimer = 0;
  }
}
