import p5 from 'p5';
import { Game, GameSnapshot, GameState } from './Game';
import { WORLD_HEIGHT, WORLD_WIDTH } from './Player';

export interface GameController {
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  goToMenu: () => void;
  setTouch: (dir: 'left' | 'right', pressed: boolean) => void;
  cleanup: () => void;
}

function isLeftKey(e: KeyboardEvent): boolean {
  return e.key === 'ArrowLeft' || e.code === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.code === 'KeyA';
}

function isRightKey(e: KeyboardEvent): boolean {
  return e.key === 'ArrowRight' || e.code === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.code === 'KeyD';
}

export function mountP5Game(
  container: HTMLElement,
  savedBest: number,
  onChange: (snapshot: GameSnapshot) => void,
): GameController {
  const game = new Game(savedBest);
  const keys = { left: false, right: false };
  let touchLeft = false;
  let touchRight = false;
  let lastScore = -1;
  let lastState: GameState = game.state;

  function notify() {
    lastScore = game.score;
    lastState = game.state;
    onChange(game.getSnapshot());
  }

  function clearKeys() {
    keys.left = false;
    keys.right = false;
    touchLeft = false;
    touchRight = false;
  }

  function blurActive() {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  function startGame() {
    clearKeys();
    game.startGame();
    notify();
    blurActive();
  }

  function pauseGame() {
    if (game.state === 'playing') {
      clearKeys();
      game.state = 'paused';
      notify();
    }
  }

  function resumeGame() {
    if (game.state === 'paused') {
      clearKeys();
      game.state = 'playing';
      notify();
      blurActive();
    }
  }

  function goToMenu() {
    clearKeys();
    game.setupMenu();
    notify();
  }

  function onKeyDown(e: KeyboardEvent) {
    if (isLeftKey(e)) {
      e.preventDefault();
      keys.left = true;
    }
    if (isRightKey(e)) {
      e.preventDefault();
      keys.right = true;
    }
    if (e.repeat) return;

    if (e.key === 'ArrowUp' || e.code === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.code === 'KeyW') {
      if (game.state === 'playing') {
        e.preventDefault();
        game.shoot();
      }
    } else if (e.key === ' ' || e.code === 'Space') {
      e.preventDefault();
      if (game.state === 'menu' || game.state === 'gameover') {
        startGame();
      } else if (game.state === 'playing') {
        game.shoot();
      }
    } else if (e.key === 'Enter' && (game.state === 'menu' || game.state === 'gameover')) {
      e.preventDefault();
      startGame();
    } else if (e.key === 'p' || e.key === 'P' || e.code === 'KeyP' || e.key === 'Escape') {
      if (game.state === 'playing') pauseGame();
      else if (game.state === 'paused') resumeGame();
    } else if ((e.key === 'r' || e.key === 'R' || e.code === 'KeyR') && game.state !== 'menu') {
      startGame();
    }
  }

  function onKeyUp(e: KeyboardEvent) {
    if (isLeftKey(e)) keys.left = false;
    if (isRightKey(e)) keys.right = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', clearKeys);
  notify();

  const sketch = (p: p5) => {
    p.setup = () => {
      const canvas = p.createCanvas(p.windowWidth, p.windowHeight);
      canvas.elt.style.display = 'block';
      canvas.elt.addEventListener('pointerdown', () => {
        if (game.state === 'playing') game.shoot();
      });
      p.frameRate(60);
      p.textFont('JetBrains Mono');
    };

    p.windowResized = () => {
      p.resizeCanvas(p.windowWidth, p.windowHeight);
    };

    p.draw = () => {
      game.update(keys.left || touchLeft, keys.right || touchRight);

      if (game.score !== lastScore || game.state !== lastState) {
        notify();
      }

      p.background(14, 23, 44);

      p.noStroke();
      for (let i = 0; i < game.stars.length; i++) {
        const star = game.stars[i];
        const sx = star.x * p.width;
        const sy = (star.y * p.height + game.totalScroll * 0.08) % p.height;
        const glow = 120 + Math.sin(p.frameCount * 0.04 + star.offset) * 80;
        p.fill(248, 250, 255, glow);
        p.circle(sx, sy, star.size);
      }

      const scale = Math.min(p.width / WORLD_WIDTH, p.height / WORLD_HEIGHT);
      const playW = WORLD_WIDTH * scale;
      const playH = WORLD_HEIGHT * scale;

      p.push();
      p.translate((p.width - playW) / 2, (p.height - playH) / 2);
      p.scale(scale);

      for (let i = 0; i < game.clouds.length; i++) {
        const c = game.clouds[i];
        p.push();
        p.translate(c.x, c.y);
        p.scale(c.size);
        p.noStroke();
        p.fill(40, 60, 100, 75);
        p.circle(-20, -4, 34);
        p.circle(4, -12, 44);
        p.circle(26, -2, 30);
        p.rect(-42, -2, 84, 18, 9);
        p.pop();
      }

      if (game.totalScroll < 640) {
        const baseY = WORLD_HEIGHT + game.totalScroll * 0.35;
        p.noStroke();
        p.fill(20, 33, 62, 210);
        p.beginShape();
        p.vertex(-360, baseY + 60);
        p.vertex(-220, baseY - 90);
        p.vertex(100, baseY - 120);
        p.vertex(280, baseY - 50);
        p.vertex(470, baseY - 130);
        p.vertex(840, baseY + 60);
        p.endShape(p.CLOSE);
      }

      if (p.width > playW + 36) {
        p.noStroke();
        p.fill(255, 255, 255, 9);
        p.rect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

        p.stroke(148, 184, 232, 52);
        p.strokeWeight(1.5);
        p.line(WORLD_WIDTH, 0, WORLD_WIDTH, WORLD_HEIGHT);

        const startMeters = Math.floor(game.totalScroll / 100) * 10;
        p.textSize(10);
        for (let m = startMeters; m <= startMeters + 90; m += 10) {
          if (m <= 0) continue;
          const y = WORLD_HEIGHT - (m * 10 - game.totalScroll);
          if (y < 20 || y > WORLD_HEIGHT - 20) continue;

          p.stroke(148, 184, 232, 68);
          p.strokeWeight(1.2);
          p.line(WORLD_WIDTH, y, WORLD_WIDTH + 10, y);

          if (m % 20 === 0) {
            p.noStroke();
            p.fill(148, 184, 232, 145);
            p.textAlign(p.LEFT, p.CENTER);
            p.text(`${m}m`, WORLD_WIDTH + 14, y);
          }
        }
      }

      if (game.state === 'playing' && game.ripple > 0 && game.ripple < 1) {
        p.noFill();
        p.stroke(52, 211, 153, (1 - game.ripple) * 170);
        p.strokeWeight(2.5);
        p.ellipse(WORLD_WIDTH / 2, game.launchY + 8, 110 + game.ripple * 120, 22 + game.ripple * 28);
      }

      for (let i = 0; i < game.platforms.length; i++) {
        game.platforms[i].draw(p);
      }

      if (game.menuFade > 0.01) {
        p.noStroke();
        const strips = 6;
        const stripHeight = 400 / strips;
        for (let s = 0; s < strips; s++) {
          p.fill(8, 13, 28, (1 - s / strips) * 110 * game.menuFade);
          p.rect(0, s * stripHeight, WORLD_WIDTH, stripHeight + 1);
        }
      }

      for (let i = 0; i < game.brokenPieces.length; i++) {
        game.brokenPieces[i].draw(p);
      }

      for (let i = 0; i < game.monsters.length; i++) {
        game.monsters[i].draw(p);
      }

      for (let i = 0; i < game.bullets.length; i++) {
        const b = game.bullets[i];
        p.stroke('#070c18');
        p.strokeWeight(2);
        p.fill('#fde047');
        p.circle(b.x, b.y, 11);
        p.noStroke();
        p.fill('#ffffff');
        p.circle(b.x - 1.5, b.y - 1.5, 3.5);
      }

      game.player.draw(p);

      for (let i = 0; i < game.popups.length; i++) {
        const pop = game.popups[i];
        const alpha = (pop.life / 44) * 255;
        p.push();
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(14);
        p.stroke(7, 12, 24, alpha);
        p.strokeWeight(3);
        p.fill(253, 224, 71, alpha);
        p.text(pop.text, pop.x, pop.y);
        p.pop();
      }

      p.pop();
    };
  };

  const p5App = new p5(sketch, container);

  return {
    startGame,
    pauseGame,
    resumeGame,
    goToMenu,
    setTouch(dir, pressed) {
      if (dir === 'left') touchLeft = pressed;
      else touchRight = pressed;
    },
    cleanup() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
      p5App.remove();
    },
  };
}
