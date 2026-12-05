import { Monster } from './Monster';
import { BrokenPiece, Platform, PlatformItem, PlatformType } from './Platform';
import { Player, WORLD_HEIGHT, WORLD_WIDTH } from './Player';

export type GameState = 'menu' | 'playing' | 'paused' | 'gameover';

export interface GameSnapshot {
  state: GameState;
  score: number;
  bestScore: number;
  altitude: number;
  platformsLanded: number;
  isNewBest: boolean;
}

const CAMERA_LINE = 320;
const PLATFORM_WIDTH = 78;

export class Game {
  state: GameState = 'menu';
  player = new Player(WORLD_WIDTH / 2, WORLD_HEIGHT - 120);
  platforms: Platform[] = [];
  brokenPieces: BrokenPiece[] = [];
  monsters: Monster[] = [];
  bullets: { x: number; y: number; vy: number }[] = [];
  popups: { x: number; y: number; text: string; life: number }[] = [];
  clouds: { x: number; y: number; size: number; speed: number }[] = [];
  stars: { x: number; y: number; size: number; offset: number }[] = [];

  score = 0;
  bonusScore = 0;
  bestScore = 0;
  altitude = 0;
  platformsLanded = 0;
  isNewBest = false;
  totalScroll = 0;
  menuFade = 1;
  ripple = 0;
  launchY = WORLD_HEIGHT - 84;
  shootCooldown = 0;

  nextId = 1;
  highestY = WORLD_HEIGHT - 84;
  lastVerticalRange = 0;
  lastPlatformId = -1;
  startPad: Platform;

  constructor(savedBest = 0) {
    this.bestScore = savedBest;
    this.startPad = new Platform(1, WORLD_WIDTH / 2 - 68, WORLD_HEIGHT - 84, 'normal', 136);

    for (let i = 0; i < 10; i++) {
      this.clouds.push({
        x: -200 + Math.random() * (WORLD_WIDTH + 400),
        y: (i / 10) * WORLD_HEIGHT,
        size: 0.7 + Math.random() * 0.7,
        speed: 0.12 + Math.random() * 0.2,
      });
    }

    for (let i = 0; i < 45; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        size: i % 5 === 0 ? 4.5 : 2.8,
        offset: Math.random() * 6.28,
      });
    }

    this.setupMenu();
  }

  getSnapshot(): GameSnapshot {
    return {
      state: this.state,
      score: this.score,
      bestScore: this.bestScore,
      altitude: this.altitude,
      platformsLanded: this.platformsLanded,
      isNewBest: this.isNewBest,
    };
  }

  makeStartingPlatforms() {
    this.nextId = 1;
    this.lastVerticalRange = 0;
    this.lastPlatformId = -1;
    this.platforms = [];
    this.brokenPieces = [];
    this.monsters = [];
    this.bullets = [];
    this.popups = [];

    const padY = WORLD_HEIGHT - 84;
    this.launchY = padY;
    this.startPad = new Platform(this.nextId++, WORLD_WIDTH / 2 - 68, padY, 'normal', 136);
    this.platforms.push(this.startPad);

    this.highestY = padY;
    this.addPlatformsAbove(true);
  }

  setupMenu() {
    this.state = 'menu';
    this.score = 0;
    this.bonusScore = 0;
    this.altitude = 0;
    this.platformsLanded = 0;
    this.isNewBest = false;
    this.totalScroll = 0;
    this.menuFade = 1;
    this.ripple = 0;
    this.shootCooldown = 0;

    this.makeStartingPlatforms();
    this.player.reset(WORLD_WIDTH / 2, this.startPad.y - this.player.height / 2 - 28);
  }

  startGame() {
    const cameFromMenu = this.state === 'menu' && this.platforms.length > 0;
    this.state = 'playing';
    this.score = 0;
    this.bonusScore = 0;
    this.altitude = 0;
    this.platformsLanded = 0;
    this.isNewBest = false;
    this.totalScroll = 0;
    this.lastPlatformId = -1;
    this.ripple = 0.01;
    this.shootCooldown = 0;
    this.bullets = [];
    this.popups = [];

    if (cameFromMenu) {
      this.launchY = this.startPad.y;
      this.addPlatformsAbove(false);
      return;
    }

    this.menuFade = 0;
    this.makeStartingPlatforms();
    this.player.reset(WORLD_WIDTH / 2, this.startPad.y - this.player.height / 2 - 30);
  }

  shoot() {
    if (this.state !== 'playing' || this.player.knockedOut || this.shootCooldown > 0) {
      return;
    }
    this.bullets.push({
      x: this.player.x,
      y: this.player.y - 24,
      vy: -18,
    });
    this.shootCooldown = 14;
    this.player.shootPose = 10;
  }

  pickPlatformType(difficulty: number): PlatformType {
    const roll = Math.random();
    const moveHChance = 0.18 + difficulty * 0.24;
    const moveVChance = 0.1 + difficulty * 0.16;

    if (roll < moveHChance) return 'moving-h';
    if (roll < moveHChance + moveVChance) return 'moving-v';
    return 'normal';
  }

  pickPlatformItem(): PlatformItem {
    if (this.altitude <= 12) return 'none';
    const roll = Math.random();
    if (roll < 0.035) return 'jetpack';
    if (roll < 0.08) return 'propeller';
    if (roll < 0.2) return 'spring';
    return 'none';
  }

  addPlatformsAbove(keepCenterClear = false) {
    let count = 0;
    const firstSide = Math.random() < 0.5 ? -1 : 1;

    while (this.highestY > -160 && count < 40) {
      count += 1;
      const difficulty = Math.min(1, this.altitude / 450);
      const type = this.pickPlatformType(difficulty);

      let width = PLATFORM_WIDTH;
      if (difficulty > 0.55 && type === 'normal') {
        width = Math.round(PLATFORM_WIDTH - (difficulty - 0.55) * 18);
      }

      const margin = 18;
      let x = margin + Math.random() * (WORLD_WIDTH - width - margin * 2);
      let speed = 0;
      let range = 0;
      const angle = Math.random() * Math.PI * 2;
      const avoidCenter = keepCenterClear && count <= 2;
      const side = count % 2 === 1 ? firstSide : -firstSide;

      if (type === 'moving-h') {
        range = avoidCenter ? 20 + Math.random() * 14 : 42 + Math.random() * (56 + difficulty * 36);
        speed = 0.02 + difficulty * 0.02 + Math.random() * 0.01;
        if (avoidCenter) {
          x = side < 0 ? margin + range + 6 : WORLD_WIDTH - width - margin - range - 6;
        } else {
          const minX = margin + range;
          const maxX = WORLD_WIDTH - width - margin - range;
          if (maxX > minX) {
            x = minX + Math.random() * (maxX - minX);
          } else {
            x = (WORLD_WIDTH - width) / 2;
            range = Math.max(24, (WORLD_WIDTH - width) / 2 - margin);
          }
        }
      } else {
        if (avoidCenter) {
          if (side < 0) {
            const maxLeft = WORLD_WIDTH / 2 - width - 38;
            x = margin + Math.random() * Math.max(1, maxLeft - margin);
          } else {
            const minRight = WORLD_WIDTH / 2 + 38;
            const maxRight = WORLD_WIDTH - width - margin;
            x = minRight + Math.random() * Math.max(1, maxRight - minRight);
          }
        }
        if (type === 'moving-v') {
          range = 14 + Math.random() * 10;
          speed = 0.022 + difficulty * 0.014 + Math.random() * 0.008;
        }
      }

      const verticalRange = type === 'moving-v' ? range : 0;
      const maxSafeGap = Math.max(68, Math.min(130, 132 - this.lastVerticalRange - verticalRange));
      const minGap = Math.min(maxSafeGap - 8, 54 + difficulty * 28);
      const maxGap = Math.min(maxSafeGap, 92 + difficulty * 40);
      const gap = minGap + Math.random() * Math.max(1, maxGap - minGap);
      const nextY = this.highestY - gap;

      const item: PlatformItem = type === 'normal' ? this.pickPlatformItem() : 'none';
      this.platforms.push(
        new Platform(this.nextId++, x, nextY, type, width, speed, range, angle, item),
      );

      if (Math.random() < 0.2 + difficulty * 0.25) {
        const breakY = nextY + gap * (0.35 + Math.random() * 0.3);
        let breakX = margin + Math.random() * (WORLD_WIDTH - PLATFORM_WIDTH - margin * 2);
        if (avoidCenter) {
          breakX = side < 0 ? WORLD_WIDTH - PLATFORM_WIDTH - margin - 12 : margin + 12;
        } else if (Math.abs(breakX - x) < PLATFORM_WIDTH + 10) {
          breakX = x > WORLD_WIDTH / 2 ? margin + 16 : WORLD_WIDTH - PLATFORM_WIDTH - margin - 16;
        }
        this.platforms.push(new Platform(this.nextId++, breakX, breakY, 'breaking'));
      }

      if (!keepCenterClear && this.altitude > 28 && item === 'none') {
        let tooClose = false;
        for (let i = 0; i < this.monsters.length; i++) {
          if (Math.abs(this.monsters[i].startY - (nextY - 36)) < 240) {
            tooClose = true;
            break;
          }
        }
        if (!tooClose && Math.random() < 0.07 + difficulty * 0.07) {
          const mx = 52 + Math.random() * (WORLD_WIDTH - 104);
          const kind = Math.random() < 0.55 ? 'floater' : 'jumper';
          this.monsters.push(new Monster(mx, nextY - 36, kind));
        }
      }

      this.highestY = nextY;
      this.lastVerticalRange = verticalRange;
    }
  }

  defeatMonster(monster: Monster) {
    monster.alive = false;
    this.bonusScore += 100;
    this.score = Math.floor(this.totalScroll / 2) + this.bonusScore;
    this.popups.push({
      x: monster.x,
      y: monster.y - 10,
      text: '+100',
      life: 40,
    });
  }

  update(moveLeft: boolean, moveRight: boolean) {
    if (this.state === 'paused' || this.state === 'gameover') {
      return;
    }

    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      c.x += c.speed;
      if (c.x > WORLD_WIDTH + 240) {
        c.x = -240;
      }
    }

    for (let i = 0; i < this.platforms.length; i++) {
      this.platforms[i].update();
    }

    if (this.state === 'menu') {
      this.player.update(false, false);
      if (this.startPad.checkLanding(this.player) !== 'none') {
        this.player.y = this.startPad.y - this.player.height / 2;
        this.player.jump(false);
        this.startPad.bounce = 6;
      }
      return;
    }

    if (this.menuFade > 0) {
      this.menuFade = Math.max(0, this.menuFade - 0.045);
    }

    if (this.ripple > 0) {
      this.ripple += 0.04;
      if (this.ripple >= 1) this.ripple = 0;
    }

    if (this.shootCooldown > 0) {
      this.shootCooldown -= 1;
    }

    for (let i = this.brokenPieces.length - 1; i >= 0; i--) {
      if (!this.brokenPieces[i].update()) {
        this.brokenPieces.splice(i, 1);
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].y -= 0.9;
      this.popups[i].life -= 1;
      if (this.popups[i].life <= 0) {
        this.popups.splice(i, 1);
      }
    }

    for (let i = this.monsters.length - 1; i >= 0; i--) {
      this.monsters[i].update();
      if (!this.monsters[i].alive || this.monsters[i].y > WORLD_HEIGHT + 70) {
        this.monsters.splice(i, 1);
      }
    }

    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.y += b.vy;
      let hit = false;

      for (let j = 0; j < this.monsters.length; j++) {
        const m = this.monsters[j];
        if (!m.alive) continue;
        if (Math.abs(b.x - m.x) < m.width * 0.55 && Math.abs(b.y - m.y) < m.height * 0.65) {
          this.defeatMonster(m);
          hit = true;
          break;
        }
      }

      if (hit || b.y < -30) {
        this.bullets.splice(i, 1);
      }
    }

    this.player.update(moveLeft, moveRight);

    if (!this.player.knockedOut) {
      for (let i = 0; i < this.platforms.length; i++) {
        const picked = this.platforms[i].checkPickup(this.player);
        if (picked !== 'none') {
          this.player.startPowerup(picked);
          this.popups.push({
            x: this.player.x,
            y: this.player.y - 26,
            text: picked === 'jetpack' ? 'JETPACK!' : 'PROPELLER!',
            life: 44,
          });
        }
      }

      for (let i = 0; i < this.monsters.length; i++) {
        const m = this.monsters[i];
        if (!m.alive) continue;
        const dx = Math.abs(this.player.x - m.x);
        const dy = Math.abs(this.player.y - m.y);

        if (dx < 30 && dy < 28) {
          if (this.player.powerup !== 'none') {
            this.defeatMonster(m);
          } else if (this.player.vy > 0 && this.player.prevY < m.y) {
            this.defeatMonster(m);
            this.player.jump(false);
          } else {
            this.player.knockedOut = true;
            this.player.vy = -5;
          }
          break;
        }
      }

      if (this.player.vy > 0) {
        for (let i = 0; i < this.platforms.length; i++) {
          const plat = this.platforms[i];
          const hit = plat.checkLanding(this.player);

          if (hit !== 'none') {
            const hitSpring = hit === 'spring';
            this.player.y = plat.y - this.player.height / 2;
            this.player.jump(hitSpring);

            if (this.lastPlatformId !== plat.id) {
              this.platformsLanded += 1;
              this.lastPlatformId = plat.id;
            }

            if (plat.type === 'breaking') {
              const half = plat.width / 2;
              this.brokenPieces.push(
                new BrokenPiece(plat.x, plat.y, half, plat.height, 'left'),
                new BrokenPiece(plat.x + half, plat.y, half, plat.height, 'right'),
              );
              this.platforms.splice(i, 1);
            } else {
              plat.bounce = hitSpring ? 9 : 6;
              if (hitSpring) plat.springBounce = 1;
            }
            break;
          }
        }
      }
    }

    if (this.player.y < CAMERA_LINE) {
      const shift = CAMERA_LINE - this.player.y;
      this.player.y = CAMERA_LINE;
      this.player.prevY += shift;
      this.scrollDown(shift);

      this.totalScroll += shift;
      this.score = Math.floor(this.totalScroll / 2) + this.bonusScore;
      this.altitude = Math.floor(this.totalScroll / 10);
    }

    for (let i = this.platforms.length - 1; i >= 0; i--) {
      if (this.platforms[i].y > WORLD_HEIGHT + 44) {
        this.platforms.splice(i, 1);
      }
    }

    this.addPlatformsAbove(false);

    if (this.player.y - this.player.height / 2 > WORLD_HEIGHT + 24) {
      this.state = 'gameover';
      if (this.score > this.bestScore && this.score > 0) {
        this.bestScore = this.score;
        this.isNewBest = true;
      }
    }
  }

  scrollDown(amount: number) {
    for (let i = 0; i < this.platforms.length; i++) {
      this.platforms[i].moveDown(amount);
    }
    for (let i = 0; i < this.brokenPieces.length; i++) {
      this.brokenPieces[i].y += amount;
    }
    for (let i = 0; i < this.monsters.length; i++) {
      this.monsters[i].moveDown(amount);
    }
    for (let i = 0; i < this.bullets.length; i++) {
      this.bullets[i].y += amount;
    }
    for (let i = 0; i < this.popups.length; i++) {
      this.popups[i].y += amount;
    }
    for (let i = 0; i < this.clouds.length; i++) {
      this.clouds[i].y += amount * 0.25;
      if (this.clouds[i].y > WORLD_HEIGHT + 80) {
        this.clouds[i].y = -60;
        this.clouds[i].x = -200 + Math.random() * (WORLD_WIDTH + 400);
      }
    }
    this.highestY += amount;
    this.launchY += amount;
  }
}
