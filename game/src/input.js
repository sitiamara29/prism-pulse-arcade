export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = {};
    this.mouse = { x: canvas.width / 2, y: canvas.height / 2, down: false, active: false };
    this.enterPressedThisFrame = false;
    this.spacePressedThisFrame = false;

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space',' '].includes(e.key)) {
        e.preventDefault();
      }
      this.keys[e.code] = true;
      if (e.code === 'Enter') {
        this.enterPressedThisFrame = true;
      }
      if (e.code === 'Space') {
        this.spacePressedThisFrame = true;
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      this.mouse.x = (e.clientX - rect.left) * scaleX;
      this.mouse.y = (e.clientY - rect.top) * scaleY;
      this.mouse.active = true;
    });

    canvas.addEventListener('mousedown', (e) => {
      this.mouse.down = true;
      this.mouse.active = true;
    });

    window.addEventListener('mouseup', () => {
      this.mouse.down = false;
    });

    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        this.mouse.x = (e.touches[0].clientX - rect.left) * scaleX;
        this.mouse.y = (e.touches[0].clientY - rect.top) * scaleY;
        this.mouse.down = true;
        this.mouse.active = true;
      }
    });

    canvas.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        this.mouse.x = (e.touches[0].clientX - rect.left) * scaleX;
        this.mouse.y = (e.touches[0].clientY - rect.top) * scaleY;
        this.mouse.active = true;
      }
    });

    canvas.addEventListener('touchend', () => {
      this.mouse.down = false;
    });
  }

  isDown(code) {
    return !!this.keys[code];
  }

  consumeEnter() {
    const val = this.enterPressedThisFrame;
    this.enterPressedThisFrame = false;
    return val;
  }

  consumeSpace() {
    const val = this.spacePressedThisFrame;
    this.spacePressedThisFrame = false;
    return val;
  }

  resetFrame() {
    this.enterPressedThisFrame = false;
    this.spacePressedThisFrame = false;
  }
}
