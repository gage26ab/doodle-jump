import { useEffect, useRef, useState } from 'react';
import { GameSnapshot } from './Game';
import { GameController, mountP5Game } from './sketch';

const BEST_KEY = 'skybound_best_score_v1';

function getSavedBest(): number {
  const saved = window.localStorage.getItem(BEST_KEY);
  const num = saved ? parseInt(saved, 10) : 0;
  return num > 0 ? num : 0;
}

export default function App() {
  const canvasBox = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<GameController | null>(null);

  const [info, setInfo] = useState<GameSnapshot>({
    state: 'menu',
    score: 0,
    bestScore: getSavedBest(),
    altitude: 0,
    platformsLanded: 0,
    isNewBest: false,
  });
  const [hidingMenu, setHidingMenu] = useState(false);

  useEffect(() => {
    const box = canvasBox.current;
    if (!box) return;

    const controller = mountP5Game(box, getSavedBest(), (next) => {
      if (next.bestScore > 0) {
        window.localStorage.setItem(BEST_KEY, String(next.bestScore));
      }
      setInfo((prev) => {
        if (prev.state === 'menu' && next.state === 'playing') {
          setHidingMenu(true);
          window.setTimeout(() => setHidingMenu(false), 320);
        }
        return next;
      });
    });

    gameRef.current = controller;
    return () => {
      controller.cleanup();
      gameRef.current = null;
    };
  }, []);

  const showBest = Math.max(info.bestScore, info.score);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={canvasBox} className="fixed inset-0 h-full w-full overflow-hidden" />

      {(info.state === 'menu' || hidingMenu) && (
        <main
          className={`pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-start px-3 pt-4 transition-[opacity,transform] duration-300 ease-out sm:pt-6 ${
            hidingMenu && info.state !== 'menu'
              ? '-translate-y-10 -rotate-2 scale-[0.95] opacity-0'
              : 'translate-y-0 rotate-0 scale-100 opacity-100'
          }`}
        >
          <div
            className={`relative w-full max-w-[430px] ${
              hidingMenu && info.state !== 'menu' ? 'pointer-events-none' : 'pointer-events-auto'
            }`}
          >
            <div className="flex justify-center">
              <div className="relative -rotate-3 pt-1">
                <svg
                  viewBox="0 0 285 96"
                  className="h-auto w-[285px] drop-shadow-[4px_6px_0_#050914] sm:w-[310px]"
                  aria-label="Skybound"
                >
                  <g stroke="#070c18" strokeWidth="3" strokeLinejoin="round">
                    <path
                      d="M42 42 C24 38, 10 42, 4 50 C17 52, 26 54, 35 54 C22 57, 13 61, 8 67 C21 67, 33 65, 43 61 Z"
                      fill="#60a5fa"
                    />
                    <path
                      d="M244 37 C262 33, 276 37, 282 45 C269 47, 260 49, 251 49 C264 52, 273 56, 278 62 C265 62, 253 60, 243 56 Z"
                      fill="#60a5fa"
                    />
                    <path
                      d="M36 22 C82 14, 198 11, 248 20 C256 36, 255 62, 246 77 C185 84, 88 85, 36 77 C28 60, 30 37, 36 22 Z"
                      fill="#162340"
                    />
                  </g>
                  <path
                    d="M44 27 C90 21, 194 18, 240 25"
                    fill="none"
                    stroke="#fde68a"
                    strokeWidth="2"
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                    opacity="0.7"
                  />
                  <text
                    x="143"
                    y="62"
                    textAnchor="middle"
                    fill="#ff5c5c"
                    stroke="#070c18"
                    strokeWidth="6"
                    paintOrder="stroke fill"
                    fontFamily="Fredoka, system-ui, sans-serif"
                    fontWeight="700"
                    fontSize="38"
                    letterSpacing="0.02em"
                  >
                    skybound!
                  </text>
                  <circle cx="52" cy="18" r="4.5" fill="#fbbf24" stroke="#070c18" strokeWidth="2" />
                  <path
                    d="M234 9 L236.5 14.5 L242 16 L236.5 18 L234 23.5 L231.5 18 L226 16 L231.5 14.5 Z"
                    fill="#fbbf24"
                    stroke="#070c18"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            <div className="mt-2 flex items-start justify-between gap-3 px-1">
              <div className="flex flex-col items-start pt-2">
                <button
                  type="button"
                  onClick={() => gameRef.current?.startGame()}
                  className="group relative -rotate-3 cursor-pointer transition-transform duration-150 hover:rotate-1 hover:scale-105 active:translate-y-1 active:scale-95"
                >
                  <svg
                    viewBox="0 0 184 78"
                    className="h-auto w-[166px] drop-shadow-[5px_6px_0_#050914] sm:w-[178px]"
                  >
                    <path
                      d="M24 14 C64 4, 130 5, 162 17 C180 25, 180 54, 160 63 C122 75, 58 74, 22 62 C4 54, 5 24, 24 14 Z"
                      fill="#fef3c7"
                      stroke="#070c18"
                      strokeWidth="4"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M26 57 C62 67, 122 68, 156 57"
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="5"
                      strokeLinecap="round"
                      opacity="0.7"
                    />
                    <text
                      x="92"
                      y="49"
                      textAnchor="middle"
                      fill="#0f172a"
                      fontFamily="Fredoka, system-ui, sans-serif"
                      fontWeight="700"
                      fontSize="31"
                    >
                      play!
                    </text>
                  </svg>
                </button>

                <div className="mt-1.5 flex items-center gap-1.5 pl-3 text-[#fde68a]">
                  <svg viewBox="0 0 38 24" className="h-5 w-8 shrink-0">
                    <path
                      d="M4 20 C12 20, 22 15, 25 4 M20 8 L25 3 L30 9"
                      fill="none"
                      stroke="#fde68a"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="ink-outline-sm text-lg tracking-wide">or press space</span>
                </div>

                {info.bestScore > 0 && (
                  <div className="mt-2 ml-2 inline-flex rotate-2 items-center gap-2 rounded-xl border-2 border-[#070c18] bg-[#fbbf24] px-3 py-1 text-base font-bold text-[#0f172a] shadow-[3px_4px_0_#050914]">
                    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0">
                      <path
                        d="M7 4h10v5a5 5 0 0 1-10 0V4zm-3 2h3v3H5a1 1 0 0 1-1-1V6zm16 0h-3v3h2a1 1 0 0 0 1-1V6zM10 14h4v3h3v3H7v-3h3v-3z"
                        fill="#0f172a"
                      />
                    </svg>
                    <span className="font-mono-tabular text-sm">
                      best {info.bestScore.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              <div className="relative mt-2 w-[212px] rotate-2 rounded-2xl border-[3px] border-[#070c18] bg-[#162442] px-3.5 pt-4 pb-3 text-left shadow-[6px_7px_0_#050914] sm:w-[228px]">
                <div className="pointer-events-none absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-3 border-2 border-[#070c18] bg-[#fde68a]/90" />

                <div className="mb-2 text-center text-base font-bold tracking-wide text-[#fde68a] uppercase">
                  how to climb
                </div>

                <div className="space-y-1.5 text-[15px] leading-tight text-[#f1f5f9]">
                  <div className="flex items-center gap-2.5">
                    <svg viewBox="0 0 56 16" className="h-4 w-11 shrink-0">
                      <rect x="1.5" y="1.5" width="53" height="13" rx="6" fill="#168a62" stroke="#070c18" strokeWidth="2" />
                      <rect x="3" y="3" width="50" height="5.5" rx="3.5" fill="#34d399" />
                    </svg>
                    <span>safe bounce</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <svg viewBox="0 0 56 16" className="h-4 w-11 shrink-0">
                      <rect x="1.5" y="1.5" width="53" height="13" rx="6" fill="#2563eb" stroke="#070c18" strokeWidth="2" />
                      <rect x="3" y="3" width="50" height="5" rx="3" fill="#60a5fa" />
                      <circle cx="9" cy="8" r="2.2" fill="#fbbf24" stroke="#070c18" strokeWidth="1" />
                      <circle cx="47" cy="8" r="2.2" fill="#fbbf24" stroke="#070c18" strokeWidth="1" />
                    </svg>
                    <span>glides around</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <svg viewBox="0 0 56 16" className="h-4 w-11 shrink-0">
                      <path d="M5 1.5 H24.5 L27.5 5 L23.5 9 L27 14.5 H5 A3.5 3.5 0 0 1 1.5 11 V5 A3.5 3.5 0 0 1 5 1.5 Z" fill="#b45309" stroke="#070c18" strokeWidth="1.9" />
                      <path d="M5 3 H23.5 L25.6 5.4 L23 7.8 H3.2 V4.8 A1.8 1.8 0 0 1 5 3 Z" fill="#f59e0b" />
                      <path d="M28.5 1.5 H51 A3.5 3.5 0 0 1 54.5 5 V11 A3.5 3.5 0 0 1 51 14.5 H31 L27.8 9 L31.5 5.2 L28.5 1.5 Z" fill="#b45309" stroke="#070c18" strokeWidth="1.9" />
                      <path d="M30 3 H51 A1.8 1.8 0 0 1 52.8 4.8 V7.8 H29.5 L32.2 5.2 L30 3 Z" fill="#f59e0b" />
                    </svg>
                    <span>snaps in two!</span>
                  </div>
                </div>

                <div className="mt-2 space-y-1.5 border-t-2 border-dashed border-[#334c7d] pt-2 text-[15px] leading-tight text-[#f1f5f9]">
                  <div className="flex items-center gap-2.5">
                    <svg viewBox="0 0 48 24" className="h-5 w-11 shrink-0">
                      <rect x="4" y="4" width="8" height="15" rx="3" fill="#ef4444" stroke="#070c18" strokeWidth="1.8" />
                      <rect x="12" y="4" width="8" height="15" rx="3" fill="#ef4444" stroke="#070c18" strokeWidth="1.8" />
                      <rect x="5" y="9" width="14" height="3.2" rx="1.5" fill="#fbbf24" stroke="#070c18" strokeWidth="1.2" />
                      <path d="M27 19 A9 9 0 0 1 45 19 Z" fill="#38bdf8" stroke="#070c18" strokeWidth="1.8" />
                      <rect x="34.5" y="7" width="3" height="4" fill="#fbbf24" stroke="#070c18" strokeWidth="1.4" />
                      <ellipse cx="36" cy="7" rx="8" ry="2.2" fill="#ef4444" stroke="#070c18" strokeWidth="1.4" />
                    </svg>
                    <span>jetpack &amp; prop boost</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <svg viewBox="0 0 48 24" className="h-5 w-11 shrink-0">
                      <ellipse cx="9" cy="11" rx="5.5" ry="3.2" fill="#bef264" stroke="#070c18" strokeWidth="1.6" />
                      <ellipse cx="39" cy="11" rx="5.5" ry="3.2" fill="#bef264" stroke="#070c18" strokeWidth="1.6" />
                      <ellipse cx="24" cy="12" rx="13" ry="9.5" fill="#84cc16" stroke="#070c18" strokeWidth="1.8" />
                      <circle cx="24" cy="10" r="4.8" fill="#ffffff" stroke="#070c18" strokeWidth="1.5" />
                      <circle cx="24.5" cy="10" r="2.2" fill="#070c18" />
                      <path d="M19 16.5 Q24 19 29 16.5" fill="none" stroke="#070c18" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                    <span>stomp or shoot (+100)</span>
                  </div>
                </div>

                <div className="mt-2 space-y-0.5 border-t-2 border-dashed border-[#334c7d] pt-2 text-center text-sm text-[#93c5fd]">
                  <div>← → or A / D to steer</div>
                  <div className="text-[#fde68a]">↑ / W / Space / Click to shoot</div>
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {info.state === 'playing' && (
        <div className="animate-hud-enter pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-5">
          <div className="flex items-start justify-between">
            <div className="flex -rotate-1 flex-col">
              <span className="font-display ink-outline text-4xl leading-none font-bold text-[#fef3c7] sm:text-5xl">
                {info.score.toLocaleString()}
              </span>
              <div className="ink-outline-sm mt-1 flex items-center gap-2 text-base font-bold text-[#bae6fd]">
                <span>{info.altitude}m</span>
                <span>·</span>
                <span className="text-[#fde68a]">best {showBest.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Restart"
                onClick={() => gameRef.current?.startGame()}
                className="pointer-events-auto flex h-11 w-11 -rotate-2 cursor-pointer items-center justify-center rounded-xl border-[2.5px] border-[#070c18] bg-[#fef3c7] text-[#0f172a] shadow-[3px_4px_0_#050914] transition-transform hover:rotate-2 hover:scale-105 active:translate-y-0.5 active:shadow-none"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5">
                  <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                  <path d="M19.5 4.5v4.8h-4.8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <button
                type="button"
                aria-label="Pause"
                onClick={() => gameRef.current?.pauseGame()}
                className="pointer-events-auto flex h-11 w-11 rotate-2 cursor-pointer items-center justify-center rounded-xl border-[2.5px] border-[#070c18] bg-[#fef3c7] text-[#0f172a] shadow-[3px_4px_0_#050914] transition-transform hover:-rotate-2 hover:scale-105 active:translate-y-0.5 active:shadow-none"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5">
                  <rect x="5.5" y="4.5" width="4.5" height="15" rx="1.5" fill="currentColor" />
                  <rect x="14" y="4.5" width="4.5" height="15" rx="1.5" fill="currentColor" />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex items-end justify-between pb-1 md:hidden">
            <button
              type="button"
              aria-label="Move left"
              onPointerDown={() => gameRef.current?.setTouch('left', true)}
              onPointerUp={() => gameRef.current?.setTouch('left', false)}
              onPointerLeave={() => gameRef.current?.setTouch('left', false)}
              className="pointer-events-auto flex h-14 w-16 -rotate-2 items-center justify-center rounded-2xl border-[2.5px] border-[#070c18] bg-[#fef3c7] text-2xl font-bold text-[#0f172a] shadow-[3px_4px_0_#050914]"
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Move right"
              onPointerDown={() => gameRef.current?.setTouch('right', true)}
              onPointerUp={() => gameRef.current?.setTouch('right', false)}
              onPointerLeave={() => gameRef.current?.setTouch('right', false)}
              className="pointer-events-auto flex h-14 w-16 rotate-2 items-center justify-center rounded-2xl border-[2.5px] border-[#070c18] bg-[#fef3c7] text-2xl font-bold text-[#0f172a] shadow-[3px_4px_0_#050914]"
            >
              →
            </button>
          </div>
        </div>
      )}

      {info.state === 'paused' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#050914]/70 p-4">
          <div className="relative w-full max-w-[350px] -rotate-1 rounded-2xl border-[3px] border-[#070c18] bg-[#162442] px-6 pt-7 pb-6 text-center shadow-[8px_9px_0_#050914]">
            <div className="pointer-events-none absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-2 border-2 border-[#070c18] bg-[#fde68a]/90" />

            <h2 className="font-display ink-outline text-4xl font-bold text-[#fbbf24]">
              paused!
            </h2>

            <div className="mt-4 grid grid-cols-2 gap-3 border-y-2 border-dashed border-[#334c7d] py-3">
              <div>
                <div className="text-sm text-[#93c5fd]">score</div>
                <div className="font-display text-2xl font-bold text-[#fef3c7]">
                  {info.score.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-sm text-[#93c5fd]">height</div>
                <div className="font-display text-2xl font-bold text-[#fef3c7]">
                  {info.altitude}m
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={() => gameRef.current?.resumeGame()}
                className="font-display min-h-[50px] w-full -rotate-1 cursor-pointer rounded-full border-[3px] border-[#070c18] bg-[#fef3c7] px-6 py-2.5 text-xl font-bold text-[#0f172a] shadow-[4px_5px_0_#050914] transition-transform hover:rotate-1 hover:scale-[1.02] active:translate-y-0.5 active:shadow-none"
              >
                resume!
              </button>
              <button
                type="button"
                onClick={() => gameRef.current?.startGame()}
                className="min-h-[42px] w-full cursor-pointer rounded-xl border-2 border-[#070c18] bg-[#253b66] px-5 py-1.5 text-lg font-bold text-[#f1f5f9] shadow-[3px_3px_0_#050914] hover:bg-[#2f497d]"
              >
                restart run
              </button>
              <button
                type="button"
                onClick={() => gameRef.current?.goToMenu()}
                className="mt-1 cursor-pointer text-base text-[#93c5fd] underline decoration-dashed underline-offset-4 hover:text-[#fde68a]"
              >
                back to menu
              </button>
            </div>
          </div>
        </div>
      )}

      {info.state === 'gameover' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#050914]/75 p-4">
          <div className="relative w-full max-w-[368px] -rotate-1 rounded-2xl border-[3px] border-[#070c18] bg-[#162442] px-6 pt-7 pb-6 text-center shadow-[8px_9px_0_#050914]">
            <div className="pointer-events-none absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 border-2 border-[#070c18] bg-[#fde68a]/90" />

            <h2 className="font-display ink-outline -rotate-2 text-4xl font-bold text-[#ff5c5c]">
              game over!
            </h2>

            {info.isNewBest ? (
              <p className="mt-1 text-lg font-bold text-[#a3e635]">new high score!!</p>
            ) : (
              <p className="mt-1 text-lg text-[#cbd5e1]">oops... fell out of the sky!</p>
            )}

            <div className="mt-3 py-1">
              <div className="text-sm tracking-wide text-[#93c5fd] uppercase">final score</div>
              <div className="font-display ink-outline mt-0.5 text-6xl leading-none font-bold text-[#fef3c7]">
                {info.score.toLocaleString()}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 border-y-2 border-dashed border-[#334c7d] py-3 text-center">
              <div>
                <div className="text-sm text-[#93c5fd]">best</div>
                <div className="font-display text-xl font-bold text-[#fde68a]">
                  {info.bestScore.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-sm text-[#93c5fd]">height</div>
                <div className="font-display text-xl font-bold text-[#f8fafc]">
                  {info.altitude}m
                </div>
              </div>
              <div>
                <div className="text-sm text-[#93c5fd]">jumps</div>
                <div className="font-display text-xl font-bold text-[#f8fafc]">
                  {info.platformsLanded}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={() => gameRef.current?.startGame()}
                className="font-display min-h-[52px] w-full -rotate-1 cursor-pointer rounded-full border-[3px] border-[#070c18] bg-[#fef3c7] px-6 py-2.5 text-2xl font-bold text-[#0f172a] shadow-[5px_5px_0_#050914] transition-transform hover:rotate-1 hover:scale-[1.03] active:translate-y-0.5 active:shadow-none"
              >
                play again!
              </button>
              <button
                type="button"
                onClick={() => gameRef.current?.goToMenu()}
                className="mt-1 cursor-pointer text-base text-[#93c5fd] underline decoration-dashed underline-offset-4 hover:text-[#fde68a]"
              >
                back to menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
