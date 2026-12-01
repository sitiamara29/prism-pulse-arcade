// Deterministic screenshot staging: game/index.html?shot=title|play|over&seed=1
// Forces a staged state, renders one frame, then sets window.__shotReady.
let shotRngState = 1;

function installSeededRandom(seed) {
  shotRngState = 1 + Number(seed) * 0.0001;
  Math.random = function () {
    shotRngState = (shotRngState * 16807) % 2147483647;
    return (shotRngState - 1) / 2147483646;
  };
}

export function initShots(gameInstance) {
  const urlParams = new URLSearchParams(window.location.search);
  const shotMode = urlParams.get('shot');
  if (!shotMode) return;

  installSeededRandom(urlParams.get('seed') || '1');

  window.addEventListener('load', () => {
    setTimeout(() => {
      if (shotMode === 'title') {
        gameInstance.state = 'title';
      } else if (shotMode === 'play') {
        gameInstance.start();
        gameInstance.score = 14820;
        gameInstance.combo = 6;
        gameInstance.comboTimer = 2.5;
        gameInstance.waveManager.wave = 3;
        gameInstance.waveManager.messageTimer = 1.2;
        gameInstance.waveManager.messageText = 'WAVE 3';
        gameInstance.player.lives = 2;
        gameInstance.player.angle = -0.5;
        gameInstance.enemyManager.spawnShard(220, 160, 'large');
        gameInstance.enemyManager.spawnShard(700, 380, 'large');
        gameInstance.enemyManager.spawnShard(560, 140, 'medium');
        gameInstance.enemyManager.spawnShard(360, 420, 'medium');
        gameInstance.enemyManager.spawnShard(820, 220, 'small');
        gameInstance.bullets.fire(480, 260, -1.2);
        gameInstance.bullets.fire(470, 270, -0.6);
        gameInstance.bullets.fire(495, 275, 0.1);
        gameInstance.bullets.fire(450, 285, 0.7);
        gameInstance.particleSystem.spawnExplosion(500, 260, '#ff00aa', 60);
        gameInstance.enemyManager.spawnShard(700, 380, 'large');
        gameInstance.enemyManager.spawnShard(560, 140, 'medium');
        gameInstance.enemyManager.spawnShard(360, 420, 'medium');
        gameInstance.enemyManager.spawnShard(820, 220, 'small');
        gameInstance.particleSystem.spawnExplosion(500, 260, '#ff00aa', 40);
        gameInstance.particleSystem.spawnPopup(500, 220, '+500', '#ffbb00');
        gameInstance.particleSystem.spawnExplosion(300, 380, '#00f3ff', 25);
      } else if (shotMode === 'over') {
        gameInstance.start();
        gameInstance.state = 'gameover';
        gameInstance.score = 41230;
        gameInstance.waveManager.wave = 7;
        gameInstance.particleSystem.spawnExplosion(480, 270, '#00f3ff', 50);
      }
      gameInstance.renderFrameForShot();
      gameInstance.__frozen = true;
      window.__shotReady = true;
    }, 250);
  });
}
