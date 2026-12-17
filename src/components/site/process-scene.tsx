import type { CSSProperties, ReactNode } from "react";
import { cn } from "cn";
import { MilestoneIcon } from "@/components/portal/milestone-icon";
import type { PROCESS } from "@/text/home";

export type SceneText = (typeof PROCESS)["en"]["scene"];

const POPPY = "#e8391d";
const WINE = "#a81c16";
const PINK = "#f8c4d2";
const BUTTER = "#f7d766";
const PINE = "#17392c";
const SKY = "#cfdcf8";
const COBALT = "#2a48cf";
const NIGHT = "#15161a";
const WHITE = "#ffffff";
const GREEN = "#2b8a5c";
const INK = "var(--ink)";
const SOFT = "var(--soft)";
const HAIR = "var(--hair)";
const CARD = "var(--scene-card)";
const FIELD = "var(--scene-field)";
const PAGE = "var(--scene-page)";
const FLOAT = "var(--scene-float)";
const TEXT = "var(--scene-text)";
const MUTE = "var(--scene-mute)";
const LINE = "var(--scene-line)";
const CHIP = "var(--scene-chip)";
const DASH = "var(--scene-dash)";
const TRACK = "var(--scene-track)";

const STAGE = ["var(--scene-plain)", "var(--scene-plain)", "var(--scene-design)", "var(--scene-build)", "var(--scene-live)"];
const GLIDE = "cubic-bezier(0.6, 0, 0.1, 1)";

type Box = [x: number, y: number, width: number, height: number, radius: number];

const SHELL: Box[] = [
  [64, 70, 352, 260, 24],
  [72, 38, 336, 324, 24],
  [132, 34, 216, 464, 42],
  [24, 28, 432, 300, 14],
  [24, 28, 432, 440, 14],
];

const SCREEN: Box[] = [SHELL[0], SHELL[1], [138, 40, 204, 452, 36], SHELL[3], SHELL[4]];

const ART: Box[] = [
  [152, 244, 80, 0, 0],
  [112, 352, 80, 0, 0],
  [0, 0, 204, 452, 0],
  [12, 66, 408, 164, 12],
  [12, 66, 408, 164, 12],
];

const BLOOM = [
  { x: 40, y: 40, size: 60, turn: -60 },
  { x: 40, y: 40, size: 60, turn: -60 },
  { x: 102, y: 330, size: 236, turn: 0 },
  { x: 318, y: 86, size: 206, turn: 40 },
  { x: 318, y: 86, size: 206, turn: 85 },
];

const u = (value: number) => `calc(var(--u) * ${value})`;

function frame([x, y, width, height, radius]: Box): CSSProperties {
  return { left: u(x), top: u(y), width: u(width), height: u(height), borderRadius: u(radius) };
}

function glide(delay = 0, duration = 1000) {
  return ["left", "top", "width", "height", "border-radius"].map((name) => `${name} ${duration}ms ${GLIDE} ${delay}ms`).join(", ");
}

function Show({
  on,
  delay = 0,
  from = "translateY(6px)",
  className,
  style,
  children,
}: {
  on: boolean;
  delay?: number;
  from?: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn("absolute", className)}
      style={{
        ...style,
        opacity: on ? 1 : 0,
        transform: on ? "none" : from,
        transition: on ? `opacity 500ms ease ${delay}ms, transform 900ms var(--ease-glide) ${delay}ms` : "opacity 180ms ease, transform 0ms 200ms",
      }}
    >
      {children}
    </div>
  );
}

function type(size: number, color: string, leading = 1.2): CSSProperties {
  return { fontSize: u(size), lineHeight: leading, color };
}

const PETAL = "M0 -4C-15 -14 -25 -34 -19 -47C-15 -56 -5 -55 0 -50C5 -55 15 -56 19 -47C25 -34 15 -14 0 -4Z";
const SLIM = "M0 -6C-7 -20 -8 -44 0 -54C8 -44 7 -20 0 -6Z";

function turns(count: number, offset = 0) {
  return Array.from({ length: count }, (_, n) => offset + (n * 360) / count);
}

function Poppy({ lit, delay }: { lit: boolean; delay: number }) {
  const paint = { transition: `fill 1100ms ease ${delay}ms` };
  return (
    <svg viewBox="-60 -60 120 120" className="block size-full overflow-visible">
      <g style={{ ...paint, fill: lit ? POPPY : "#c3c6cc" }}>
        {turns(7).map((turn) => (
          <path key={turn} d={PETAL} transform={`rotate(${turn})`} />
        ))}
      </g>
      <g style={{ ...paint, fill: lit ? WINE : "#a9adb5" }}>
        {turns(7, 25.7).map((turn) => (
          <path key={turn} d={PETAL} transform={`rotate(${turn}) scale(0.52)`} />
        ))}
      </g>
      <circle r={9.5} style={{ ...paint, fill: lit ? BUTTER : "#eceef0" }} />
    </svg>
  );
}

const PRODUCTS = [
  {
    ground: PINE,
    flower: (
      <g fill={PINK}>
        {turns(12).map((turn) => (
          <path key={turn} d={SLIM} transform={`rotate(${turn})`} />
        ))}
        <circle r={10} fill={BUTTER} />
      </g>
    ),
  },
  {
    ground: BUTTER,
    flower: (
      <g>
        <path d="M-34 -30L-17 -14L0 -40L17 -14L34 -30V4A34 34 0 0 1 -34 4Z" fill={POPPY} />
        <path d="M0 38V70" stroke={PINE} strokeWidth={6} />
      </g>
    ),
  },
  {
    ground: SKY,
    flower: (
      <g fill={COBALT}>
        {turns(5).map((turn) => (
          <circle key={turn} cy={-25} r={21} transform={`rotate(${turn})`} />
        ))}
        <circle r={11} fill={WHITE} />
      </g>
    ),
  },
  {
    ground: PINK,
    flower: (
      <g fill={POPPY}>
        {turns(6).map((turn) => (
          <path key={turn} d={PETAL} transform={`rotate(${turn}) scale(0.9)`} />
        ))}
        <circle r={11} fill={NIGHT} />
      </g>
    ),
  },
];

const BAG = "M3.2 5.4H12.8L13.6 14H2.4ZM5.6 7V4.4A2.4 2.4 0 0 1 10.4 4.4V7";
const SEARCH = "M7 11.5A4.5 4.5 0 1 0 7 2.5A4.5 4.5 0 0 0 7 11.5M10.4 10.4L13.5 13.5";

function Glyph({ d, size, color, width = 1.6 }: { d: string; size: number; color: string; width?: number }) {
  return (
    <svg viewBox="0 0 16 16" className="block shrink-0" style={{ width: u(size), height: u(size) }}>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Brand({ name, size, color }: { name: string; size: number; color: string }) {
  return (
    <span className="flex items-center font-serif tracking-[-0.03em]" style={{ ...type(size, color, 1), gap: u(size * 0.3) }}>
      <svg viewBox="-50 -50 100 100" className="block" style={{ width: u(size * 0.85), height: u(size * 0.85) }} fill={POPPY}>
        {turns(5).map((turn) => (
          <circle key={turn} cy={-26} r={21} transform={`rotate(${turn})`} />
        ))}
        <circle r={10} fill={WHITE} />
      </svg>
      {name}
    </span>
  );
}

const TICK = "M3.5 8.5L6.5 11.5L12.5 5";

function Letters({ lines, on, delay, pace }: { lines: string[]; on: boolean; delay: number; pace: number }) {
  const starts = lines.map((_, n) => lines.slice(0, n).join("").length);
  return lines.map((line, n) => (
    <span key={line} className="block whitespace-pre">
      {[...line].map((letter, i) => (
        <span key={i} style={{ opacity: on ? 1 : 0, transition: on ? `opacity 60ms linear ${delay + (starts[n] + i) * pace}ms` : "none" }}>
          {letter}
        </span>
      ))}
    </span>
  ));
}

function Press({ on, at: delay, label, done, box, size = 11 }: { on: boolean; at: number; label: string; done: string; box: Box; size?: number }) {
  return (
    <div
      className="absolute overflow-hidden rounded-full bg-ink font-medium whitespace-nowrap"
      style={{ ...frame(box), ...type(size, "var(--ground)", 1) }}
    >
      <span
        className="absolute inset-0 grid place-items-center"
        style={{ opacity: on ? 0 : 1, transform: on ? "translateY(-60%)" : "none", transition: on ? `opacity 220ms ease ${delay}ms, transform 420ms ${GLIDE} ${delay}ms` : "none" }}
      >
        {label}
      </span>
      <span
        className="absolute inset-0"
        style={{ backgroundColor: GREEN, opacity: on ? 1 : 0, transition: on ? `opacity 350ms ease ${delay + 60}ms` : "none" }}
      />
      <span
        className="absolute inset-0 flex items-center justify-center"
        style={{
          gap: u(5),
          color: WHITE,
          opacity: on ? 1 : 0,
          transform: on ? "none" : "translateY(60%)",
          transition: on ? `opacity 300ms ease ${delay + 160}ms, transform 520ms var(--ease-glide) ${delay + 120}ms` : "none",
        }}
      >
        <Glyph d={TICK} size={size + 2} color={WHITE} width={2} />
        {done}
      </span>
    </div>
  );
}

function Tag({ label, tone, on, delay }: { label: string; tone: string; on: boolean; delay: number }) {
  return (
    <span
      className="absolute top-0 right-0 flex items-center rounded-full font-medium whitespace-nowrap"
      style={{
        ...type(10.5, INK, 1),
        height: u(22),
        gap: u(6),
        padding: `0 ${u(10)}`,
        backgroundColor: `color-mix(in oklab, ${tone} 16%, transparent)`,
        opacity: on ? 1 : 0,
        transform: on ? "none" : "scale(0.92)",
        transition: `opacity 300ms ease ${delay}ms, transform 500ms var(--ease-glide) ${delay}ms`,
      }}
    >
      <span className="rounded-full" style={{ width: u(6), height: u(6), backgroundColor: tone }} />
      {label}
    </span>
  );
}

const SWATCHES = ["#c3c6cc", COBALT, POPPY];

function Lines({ of }: { of: string[] }) {
  return of.map((line) => (
    <span key={line} className="block whitespace-nowrap">
      {line}
    </span>
  ));
}

export function ProcessScene({ step, text: t, className }: { step: number; text: SceneText; className?: string }) {
  const at = Math.max(step, 0);
  const is = (n: number) => step === n;
  const phone = at === 2;
  const site = at >= 3;
  const flood = phone ? 1900 : 0;

  return (
    <div
      data-scene
      aria-hidden
      className={cn(
        "scene @container relative isolate aspect-6/5 overflow-hidden rounded-[20px] font-sans select-none motion-reduce:transition-none! motion-reduce:[&_*]:transition-none!",
        className,
      )}
      style={{ backgroundColor: STAGE[at], transition: `background-color 1100ms ease ${flood}ms` }}
    >
      <div className="absolute inset-0" style={{ "--u": "calc(100cqw / 480)" } as CSSProperties}>
        {[
          [128.5, 112, 18],
          [128.5, 146, 32],
          [128.5, 186, 32],
          [348, 158, 50],
        ].map(([x, y, height]) => (
          <Show key={y} on={is(2)} delay={700} from="none" style={{ ...frame([x, y, 3.5, height, 1.5]), background: "linear-gradient(90deg, #55565c, #8e9097 50%, #4a4b51)" }} />
        ))}

        <div
          className="absolute"
          style={{
            ...frame(SHELL[at]),
            background: phone ? "linear-gradient(120deg, #a3a5ac, #55565c 22%, #7b7d84 50%, #45464b 78%, #94969d)" : "none",
            boxShadow: `0 0 0 1px ${at < 2 ? HAIR : "transparent"}, 0 ${u(1)} ${u(2)} rgb(11 16 32 / 0.06), 0 ${u(12)} ${u(32)} ${u(-8)} rgb(11 16 32 / ${site ? 0.24 : 0.16})`,
            transition: `${glide()}, box-shadow 700ms ease`,
          }}
        >
          <div
            className="absolute bg-[#08080a]"
            style={{ inset: u(1.75), borderRadius: u(40.25), opacity: phone ? 1 : 0, transition: `opacity 300ms ease ${phone ? 300 : 0}ms` }}
          />
        </div>

        <div
          className="absolute overflow-hidden"
          style={{ ...frame(SCREEN[at]), backgroundColor: at < 2 ? CARD : PAGE, transition: `${glide()}, background-color 600ms ease` }}
        >
          <div
            className="absolute overflow-hidden"
            style={{
              ...frame(ART[at]),
              backgroundColor: is(2) || site ? PINK : "#e3e5e8",
              opacity: at >= 2 ? 1 : 0,
              transition: `${glide()}, background-color 1100ms ease ${flood}ms, opacity 300ms ease ${phone ? 350 : 0}ms`,
            }}
          >
            <div
              className="absolute"
              style={{
                left: u(BLOOM[at].x - BLOOM[at].size / 2),
                top: u(BLOOM[at].y - BLOOM[at].size / 2),
                width: u(BLOOM[at].size),
                height: u(BLOOM[at].size),
                transform: `rotate(${BLOOM[at].turn}deg)`,
                transition: `${glide()}, transform 1500ms ${GLIDE}`,
              }}
            >
              <Poppy lit={at >= 2} delay={flood} />
            </div>
          </div>

          {PRODUCTS.map(({ ground, flower }, n) => {
            const ready = is(4) || (is(3) && n < 3);
            const wait = is(3) ? 900 + n * 420 : is(4) ? 300 : 0;
            return (
              <div
                key={ground}
                className="absolute overflow-hidden"
                style={{
                  ...frame([12 + n * 104, 262, 96, 76, 10]),
                  backgroundColor: ground,
                  opacity: ready ? 1 : 0,
                  transform: ready ? "none" : `translateY(${u(22)})`,
                  transition: ready ? `opacity 400ms ease ${wait}ms, transform 900ms var(--ease-glide) ${wait}ms` : "opacity 200ms ease, transform 0ms 200ms",
                }}
              >
                <svg viewBox="-60 -60 120 120" className="absolute top-[54%] left-1/2 h-[94%] w-auto -translate-x-1/2 -translate-y-1/2 overflow-visible">
                  {flower}
                </svg>
              </div>
            );
          })}
          <Show on={is(3)} delay={600} from="none" style={{ ...frame([324, 262, 96, 76, 10]), border: `1px dashed ${DASH}` }} />
        </div>

        <Show on={at === 0} from="none" className="tracking-[-0.02em]" style={{ ...type(25, INK, 1), left: u(92), top: u(99) }}>
          {t.about}
        </Show>
        <Show
          on={at === 0}
          from="none"
          style={{
            ...type(16, INK, 1.5),
            ...frame([92, 142, 296, 100, 14]),
            padding: `${u(14)} ${u(16)}`,
            backgroundColor: FIELD,
            boxShadow: `inset 0 0 0 1px ${HAIR}`,
          }}
        >
          <Letters lines={t.typed} on={step >= 0} delay={500} pace={36} />
        </Show>
        <Show on={is(0)} delay={3300} from="translateX(-8px)" className="flex items-center" style={{ ...type(12, INK, 1), left: u(96), top: u(262), height: u(40), gap: u(10) }}>
          <span className="rounded-full" style={{ width: u(6), height: u(6), backgroundColor: GREEN, boxShadow: `0 0 0 ${u(3.5)} color-mix(in srgb, ${GREEN} 18%, transparent)` }} />
          {t.opened}
        </Show>
        <Show on={at === 0} from="none" className="inset-0">
          <Press on={is(0)} at={2700} label={t.send} done={t.sent} box={[258, 262, 130, 40, 20]} size={12.5} />
        </Show>

        <Show on={is(1)} delay={250} className="tracking-[-0.02em] whitespace-nowrap" style={{ ...type(20, INK, 1), left: u(100), top: u(67) }}>
          {t.name}
        </Show>
        <Show on={is(1)} delay={400} from="none" style={{ left: u(100), top: u(66), width: u(280) }}>
          <Tag label={t.proposal} tone="#a56bd0" on={!is(1)} delay={is(1) ? 2600 : 0} />
          <Tag label={t.active} tone="#57a33d" on={is(1)} delay={is(1) ? 2750 : 0} />
        </Show>
        {t.milestones.map((name, n) => (
          <Show key={name} on={is(1)} delay={500 + n * 130} from="translateY(10px)" className="flex items-center" style={{ ...type(14.5, INK, 1), left: u(100), top: u(108 + n * 37), width: u(280), height: u(37), gap: u(12) }}>
            {n < 3 && <span className="absolute w-px" style={{ left: u(8.5), top: u(30), height: u(14), backgroundColor: HAIR }} />}
            <span className="grid shrink-0">
              <span className="col-start-1 row-start-1" style={{ opacity: n === 0 && is(1) ? 0 : 1, transition: is(1) && n === 0 ? "opacity 250ms ease 2850ms" : "none" }}>
                <MilestoneIcon status="UPCOMING" className="size-[calc(var(--u)*18)]" />
              </span>
              {n === 0 && (
                <span
                  className="col-start-1 row-start-1"
                  style={{ opacity: is(1) ? 1 : 0, transform: is(1) ? "none" : "rotate(-120deg)", transition: is(1) ? "opacity 300ms ease 2950ms, transform 900ms var(--ease-glide) 2950ms" : "none" }}
                >
                  <MilestoneIcon status="IN_PROGRESS" className="size-[calc(var(--u)*18)]" />
                </span>
              )}
            </span>
            {name}
            <span className="ml-auto tabular-nums" style={type(12, SOFT, 1)}>
              {t.weeks[n]}
            </span>
          </Show>
        ))}
        <Show on={is(1)} delay={1050} style={{ left: u(100), top: u(274), width: u(280), height: u(60), borderTop: `1px solid ${HAIR}` }}>
          <span className="absolute flex flex-col justify-between" style={{ left: 0, top: u(22), height: u(36) }}>
            <span style={type(11, SOFT, 1)}>{t.fixed}</span>
            <span className="font-medium tracking-[-0.015em] tabular-nums" style={type(19, INK, 1)}>
              {t.price}
            </span>
          </span>
          <Press on={is(1)} at={2300} label={t.approve} done={t.approved} box={[154, 20, 126, 40, 20]} size={12.5} />
        </Show>

        <Show on={is(2)} delay={600} from="none" className="flex items-center justify-between font-medium" style={{ ...type(10.5, NIGHT, 1), left: u(162), top: u(51), width: u(157), height: u(18) }}>
          <span className="tabular-nums">9:41</span>
          <svg viewBox="0 0 42 12" style={{ width: u(37), height: u(10.5) }} fill={NIGHT}>
            <rect y={7} width={2.6} height={4} rx={0.8} />
            <rect x={4} y={5} width={2.6} height={6} rx={0.8} />
            <rect x={8} y={3} width={2.6} height={8} rx={0.8} />
            <rect x={12} y={1} width={2.6} height={10} rx={0.8} />
            <rect x={19.5} y={1.5} width={18} height={9} rx={2.8} fill="none" stroke={NIGHT} strokeOpacity={0.4} />
            <rect x={21} y={3} width={13} height={6} rx={1.5} />
            <path d="M39 4.6V7.4C40.2 7 40.2 5 39 4.6Z" opacity={0.45} />
          </svg>
        </Show>
        <Show on={is(2)} delay={550} from="scale(0.5)" className="bg-[#08080a]" style={frame([210, 49, 60, 18, 9])}>
          <span className="absolute rounded-full" style={{ right: u(5), top: u(5), width: u(8), height: u(8), background: "radial-gradient(circle at 40% 35%, #2d3a5c, #11131b 60%)" }} />
        </Show>
        <Show on={is(2)} delay={700} className="flex items-center justify-between" style={{ left: u(156), top: u(82), width: u(168) }}>
          <Brand name={t.shop} size={17} color={NIGHT} />
          <Glyph d={BAG} size={15} color={NIGHT} width={1.3} />
        </Show>
        <Show on={is(2)} delay={800} className="text-center font-serif tracking-[-0.03em]" style={{ ...type(24, NIGHT, 1.06), left: u(138), top: u(122), width: u(204) }}>
          <Lines of={t.headline} />
        </Show>
        <Show on={is(2)} delay={900} className="text-center" style={{ ...type(10.5, NIGHT, 1.45), left: u(138), top: u(183), width: u(204) }}>
          <Lines of={t.intro} />
        </Show>
        <Show on={is(2)} delay={1000} className="grid place-items-center rounded-full font-medium" style={{ ...frame([185, 224, 110, 32, 16]), ...type(11.5, WHITE, 1), backgroundColor: NIGHT }}>
          {t.order}
        </Show>

        <Show
          on={is(2)}
          delay={1000}
          from="translateY(10px) scale(0.94)"
          className="origin-bottom-right font-medium"
          style={{
            ...type(13, TEXT, 1.3),
            left: u(26),
            top: u(272),
            padding: `${u(11)} ${u(15)}`,
            borderRadius: `${u(18)} ${u(18)} ${u(5)} ${u(18)}`,
            backgroundColor: FLOAT,
            boxShadow: `0 ${u(8)} ${u(24)} ${u(-6)} rgb(11 16 32 / 0.22)`,
          }}
        >
          {t.comment.map((line) => (
            <span key={line} className="block whitespace-nowrap">
              {line}
            </span>
          ))}
        </Show>
        <Show
          on={is(2)}
          delay={1150}
          from="translateY(10px) scale(0.94)"
          className="rounded-full"
          style={{ ...frame([376, 112, 40, 112, 20]), backgroundColor: FLOAT, boxShadow: `0 ${u(8)} ${u(24)} ${u(-6)} rgb(11 16 32 / 0.22)` }}
        >
          {SWATCHES.map((color, n) => (
            <span key={color} className="absolute rounded-full" style={{ ...frame([10, 12 + n * 34, 20, 20, 10]), backgroundColor: color }} />
          ))}
          <span
            className="absolute rounded-full"
            style={{
              ...frame([6, is(2) ? 76 : 8, 28, 28, 14]),
              border: `${u(1.75)} solid ${TEXT}`,
              transition: is(2) ? `top 700ms ${GLIDE} 1600ms` : "none",
            }}
          />
        </Show>

        <div
          className="absolute"
          style={{ ...frame([24, 28, 432, 32, 0]), opacity: site ? 1 : 0, transition: `opacity ${site ? "400ms ease 500ms" : "150ms ease"}` }}
        >
          <div className="absolute flex items-center" style={{ left: u(14), top: 0, height: u(32), gap: u(6) }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((color) => (
              <span key={color} className="rounded-full" style={{ width: u(8), height: u(8), backgroundColor: color }} />
            ))}
            <span style={{ marginLeft: u(8) }}>
              <Glyph d="M10 3.5L5.5 8L10 12.5" size={11} color={MUTE} />
            </span>
            <span className="opacity-40">
              <Glyph d="M6 3.5L10.5 8L6 12.5" size={11} color={MUTE} />
            </span>
          </div>
          <div className="absolute left-1/2 -translate-x-1/2 overflow-hidden" style={{ top: u(6.5), width: u(180), height: u(19), borderRadius: u(6.5), backgroundColor: CHIP }}>
            {[t.preview, t.address].map((address, n) => (
              <Show key={address} on={is(3 + n)} delay={n ? 500 : 0} from="translateY(60%)" className="inset-0 flex items-center justify-center whitespace-nowrap" style={{ ...type(10, TEXT, 1), gap: u(4) }}>
                <svg viewBox="0 0 8 10" style={{ width: u(6), height: u(7.5) }}>
                  <path d="M2 4.5V3A2 2 0 0 1 6 3V4.5" fill="none" stroke={n ? GREEN : MUTE} strokeWidth={1.2} />
                  <rect x={0.6} y={4.3} width={6.8} height={5.2} rx={1.3} fill={n ? GREEN : MUTE} />
                </svg>
                {address}
              </Show>
            ))}
          </div>
          <span className="absolute inset-x-0 bottom-0 h-px" style={{ backgroundColor: LINE }} />
        </div>

        <Show on={site} delay={600} className="flex items-center justify-between" style={{ left: u(44), top: u(60), width: u(392), height: u(34) }}>
          <Brand name={t.shop} size={16} color={TEXT} />
          <span className="absolute left-1/2 flex -translate-x-1/2" style={{ ...type(10, TEXT, 1), gap: u(18) }}>
            {t.links.map((link) => (
              <span key={link}>{link}</span>
            ))}
          </span>
          <span className="flex items-center" style={{ gap: u(12) }}>
            <Glyph d={SEARCH} size={13} color={TEXT} width={1.3} />
            <span className="relative">
              <Glyph d={BAG} size={14} color={TEXT} width={1.3} />
              <span
                className="absolute grid place-items-center rounded-full font-medium"
                style={{
                  ...type(6.5, WHITE, 1),
                  width: u(10),
                  height: u(10),
                  right: u(-5),
                  top: u(-3),
                  backgroundColor: POPPY,
                  transform: is(4) ? "none" : "scale(0)",
                  transition: is(4) ? "transform 500ms var(--ease-glide) 1300ms" : "none",
                }}
              >
                1
              </span>
            </span>
          </span>
        </Show>
        <Show on={site} delay={750} className="font-serif tracking-[-0.03em]" style={{ ...type(28, NIGHT, 1.04), left: u(56), top: u(111) }}>
          <Lines of={t.headline} />
        </Show>
        <Show on={site} delay={850} style={{ ...type(10.5, NIGHT, 1.45), left: u(56), top: u(177) }}>
          <Lines of={t.intro} />
        </Show>
        <Show on={site} delay={950} className="flex items-center font-medium" style={{ ...type(10, NIGHT, 1), left: u(56), top: u(217), height: u(25), gap: u(14) }}>
          <span className="flex h-full items-center rounded-full" style={{ padding: `0 ${u(14)}`, color: WHITE, backgroundColor: NIGHT }}>
            {t.order}
          </span>
          <span className="flex items-center" style={{ gap: u(4) }}>
            {t.browse}
            <Glyph d="M3 8H13M9 4L13 8L9 12" size={9} color={NIGHT} width={1.5} />
          </span>
        </Show>
        <Show on={site} delay={1000} className="font-medium" style={{ ...type(11, TEXT, 1), left: u(36), top: u(270) }}>
          {t.popular}
        </Show>
        <Show on={is(3)} delay={500} from="none" className="rounded-full" style={{ ...frame([24, 347, 432, 2, 1]), backgroundColor: `color-mix(in srgb, ${TRACK} 18%, transparent)` }}>
          <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: is(3) ? "84%" : "0%", backgroundColor: TRACK, transition: is(3) ? `width 2600ms ${GLIDE} 600ms` : "none" }} />
        </Show>
        <Show on={is(3)} delay={700} className="flex justify-between" style={{ ...type(12.5, TRACK, 1), left: u(24), top: u(360), width: u(432) }}>
          {t.milestones.map((name, n) => (
            <span key={name} className="flex items-center" style={{ gap: u(4) }}>
              {name}
              {n < 3 && (
                <span style={{ opacity: is(3) ? 1 : 0, transition: is(3) ? `opacity 300ms ease ${1100 + n * 550}ms` : "none" }}>
                  <Glyph d={TICK} size={12} color={TRACK} width={1.8} />
                </span>
              )}
            </span>
          ))}
        </Show>

        {t.products.map((name, n) => (
          <Show key={name} on={is(4)} delay={500 + n * 80} className="flex justify-between" style={{ ...type(10, TEXT, 1), left: u(36 + n * 104), top: u(375), width: u(96) }}>
            <span className="font-medium">{name}</span>
            <span className="tabular-nums" style={{ color: MUTE, opacity: n > 1 && is(4) ? 0 : 1, transition: n > 1 && is(4) ? "opacity 200ms ease 1500ms" : "none" }}>
              {t.prices[n]}
            </span>
          </Show>
        ))}

        <Show
          on={is(4)}
          delay={1500}
          from="translateY(20px) scale(0.97)"
          className="flex flex-col"
          style={{
            ...type(10.5, TEXT, 1),
            left: u(316),
            top: u(218),
            width: u(152),
            padding: u(14),
            borderRadius: u(16),
            backgroundColor: FLOAT,
            boxShadow: `0 0 0 1px ${LINE}, 0 ${u(18)} ${u(44)} ${u(-10)} rgb(40 6 14 / 0.5)`,
          }}
        >
          <span className="flex items-center justify-between font-medium" style={type(12, TEXT, 1)}>
            {t.cart}
            <Glyph d="M4 4L12 12M12 4L4 12" size={10} color={MUTE} width={1.5} />
          </span>
          <span className="flex items-center" style={{ marginTop: u(13), gap: u(10) }}>
            <span className="relative block overflow-hidden" style={{ width: u(36), height: u(36), borderRadius: u(8), backgroundColor: BUTTER }}>
              <svg viewBox="-60 -60 120 120" className="absolute inset-[4%] overflow-visible">
                {PRODUCTS[1].flower}
              </svg>
            </span>
            <span className="flex flex-col" style={{ gap: u(6) }}>
              <span className="font-medium">{t.products[1]}</span>
              <span style={{ color: MUTE }}>1 ×</span>
            </span>
            <span className="ml-auto self-start tabular-nums" style={{ marginTop: u(5) }}>
              {t.prices[1]}
            </span>
          </span>
          <span className="flex justify-between font-medium" style={{ marginTop: u(13), paddingTop: u(12), borderTop: `1px solid ${LINE}` }}>
            {t.total}
            <span className="tabular-nums">{t.prices[1]}</span>
          </span>
          <span className="relative block" style={{ marginTop: u(13), height: u(30) }}>
            <Press on={is(4)} at={3000} label={t.checkout} done={t.ordered} box={[0, 0, 124, 30, 15]} />
          </span>
        </Show>
      </div>
    </div>
  );
}
