import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from './Game';
import { Monster } from './Monster';
import { Platform } from './Platform';
import { Player, WORLD_HEIGHT, WORLD_WIDTH } from './Player';

test('Player moves left and wraps around screen', () => {
  const player = new Player(10, 300);
  for (let i = 0; i < 15; i++) {
    player.update(true, false);
  }
  assert.equal(player.facing, -1);
  assert.ok(player.x > WORLD_WIDTH / 2);
});

test('Moving platforms move sideways and vertically', () => {
  const horiz = new Platform(1, 180, 400, 'moving-h', 78, 0.05, 50, 0);
  const vert = new Platform(2, 180, 400, 'moving-v', 78, 0.05, 20, 0);

  for (let i = 0; i < 10; i++) {
    horiz.update();
    vert.update();
  }

  assert.notEqual(horiz.x, 180);
  assert.equal(horiz.y, 400);
  assert.equal(vert.x, 180);
  assert.notEqual(vert.y, 400);
});

test('Breaking platform breaks when landed on', () => {
  const game = new Game(0);
  game.startGame();

  const plat = new Platform(99, 180, 420, 'breaking');
  game.platforms = [plat];
  game.player.x = 219;
  game.player.y = 420 - game.player.height / 2 - 4;
  game.player.prevY = game.player.y;
  game.player.vy = 6;

  game.update(false, false);

  assert.equal(game.platforms.length, 0);
  assert.equal(game.brokenPieces.length, 2);
  assert.ok(game.player.vy < 0);
});

test('Jetpack and propeller pickups boost the player upward', () => {
  const game = new Game(0);
  game.startGame();

  const jetPlat = new Platform(50, 180, 420, 'normal', 78, 0, 0, 0, 'jetpack');
  game.platforms = [jetPlat];
  game.player.x = 219;
  game.player.y = 404;
  game.player.vy = 1;

  game.update(false, false);
  assert.equal(game.player.powerup, 'jetpack');
  assert.ok(game.player.vy < -15);
  assert.equal(jetPlat.item, 'none');
});

test('Shooting and stomping monsters awards points and hitting below knocks player out', () => {
  const game = new Game(0);
  game.startGame();

  const target = new Monster(220, 300, 'jumper');
  target.speed = 0;
  game.monsters = [target];
  game.player.x = 220;
  game.player.y = 420;
  game.shoot();

  for (let i = 0; i < 12; i++) {
    game.update(false, false);
  }

  assert.equal(target.alive, false);
  assert.ok(game.bonusScore >= 100);

  const stompMonster = new Monster(220, 460, 'jumper');
  stompMonster.speed = 0;
  game.monsters = [stompMonster];
  game.player.x = 220;
  game.player.y = 442;
  game.player.prevY = 434;
  game.player.vy = 6;
  game.update(false, false);

  assert.equal(stompMonster.alive, false);
  assert.ok(game.player.vy < 0);

  const hazard = new Monster(220, 400, 'jumper');
  hazard.speed = 0;
  game.monsters = [hazard];
  game.player.x = 220;
  game.player.y = 415;
  game.player.prevY = 425;
  game.player.vy = -5;
  game.update(false, false);

  assert.equal(game.player.knockedOut, true);
});

test('Menu randomizes platforms and transitions smoothly into gameplay', () => {
  const first = new Game(0);
  const second = new Game(0);

  assert.ok(first.platforms.length >= 6);
  const a = first.platforms.slice(1).map((p) => `${Math.round(p.x)},${Math.round(p.y)}`).join('|');
  const b = second.platforms.slice(1).map((p) => `${Math.round(p.x)},${Math.round(p.y)}`).join('|');
  assert.notEqual(a, b);

  for (let i = 0; i < 20; i++) {
    first.update(false, false);
  }

  const savedY = first.player.y;
  const savedVy = first.player.vy;
  const savedIds = first.platforms.map((p) => p.id);

  first.startGame();

  assert.equal(first.state, 'playing');
  assert.equal(first.player.y, savedY);
  assert.equal(first.player.vy, savedVy);
  assert.deepEqual(
    first.platforms.slice(0, savedIds.length).map((p) => p.id),
    savedIds,
  );
});

test('Permanent platforms always stay reachable even if breaking ones disappear', () => {
  const game = new Game(0);
  game.startGame();
  let sawBreaking = false;

  for (let step = 0; step < 80; step++) {
    game.player.y = 260;
    game.player.vy = -8;
    game.update(false, false);

    if (game.platforms.some((p) => p.type === 'breaking')) {
      sawBreaking = true;
    }

    const solid = game.platforms
      .filter((p) => p.type !== 'breaking')
      .sort((a, b) => a.startY - b.startY);

    for (let i = 1; i < solid.length; i++) {
      const upper = solid[i - 1];
      const lower = solid[i];
      const uRange = upper.type === 'moving-v' ? upper.range : 0;
      const lRange = lower.type === 'moving-v' ? lower.range : 0;
      const worstGap = lower.startY + lRange - (upper.startY - uRange);
      assert.ok(worstGap < 150, `Gap ${worstGap} is too big`);
    }
  }

  assert.equal(sawBreaking, true);
});

test('Falling off bottom ends game and replay resets', () => {
  const game = new Game(0);
  game.startGame();

  game.player.y = 220;
  game.update(false, false);
  assert.ok(game.score > 0);

  game.platforms = [];
  game.player.y = WORLD_HEIGHT + 60;
  game.player.vy = 10;
  game.update(false, false);

  assert.equal(game.state, 'gameover');
  assert.ok(game.bestScore > 0);

  game.startGame();
  assert.equal(game.state, 'playing');
  assert.equal(game.score, 0);
});
