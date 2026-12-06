import type p5 from 'p5';

export const WORLD_WIDTH = 440;
export const WORLD_HEIGHT = 760;

export type PowerupType = 'none' | 'jetpack' | 'propeller';

export class Player {
  x: number;
  y: number;
  prevY: number;
  vx = 0;
  vy = 0;
  width = 36;
  height = 42;
  facing = 1;
  stretchX = 1;
  stretchY = 1;
  spin = 0;
  spinning = false;
  blinkCount = 140;
  blinking = false;
  powerup: PowerupType = 'none';
  powerupTimer = 0;
  shootPose = 0;
  knockedOut = false;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.prevY = y;
  }

  reset(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.prevY = y;
    this.vx = 0;
    this.vy = 2;
    this.facing = 1;
    this.stretchX = 1;
    this.stretchY = 1;
    this.spin = 0;
    this.spinning = false;
    this.powerup = 'none';
    this.powerupTimer = 0;
    this.shootPose = 0;
    this.knockedOut = false;
  }

  jump(isSpring = false) {
    if (isSpring) {
      this.vy = -20.5;
      this.stretchX = 0.75;
      this.stretchY = 1.3;
      this.spinning = true;
      this.spin = 0;
    } else {
      this.vy = -13;
      this.stretchX = 0.84;
      this.stretchY = 1.2;
    }
  }

  startPowerup(kind: 'jetpack' | 'propeller') {
    this.powerup = kind;
    this.powerupTimer = kind === 'jetpack' ? 95 : 85;
    this.vy = kind === 'jetpack' ? -17.5 : -12.5;
    this.spinning = false;
    this.spin = 0;
    this.stretchX = 0.85;
    this.stretchY = 1.18;
  }

  update(moveLeft: boolean, moveRight: boolean) {
    this.prevY = this.y;

    if (!this.knockedOut) {
      if (moveLeft && !moveRight) {
        this.vx -= 0.75;
        this.facing = -1;
      } else if (moveRight && !moveLeft) {
        this.vx += 0.75;
        this.facing = 1;
      } else {
        this.vx *= 0.84;
        if (Math.abs(this.vx) < 0.1) {
          this.vx = 0;
        }
      }
    } else {
      this.vx *= 0.96;
    }

    if (this.vx > 6.2) this.vx = 6.2;
    if (this.vx < -6.2) this.vx = -6.2;

    if (this.powerupTimer > 0 && !this.knockedOut) {
      this.powerupTimer -= 1;
      this.vy = this.powerup === 'jetpack' ? -17.5 : -12.5;
      if (this.powerupTimer <= 0) {
        this.powerup = 'none';
      }
    } else {
      this.vy += 0.48;
      if (this.vy > 15) this.vy = 15;
    }

    this.x += this.vx;
    this.y += this.vy;

    if (this.x < -14) {
      this.x = WORLD_WIDTH + 14;
    } else if (this.x > WORLD_WIDTH + 14) {
      this.x = -14;
    }

    this.stretchX += (1 - this.stretchX) * 0.2;
    this.stretchY += (1 - this.stretchY) * 0.2;

    if (this.shootPose > 0) {
      this.shootPose -= 1;
    }

    if (this.spinning) {
      this.spin += 0.24 * this.facing;
      if (Math.abs(this.spin) >= Math.PI * 2) {
        this.spin = 0;
        this.spinning = false;
      }
    }

    this.blinkCount -= 1;
    if (this.blinkCount <= 0) {
      this.blinking = !this.blinking;
      this.blinkCount = this.blinking ? 7 : 130 + Math.floor(Math.random() * 110);
    }
  }

  draw(p: p5) {
    p.push();
    p.translate(this.x, this.y);
    p.rotate(this.vx * 0.022 + this.spin);
    p.scale(this.stretchX * this.facing, this.stretchY);

    const outline = '#0f172a';
    const wave = Math.sin(p.frameCount * 0.18) * 4.5;
    const drag = Math.max(-7, Math.min(9, this.vy * 0.7));

    if (this.powerup === 'jetpack') {
      const flame = 12 + Math.sin(p.frameCount * 0.9) * 5;
      p.noStroke();
      p.fill('#f97316');
      p.triangle(-24, 14, -14, 14, -19, 16 + flame);
      p.fill('#fde047');
      p.triangle(-22, 14, -16, 14, -19, 14 + flame * 0.65);

      p.stroke(outline);
      p.strokeWeight(2);
      p.fill('#ef4444');
      p.rect(-26, -8, 12, 22, 5);
      p.fill('#cbd5e1');
      p.rect(-24, 11, 8, 5, 2);
    }

    p.stroke(outline);
    p.strokeWeight(2);
    p.fill('#fbbf24');
    p.beginShape();
    p.vertex(-9, 5);
    p.vertex(-20, 4 + wave * 0.5);
    p.vertex(-34, 5 + wave + drag);
    p.vertex(-30, 12 + wave + drag);
    p.vertex(-20, 13 + wave * 0.5 + drag * 0.5);
    p.vertex(-9, 11);
    p.endShape(p.CLOSE);

    const footY = this.vy > 0 ? 22 : 17;
    p.stroke(outline);
    p.strokeWeight(2);
    p.fill('#fb7185');
    p.ellipse(-9, footY, 13, 8.5);
    p.ellipse(9, footY, 13, 8.5);
    p.noStroke();
    p.fill('#fff1f2');
    p.rect(-13, footY + 1.5, 8.5, 2.2, 1.5);
    p.rect(5, footY + 1.5, 8.5, 2.2, 1.5);

    const wingAngle = this.vy < 0 ? -0.4 : 0.35;
    p.stroke(outline);
    p.strokeWeight(2);
    p.fill('#a78bfa');

    p.push();
    p.translate(-17, 3);
    p.rotate(wingAngle);
    p.ellipse(0, 0, 9.5, 14);
    p.pop();

    p.push();
    p.translate(17, 3);
    p.rotate(-wingAngle);
    p.ellipse(0, 0, 9.5, 14);
    p.pop();

    const earDrop = Math.max(-2, Math.min(2.5, this.vy * 0.18));
    p.stroke(outline);
    p.strokeWeight(2.2);
    p.strokeJoin(p.ROUND);
    p.fill('#8b5cf6');
    p.triangle(-15, -13, -17, -28 + earDrop, -4, -18);
    p.triangle(5, -18, 16, -28 + earDrop, 15, -13);

    p.noStroke();
    p.fill('#f9a8d4');
    p.triangle(-13, -15, -14.5, -24 + earDrop, -7, -18);
    p.triangle(7.5, -18, 13.8, -24 + earDrop, 13, -15);

    p.stroke(outline);
    p.strokeWeight(2.4);
    p.fill('#8b5cf6');
    p.rect(-18, -19, 36, 38, 17);

    p.noStroke();
    p.fill('#a78bfa');
    p.ellipse(0, -12, 26, 10);
    p.fill('#f8fafc');
    p.ellipse(2, 7, 23, 20);

    p.stroke(outline);
    p.strokeWeight(2);
    p.line(-17, -13, 17, -13);
    p.fill('#fbbf24');
    p.rect(-13, -19, 28, 10.5, 5.5);
    p.fill('#38bdf8');
    p.rect(-10.5, -17, 23, 6.5, 3.5);
    p.noStroke();
    p.fill(255, 255, 255, 210);
    p.rect(-7, -16, 7, 2.2, 1.5);
    p.circle(4, -14.8, 2.2);

    const lookY = this.shootPose > 0 ? -2.4 : Math.max(-2, Math.min(2.5, this.vy * 0.18));
    if (this.knockedOut) {
      p.stroke(outline);
      p.strokeWeight(2.2);
      p.line(-5, -6, 1, -1);
      p.line(1, -6, -5, -1);
      p.line(6, -6, 12, -1);
      p.line(12, -6, 6, -1);
    } else if (this.blinking) {
      p.stroke(outline);
      p.strokeWeight(2.2);
      p.line(-5, -3.5, 0.5, -3.5);
      p.line(6.5, -3.5, 12, -3.5);
    } else {
      p.fill('#ffffff');
      p.stroke(outline);
      p.strokeWeight(1.8);
      p.circle(-2, -3.5, 9.2);
      p.circle(9, -3.5, 9.2);

      p.noStroke();
      p.fill(outline);
      p.circle(-0.5, -3.5 + lookY, 4.6);
      p.circle(10.5, -3.5 + lookY, 4.6);

      p.fill('#ffffff');
      p.circle(-1.8, -5 + lookY, 1.8);
      p.circle(9.2, -5 + lookY, 1.8);
    }

    p.noStroke();
    p.fill(244, 114, 182, 150);
    p.ellipse(-9, 1.5, 5.5, 3.5);
    p.ellipse(14, 1.5, 5.5, 3.5);

    p.fill('#f472b6');
    p.triangle(2.5, 0, 5.5, 0, 4, 2);

    p.stroke(outline);
    p.strokeWeight(1.7);
    p.noFill();
    if (this.shootPose > 0 || this.vy < -14) {
      p.fill(outline);
      p.circle(4, 4, 4.5);
    } else {
      p.arc(2, 2.6, 4.5, 3.6, 0.1, Math.PI - 0.1);
      p.arc(6, 2.6, 4.5, 3.6, 0.1, Math.PI - 0.1);
    }

    p.stroke(outline);
    p.strokeWeight(1.8);
    p.fill('#fbbf24');
    p.rect(-15, 7.5, 30, 5.5, 3);
    p.noStroke();
    p.fill('#f59e0b');
    p.rect(-13, 10.2, 26, 1.8, 1);

    if (this.powerup === 'propeller') {
      const bladeW = 14 + Math.abs(Math.sin(p.frameCount * 0.9)) * 20;
      p.stroke(outline);
      p.strokeWeight(2);
      p.fill('#38bdf8');
      p.arc(0, -18, 22, 14, Math.PI, 0);
      p.fill('#fbbf24');
      p.rect(-2, -29, 4, 5);
      p.fill('#ef4444');
      p.ellipse(0, -29, bladeW, 5);
    }

    if (this.knockedOut) {
      for (let i = 0; i < 3; i++) {
        const a = p.frameCount * 0.16 + i * 2.1;
        const sx = Math.cos(a) * 18;
        const sy = -28 + Math.sin(a) * 5;
        p.stroke(outline);
        p.strokeWeight(1.5);
        p.fill('#fde047');
        p.circle(sx, sy, 6.5);
      }
    }

    p.pop();
  }
}
