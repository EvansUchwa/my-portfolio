"use client";

import { ReactNode } from "react";
import { channels, ChannelId, themes, ThemeId } from "./data";

export type KeyId =
  | "power"
  | "ch1"
  | "ch2"
  | "ch3"
  | "ch4"
  | "ch5"
  | "chUp"
  | "chDown"
  | "left"
  | "right"
  | "ok"
  | "play"
  | "rew"
  | "ffwd"
  | "rec"
  | "volUp"
  | "volDown"
  | "mute"
  | "guide"
  | "info"
  | "red"
  | "green"
  | "yellow"
  | "blue";

type Props = {
  onKey: (k: KeyId) => void;
  power: boolean;
  channel: ChannelId;
  playing: boolean;
  muted: boolean;
  theme: ThemeId;
  flash: KeyId | null;
  blink: number;
  drawer: boolean;
  setDrawer: (v: boolean) => void;
  hint: string;
};

const colorKeys: { k: KeyId; theme: ThemeId }[] = [
  { k: "red", theme: "retro" },
  { k: "green", theme: "clair" },
  { k: "yellow", theme: "sombre" },
  { k: "blue", theme: "minimal" },
];

function RK({
  on,
  k,
  label,
  children,
  className = "",
  pressed,
}: {
  on: Props;
  k: KeyId;
  label: string;
  children: ReactNode;
  className?: string;
  pressed?: boolean;
}) {
  return (
    <button
      type="button"
      className={`rk ${className} ${on.flash === k ? "is-flash" : ""}`}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={() => on.onKey(k)}
    >
      {children}
    </button>
  );
}

export default function Remote(p: Props) {
  const playIcon = p.playing ? "❚❚" : "▶";

  return (
    <aside
      className={`remote ${p.drawer ? "is-open" : ""}`}
      aria-label="Télécommande"
    >
      {/* ---- Mobile quick bar: always under the thumb ---- */}
      <div className="rm-quick">
        <p className="rq-lcd" aria-live="polite">
          {p.power ? p.hint.replace("CH ▲▼ ou 1-5 : zapper", "1-5 : chaînes").replace("◀ ▶", "◀ ▶ / swipe") : "⏻ pour allumer"}
        </p>
        <div className="rq-chips" role="tablist" aria-label="Chaînes">
          {channels.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={p.power && p.channel === c.id}
              className={`rq-chip ${p.power && p.channel === c.id ? "is-on" : ""} ${
                p.flash === (`ch${c.num}` as KeyId) ? "is-flash" : ""
              }`}
              onClick={() => p.onKey(`ch${c.num}` as KeyId)}
            >
              <b>{c.num}</b>
              <span>{c.short}</span>
            </button>
          ))}
        </div>
        <div className="rq-row">
          <RK on={p} k="power" label="Allumer / éteindre" className="rk-power">
            ⏻
          </RK>
          <RK on={p} k="chDown" label="Chaîne précédente" className="rk-round">
            CH−
          </RK>
          <RK on={p} k="left" label="Gauche" className="rk-round">
            ◀
          </RK>
          <RK on={p} k="ok" label="OK" className="rk-ok">
            {p.channel === "projets" ? playIcon : "OK"}
          </RK>
          <RK on={p} k="right" label="Droite" className="rk-round">
            ▶
          </RK>
          <RK on={p} k="chUp" label="Chaîne suivante" className="rk-round">
            CH+
          </RK>
          <button
            type="button"
            className="rk rk-more"
            aria-expanded={p.drawer}
            aria-label={p.drawer ? "Replier la télécommande" : "Déplier la télécommande"}
            onClick={() => p.setDrawer(!p.drawer)}
          >
            {p.drawer ? "▾" : "▴"}
          </button>
        </div>
      </div>

      {/* ---- Full remote: side panel on desktop, drawer on mobile ---- */}
      <div className="rm-full">
        <div className="rm-top">
          <span className={`rm-led ${p.power ? "is-on" : ""}`} key={p.blink} aria-hidden="true" />
          <RK on={p} k="power" label="Allumer / éteindre" className="rk-power">
            ⏻
          </RK>
          <RK on={p} k="mute" label={p.muted ? "Activer le son" : "Couper le son"} className="rk-small" pressed={p.muted}>
            {p.muted ? "🔇" : "🔈"}
          </RK>
        </div>

        <div className="rm-numpad">
          {channels.map((c) => (
            <RK on={p}
              key={c.id}
              k={`ch${c.num}` as KeyId}
              label={`Chaîne ${c.num} : ${c.label}`}
              className={`rk-num ${p.power && p.channel === c.id ? "is-on" : ""}`}
            >
              <b>{c.num}</b>
              <small>{c.short}</small>
            </RK>
          ))}
          <RK on={p} k="guide" label="Guide des programmes" className="rk-num rk-guide">
            <b>☰</b>
            <small>Guide</small>
          </RK>
        </div>

        <div className="rm-dpad">
          <RK on={p} k="chUp" label="Chaîne suivante" className="dp dp-up">
            ▲
          </RK>
          <RK on={p} k="left" label="Gauche" className="dp dp-left">
            ◀
          </RK>
          <RK on={p} k="ok" label="OK" className="dp dp-ok">
            OK
          </RK>
          <RK on={p} k="right" label="Droite" className="dp dp-right">
            ▶
          </RK>
          <RK on={p} k="chDown" label="Chaîne précédente" className="dp dp-down">
            ▼
          </RK>
        </div>

        <div className="rm-rockers">
          <div className="rocker">
            <RK on={p} k="volUp" label="Volume / zoom +" className="rk-rock">
              +
            </RK>
            <span>{p.channel === "projets" ? "ZOOM" : "VOL"}</span>
            <RK on={p} k="volDown" label="Volume / zoom −" className="rk-rock">
              −
            </RK>
          </div>
          <RK on={p} k="info" label="Aide" className="rk-small rk-info">
            i
          </RK>
          <div className="rocker">
            <RK on={p} k="chUp" label="Chaîne suivante" className="rk-rock">
              ∧
            </RK>
            <span>CH</span>
            <RK on={p} k="chDown" label="Chaîne précédente" className="rk-rock">
              ∨
            </RK>
          </div>
        </div>

        <div className="rm-transport">
          <RK on={p} k="rew" label="Émission précédente" className="rk-t">
            ⏪
          </RK>
          <RK on={p} k="play" label={p.playing ? "Pause" : "Lecture"} className="rk-t">
            {playIcon}
          </RK>
          <RK on={p} k="ffwd" label="Émission suivante" className="rk-t">
            ⏩
          </RK>
          <RK on={p} k="rec" label="Enregistrer un message" className="rk-t rk-rec">
            ●
          </RK>
        </div>

        <div className="rm-colors">
          {colorKeys.map(({ k, theme }) => {
            const t = themes.find((x) => x.id === theme)!;
            return (
              <div key={k} className="rc">
                <RK on={p}
                  k={k}
                  label={`Style ${t.label}`}
                  className={`rk-color rk-${k} ${p.theme === theme ? "is-on" : ""}`}
                  pressed={p.theme === theme}
                >
                  <span className="sr-only">{t.label}</span>
                </RK>
                <small>{t.label}</small>
              </div>
            );
          })}
        </div>

        <div className="rm-brand" aria-hidden="true">
          EVANS<span>·tv</span>
        </div>
      </div>
    </aside>
  );
}
