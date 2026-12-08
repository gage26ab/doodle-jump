import type p5 from 'p5';
import { WORLD_WIDTH } from './Player';

export type MonsterKind = 'floater' | 'jumper';

export class Monster {
  x: number;
  y: number;
  startX: number;
  startY: number;
  width = 46;
  height = 34;
  kind: MonsterKind;
  angle: number;
  speed: number;
  range: number;
  alive = true;

  constructor(x: number, y: number, kind: MonsterKind) {
    this.x = x;
    this.y = y;
    this.startX = x;
    this.startY = y;
    this.kind = kind;
    this.angle = Math.random() * Math.PI * 2;
    this.speed = kind === 'floater' ? 0.045 : 0.07;
    this.range = kind === 'floater' ? 38 : 16;
  }

  moveDown(amount: number) {
    this.y += amount;
    this.startY += amount;
  }

  update() {
    this.angle += this.speed;
    if (this.kind === 'floater') {
      this.x = this.startX + Math.sin(this.angle) * this.range;
      this.y = this.startY + Math.cos(this.angle * 2) * 6;
      if (this.x < 34) this.x = 34;
      if (this.x > WORLD_WIDTH - 34) this.x = WORLD_WIDTH - 34;
    } else {
      this.y = this.startY + Math.sin(this.angle) * this.range;
    }
  }

  draw(p: p5) {
    if (!this.alive) return;

    p.push();
    p.translate(this.x, this.y);

    const outline = '#070c18';
    const flap = Math.sin(p.frameCount * 0.35) * 0.4;

    if (this.kind === 'floater') {
      p.stroke(outline);
      p.strokeWeight(2);
      p.fill('#bef264');

      p.push();
      p.translate(-22, -2);
      p.rotate(-0.4 + flap);
      p.ellipse(0, 0, 14, 8);
      p.pop();

      p.push();
      p.translate(22, -2);
      p.rotate(0.4 - flap);
      p.ellipse(0, 0, 14, 8);
      p.pop();

      p.fill('#84cc16');
      p.ellipse(0, 0, 42, 30);

      p.fill('#ffffff');
      p.circle(0, -4, 15);
      p.noStroke();
      p.fill(outline);
      p.circle(Math.sin(this.angle) * 2.5, -4, 7);
      p.fill('#ffffff');
      p.circle(Math.sin(this.angle) * 2.5 - 2, -6, 2.2);

      p.stroke(outline);
      p.strokeWeight(2);
      p.noFill();
      p.arc(0, 5, 14, 7, 0.2, Math.PI - 0.2);

      p.fill('#ffffff');
      p.triangle(-4, 7, -1, 7, -2.5, 11);
      p.triangle(1, 7, 4, 7, 2.5, 11);
    } else {
      p.stroke(outline);
      p.strokeWeight(2.2);
      p.fill('#fb7185');
      p.triangle(-15, -10, -21, -22, -6, -15);
      p.triangle(15, -10, 21, -22, 6, -15);
      p.rect(-21, -15, 42, 30, 14);

      p.fill('#ffffff');
      p.circle(-7, -3, 10);
      p.circle(7, -3, 10);
      p.noStroke();
      p.fill(outline);
      p.circle(-7, -3, 4.8);
      p.circle(7, -3, 4.8);

      p.stroke(outline);
      p.strokeWeight(2.2);
      p.line(-12, -10, -3, -7);
      p.line(12, -10, 3, -7);

      p.fill(outline);
      p.rect(-8, 5, 16, 6, 3);
      p.noStroke();
      p.fill('#ffffff');
      p.rect(-5, 5.5, 3, 2.5);
      p.rect(2, 5.5, 3, 2.5);
    }

    p.pop();
  }
}
