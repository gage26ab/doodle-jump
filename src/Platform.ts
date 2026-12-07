import type p5 from 'p5';
import { Player, WORLD_WIDTH } from './Player';

export type PlatformType = 'normal' | 'moving-h' | 'moving-v' | 'breaking';
export type PlatformItem = 'none' | 'spring' | 'jetpack' | 'propeller';

export class Platform {
  id: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
  width: number;
  height = 15;
  type: PlatformType;
  speed: number;
  range: number;
  angle: number;
  item: PlatformItem;
  springBounce = 0;
  bounce = 0;
  broken = false;

  constructor(
    id: number,
    x: number,
    y: number,
    type: PlatformType,
    width = 78,
    speed = 0,
    range = 0,
    angle = 0,
    item: PlatformItem = 'none',
  ) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.startX = x;
    this.startY = y;
    this.type = type;
    this.width = width;
    this.speed = speed;
    this.range = range;
    this.angle = angle;
    this.item = type === 'normal' ? item : 'none';
  }

  moveDown(amount: number) {
    this.y += amount;
    this.startY += amount;
  }

  update() {
    if (this.type === 'moving-h') {
      this.angle += this.speed;
      this.x = this.startX + Math.sin(this.angle) * this.range;
      if (this.x < 12) this.x = 12;
      if (this.x > WORLD_WIDTH - this.width - 12) {
        this.x = WORLD_WIDTH - this.width - 12;
      }
    } else if (this.type === 'moving-v') {
      this.angle += this.speed;
      this.y = this.startY + Math.sin(this.angle) * this.range;
    }

    this.bounce *= 0.8;
    if (this.bounce < 0.1) this.bounce = 0;

    this.springBounce *= 0.85;
    if (this.springBounce < 0.05) this.springBounce = 0;
  }

  checkPickup(player: Player): 'none' | 'jetpack' | 'propeller' {
    if (this.item !== 'jetpack' && this.item !== 'propeller') {
      return 'none';
    }
    const itemX = this.x + this.width / 2;
    const itemY = this.y - 16;
    const dx = Math.abs(player.x - itemX);
    const dy = Math.abs(player.y - itemY);
    if (dx < 26 && dy < 30) {
      const picked = this.item;
      this.item = 'none';
      return picked;
    }
    return 'none';
  }

  checkLanding(player: Player): 'none' | 'normal' | 'spring' {
    if (this.broken || player.vy <= 0) {
      return 'none';
    }

    const leftFoot = player.x - 12;
    const rightFoot = player.x + 12;
    const feetNow = player.y + player.height / 2;
    const feetBefore = player.prevY + player.height / 2;

    if (rightFoot < this.x - 3 || leftFoot > this.x + this.width + 3) {
      return 'none';
    }

    if (this.item === 'spring') {
      const mid = this.x + this.width / 2;
      const springTop = this.y - 12;
      if (
        rightFoot >= mid - 14 &&
        leftFoot <= mid + 14 &&
        feetBefore <= springTop + 14 &&
        feetNow >= springTop - 2
      ) {
        return 'spring';
      }
    }

    if (feetBefore <= this.y + 12 && feetNow >= this.y - 2) {
      return 'normal';
    }

    return 'none';
  }

  draw(p: p5) {
    const x = this.x;
    const y = this.y + this.bounce;
    const w = this.width;
    const h = this.height;

    p.push();

    if (this.item === 'spring') {
      const mid = x + w / 2;
      const sh = 11 + this.springBounce * 10;
      const topY = y - sh;
      p.stroke('#cbd5e1');
      p.strokeWeight(2.4);
      p.noFill();
      p.beginShape();
      p.vertex(mid - 8, y);
      p.vertex(mid + 8, y - sh * 0.3);
      p.vertex(mid - 8, y - sh * 0.6);
      p.vertex(mid + 8, y - sh * 0.85);
      p.vertex(mid, topY + 2);
      p.endShape();

      p.stroke('#091020');
      p.strokeWeight(2);
      p.fill('#fbbf24');
      p.rect(mid - 13, topY - 4, 26, 6, 3);
    } else if (this.item === 'jetpack') {
      const mid = x + w / 2;
      const bob = Math.sin(p.frameCount * 0.1) * 2;
      p.stroke('#091020');
      p.strokeWeight(2);
      p.fill('#ef4444');
      p.rect(mid - 10, y - 28 + bob, 9, 22, 4);
      p.rect(mid + 1, y - 28 + bob, 9, 22, 4);
      p.fill('#cbd5e1');
      p.rect(mid - 8, y - 8 + bob, 6, 5, 1.5);
      p.rect(mid + 2, y - 8 + bob, 6, 5, 1.5);
      p.fill('#fbbf24');
      p.rect(mid - 9, y - 21 + bob, 18, 4, 2);
    } else if (this.item === 'propeller') {
      const mid = x + w / 2;
      const bob = Math.sin(p.frameCount * 0.12) * 2;
      p.stroke('#091020');
      p.strokeWeight(2);
      p.fill('#38bdf8');
      p.arc(mid, y - 3 + bob, 26, 20, Math.PI, 0);
      p.fill('#fbbf24');
      p.rect(mid - 2, y - 18 + bob, 4, 6);
      p.fill('#ef4444');
      p.ellipse(mid, y - 18 + bob, 24, 5.5);
    }

    p.noStroke();
    p.fill(4, 8, 18, 115);
    p.rect(x + 2, y + 4, w, h, 8);

    if (this.type === 'normal') {
      p.stroke('#091020');
      p.strokeWeight(2.2);
      p.fill('#168a62');
      p.rect(x, y, w, h, 8);

      p.noStroke();
      p.fill('#34d399');
      p.rect(x + 2, y + 2, w - 4, h * 0.48, 6, 6, 2, 2);
    } else if (this.type === 'moving-h' || this.type === 'moving-v') {
      p.stroke('#091020');
      p.strokeWeight(2.2);
      p.fill(this.type === 'moving-v' ? '#0284c7' : '#2563eb');
      p.rect(x, y, w, h, 8);

      p.noStroke();
      p.fill(this.type === 'moving-v' ? '#38bdf8' : '#60a5fa');
      p.rect(x + 2, y + 2, w - 4, h * 0.46, 6, 6, 2, 2);

      p.fill('#fbbf24');
      p.stroke('#091020');
      p.strokeWeight(1.2);
      p.circle(x + 9, y + h / 2, 4.5);
      p.circle(x + w - 9, y + h / 2, 4.5);
    } else {
      const cx = x + w / 2;
      const gap = 3.2;

      p.stroke('#091020');
      p.strokeWeight(2.1);
      p.strokeJoin(p.ROUND);
      p.fill('#b45309');
      p.beginShape();
      p.vertex(x + 5, y);
      p.vertex(cx - 4, y);
      p.vertex(cx + 1.5, y + h * 0.32);
      p.vertex(cx - 5, y + h * 0.64);
      p.vertex(cx - 0.5, y + h);
      p.vertex(x + 5, y + h);
      p.vertex(x, y + h - 4);
      p.vertex(x, y + 4);
      p.endShape(p.CLOSE);

      p.noStroke();
      p.fill('#f59e0b');
      p.beginShape();
      p.vertex(x + 5, y + 2);
      p.vertex(cx - 4.5, y + 2);
      p.vertex(cx - 0.5, y + h * 0.34);
      p.vertex(cx - 4.2, y + h * 0.52);
      p.vertex(x + 2, y + h * 0.52);
      p.vertex(x + 2, y + 4.5);
      p.endShape(p.CLOSE);

      p.stroke('#091020');
      p.strokeWeight(2.1);
      p.strokeJoin(p.ROUND);
      p.fill('#b45309');
      p.beginShape();
      p.vertex(cx - 4 + gap + 2, y);
      p.vertex(x + w - 5, y);
      p.vertex(x + w, y + 4);
      p.vertex(x + w, y + h - 4);
      p.vertex(x + w - 5, y + h);
      p.vertex(cx - 0.5 + gap + 2.5, y + h);
      p.vertex(cx - 5 + gap + 2.5, y + h * 0.64);
      p.vertex(cx + 1.5 + gap + 2, y + h * 0.32);
      p.endShape(p.CLOSE);

      p.noStroke();
      p.fill('#f59e0b');
      p.beginShape();
      p.vertex(cx - 1.2 + gap, y + 2);
      p.vertex(x + w - 5, y + 2);
      p.vertex(x + w - 2, y + 4.5);
      p.vertex(x + w - 2, y + h * 0.52);
      p.vertex(cx - 1.5 + gap, y + h * 0.52);
      p.vertex(cx + 2.5 + gap, y + h * 0.32);
      p.endShape(p.CLOSE);

      p.fill('#fbbf24');
      p.stroke('#091020');
      p.strokeWeight(1.2);
      p.triangle(cx - 1.5, y - 1.5, cx + 2.5, y - 2.5, cx + 1, y + 1.8);
    }

    p.pop();
  }
}

export class BrokenPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  angle = 0;
  spin: number;
  life = 36;

  constructor(x: number, y: number, width: number, height: number, side: 'left' | 'right') {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.vx = side === 'left' ? -2 : 2;
    this.vy = -1.5;
    this.spin = side === 'left' ? -0.1 : 0.1;
  }

  update(): boolean {
    this.vy += 0.35;
    this.x += this.vx;
    this.y += this.vy;
    this.angle += this.spin;
    this.life -= 1;
    return this.life > 0;
  }

  draw(p: p5) {
    const alpha = (this.life / 36) * 255;
    p.push();
    p.translate(this.x + this.width / 2, this.y + this.height / 2);
    p.rotate(this.angle);
    p.stroke(15, 23, 42, alpha);
    p.strokeWeight(2);
    p.fill(180, 83, 9, alpha);
    p.rect(-this.width / 2, -this.height / 2, this.width, this.height, 3);
    p.noStroke();
    p.fill(245, 158, 11, alpha);
    p.rect(-this.width / 2 + 2, -this.height / 2 + 2, this.width - 4, this.height * 0.42, 2);
    p.pop();
  }
}
