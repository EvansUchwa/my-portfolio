"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Remote, { KeyId } from "./Remote";
import { ChannelAbout, ChannelContact, ChannelHome, ChannelSkills, ChannelWorks, SHOW_MS } from "./channels";
import { allSkills, channels, projects, ThemeId } from "./data";
import * as sfx from "./sound";

const hints: Record<string, string> = {
  accueil: "CH ▲▼ ou 1-5 : zapper · OK : voir les projets",
  apropos: "◀ ▶ : épisode suivant · CH ▲▼ : zapper",
  projets: "◀ ▶ : émission · OK / ❚❚ : détails · VOL : zoom",
  competences: "◀ ▶ : choisir une techno · OK : voir les projets · VOL : intensité",
  contact: "● REC : dicter votre message · ou écrivez simplement",
};

const themeByKey: Partial<Record<KeyId, ThemeId>> = {
  red: "retro",
  green: "clair",
  yellow: "sombre",
  blue: "minimal",
};

export default function Television() {
  const [power, setPower] = useState(false);
  const [phase, setPhase] = useState<"off" | "booting" | "on" | "shutting">("off");
  const [ch, setCh] = useState(0);
  const [zap, setZap] = useState(0);
  const [osd, setOsd] = useState(0);
  const [proj, setProj] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [zoom, setZoom] = useState(0);
  const [vol, setVol] = useState(5);
  const [volOsd, setVolOsd] = useState(0);
  const [muted, setMuted] = useState(false);
  const [aboutPage, setAboutPage] = useState(0);
  const [cursor, setCursor] = useState(0);
  const [skill, setSkill] = useState<string | null>(null);
  const [overlay, setOverlay] = useState<null | "guide" | "info">(null);
  const [theme, setTheme] = useState<ThemeId>("sombre");
  const [drawer, setDrawer] = useState(false);
  const [flash, setFlash] = useState<KeyId | null>(null);
  const [blink, setBlink] = useState(0);
  const [recSignal, setRecSignal] = useState(0);
  const [reduced, setReduced] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const channel = channels[ch].id;

  /* ---------- boot: theme, mute, deep link ---------- */
  useEffect(() => {
    const t = (localStorage.getItem("tv-theme") as ThemeId) || "sombre";
    setTheme(t);
    const m = localStorage.getItem("tv-muted") === "1";
    setMuted(m);
    sfx.setMuted(m);
    sfx.setSoundLevel(0.5);
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const hash = location.hash.replace("#", "");
    const idx = channels.findIndex((c) => c.id === hash);
    if (idx >= 0) {
      setCh(idx);
      setPower(true);
      setPhase("on");
      setOsd((o) => o + 1);
    }
    const all = timers.current;
    return () => all.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  /* ---------- channel switching with static ---------- */
  const goCh = useCallback(
    (i: number) => {
      const n = (i + channels.length) % channels.length;
      setOverlay(null);
      setZoom(0);
      if (n === ch) {
        setOsd((o) => o + 1);
        return;
      }
      history.replaceState(null, "", "#" + channels[n].id);
      if (reduced || theme === "minimal") {
        setCh(n);
        setOsd((o) => o + 1);
        return;
      }
      sfx.staticBurst();
      setZap((z) => z + 1);
      later(() => {
        setCh(n);
        setOsd((o) => o + 1);
        scrollRef.current?.scrollTo(0, 0);
      }, 170);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ch, reduced, theme]
  );

  const turnOn = useCallback(() => {
    setPower(true);
    setPhase(reduced ? "on" : "booting");
    sfx.powerHum(true);
    setOsd((o) => o + 1);
    if (!location.hash) history.replaceState(null, "", "#" + channels[ch].id);
    if (!reduced) later(() => setPhase("on"), 900);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, ch]);

  const turnOff = useCallback(() => {
    sfx.powerHum(false);
    setOverlay(null);
    setDrawer(false);
    if (reduced) {
      setPower(false);
      setPhase("off");
      return;
    }
    setPhase("shutting");
    later(() => {
      setPower(false);
      setPhase("off");
    }, 520);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  const nextProj = useCallback((d: number) => {
    setZoom(0);
    setProj((p) => (p + d + projects.length) % projects.length);
  }, []);

  /* ---------- the one place every input ends up ---------- */
  const press = useCallback(
    (k: KeyId) => {
      setFlash(k);
      setBlink((b) => b + 1);
      later(() => setFlash(null), 160);
      sfx.click();

      if (k === "power") return power ? turnOff() : turnOn();
      if (!power) return turnOn();

      const theme2 = themeByKey[k];
      if (theme2) {
        setTheme(theme2);
        localStorage.setItem("tv-theme", theme2);
        setOsd((o) => o + 1);
        return;
      }

      switch (k) {
        case "ch1":
        case "ch2":
        case "ch3":
        case "ch4":
        case "ch5":
          return goCh(Number(k.slice(2)) - 1);
        case "chUp":
          return goCh(ch + 1);
        case "chDown":
          return goCh(ch - 1);
        case "guide":
          return setOverlay((o) => (o === "guide" ? null : "guide"));
        case "info":
          return setOverlay((o) => (o === "info" ? null : "info"));
        case "mute": {
          const m = !muted;
          setMuted(m);
          sfx.setMuted(m);
          localStorage.setItem("tv-muted", m ? "1" : "0");
          setVolOsd((v) => v + 1);
          return;
        }
        case "volUp":
        case "volDown": {
          const d = k === "volUp" ? 1 : -1;
          if (channel === "projets") setZoom((z) => Math.max(0, Math.min(6, z + d)));
          else
            setVol((v) => {
              const nv = Math.max(0, Math.min(10, v + d));
              sfx.setSoundLevel(nv / 10);
              return nv;
            });
          setVolOsd((v) => v + 1);
          return;
        }
        case "rec":
          if (channel !== "contact") {
            goCh(4);
            later(() => setRecSignal((r) => r + 1), 450);
          } else setRecSignal((r) => r + 1);
          return;
      }

      if (overlay && k === "ok") return setOverlay(null);

      // contextual keys
      const dir = k === "left" || k === "rew" ? -1 : k === "right" || k === "ffwd" ? 1 : 0;
      switch (channel) {
        case "projets":
          if (dir) return nextProj(dir);
          if (k === "ok" || k === "play") return setPlaying((p) => !p);
          return;
        case "apropos":
          if (dir || k === "ok") return setAboutPage((p) => (p + 1) % 2);
          return;
        case "competences":
          if (dir) return setCursor((c) => (c + dir + allSkills.length) % allSkills.length);
          if (k === "ok") {
            const ic = allSkills[cursor].icon;
            return setSkill((s) => (s === ic ? null : ic));
          }
          return;
        case "accueil":
          if (k === "ok" || k === "play") return goCh(2);
          if (dir) return goCh(ch + dir);
          return;
        case "contact":
          if (dir) return goCh(ch + dir);
          return;
      }
    },
    [power, turnOn, turnOff, goCh, ch, channel, muted, overlay, cursor, nextProj]
  );

  /* ---------- auto-play the shows ---------- */
  useEffect(() => {
    if (!power || channel !== "projets" || !playing || overlay || reduced) return;
    const t = setTimeout(() => nextProj(1), SHOW_MS);
    return () => clearTimeout(t);
  }, [power, channel, playing, proj, overlay, reduced, nextProj]);

  /* ---------- keyboard ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement;
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable;
      if (typing) {
        if (e.key === "Escape") el.blur();
        return;
      }
      const onControl = /^(BUTTON|A)$/.test(el.tagName);
      const map: Record<string, KeyId> = {
        "1": "ch1",
        "2": "ch2",
        "3": "ch3",
        "4": "ch4",
        "5": "ch5",
        ArrowUp: "chUp",
        PageUp: "chUp",
        ArrowDown: "chDown",
        PageDown: "chDown",
        ArrowLeft: "left",
        ArrowRight: "right",
        "+": "volUp",
        "=": "volUp",
        "-": "volDown",
        m: "mute",
        g: "guide",
        i: "info",
        r: "rec",
        p: "power",
      };
      if (!onControl) {
        map.Enter = "ok";
        map[" "] = "play";
      }
      if (e.key === "Escape") {
        setOverlay(null);
        setDrawer(false);
        return;
      }
      const k = map[e.key] || map[e.key.toLowerCase()];
      if (!k) return;
      e.preventDefault();
      press(k);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press]);

  /* ---------- wheel: scroll the content, then zap at the edges ---------- */
  const wheelAcc = useRef(0);
  const wheelLock = useRef(0);
  const wheelIdle = useRef<ReturnType<typeof setTimeout>>();
  const onWheel = (e: React.WheelEvent) => {
    if (!power || overlay || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
    const sc = scrollRef.current;
    if (sc) {
      const atEnd = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2;
      const atStart = sc.scrollTop <= 1;
      if ((e.deltaY > 0 && !atEnd) || (e.deltaY < 0 && !atStart)) {
        wheelAcc.current = 0;
        return;
      }
    }
    if (Date.now() < wheelLock.current) return;
    wheelAcc.current += e.deltaY;
    clearTimeout(wheelIdle.current);
    wheelIdle.current = setTimeout(() => (wheelAcc.current = 0), 260);
    if (Math.abs(wheelAcc.current) > 140) {
      const d = wheelAcc.current > 0 ? 1 : -1;
      wheelAcc.current = 0;
      wheelLock.current = Date.now() + 900;
      goCh(ch + d);
    }
  };

  /* ---------- swipe: ◀ ▶ under the thumb ---------- */
  const touch = useRef<{ x: number; y: number; t: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const el = e.target as HTMLElement;
    if (el.closest("input,textarea,[data-noswipe]")) return (touch.current = null);
    const p = e.touches[0];
    touch.current = { x: p.clientX, y: p.clientY, t: Date.now() };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const s = touch.current;
    touch.current = null;
    if (!s || !power) return;
    const p = e.changedTouches[0];
    const dx = p.clientX - s.x;
    const dy = p.clientY - s.y;
    if (Date.now() - s.t < 700 && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      press(dx < 0 ? "right" : "left");
    }
  };

  const playingNow = channel === "projets" && playing;
  const volLabel = channel === "projets" ? "ZOOM" : muted ? "MUET" : "VOL";
  const volValue = channel === "projets" ? zoom : muted ? 0 : vol;
  const volMax = channel === "projets" ? 6 : 10;

  return (
    <div className="tv-room" style={{ ["--amp" as string]: muted ? 0.2 : 0.45 + vol / 18 }}>
      <main className="tv">
        <div className="tv-bezel">
          <div
            className={`tv-screen phase-${phase}`}
            onWheel={onWheel}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            {/* Standby */}
            {!power && (
              <button type="button" className="standby" onClick={turnOn}>
                <span className="sb-led" aria-hidden="true" />
                <span className="sb-txt">
                  Appuyez sur <b>⏻</b> pour allumer
                </span>
                <small>Portfolio d&apos;Evans Djossouvi · développeur web</small>
              </button>
            )}

            {/* Programme (always in the HTML so it stays readable by search engines) */}
            <div className="tv-picture" aria-hidden={!power}>
              <div className="ch-scroll" ref={scrollRef}>
                {channels.map((c, i) => (
                  <section
                    key={c.id}
                    id={`ch-${c.id}`}
                    className={`channel chan-${c.id} ${i === ch ? "is-active" : ""}`}
                    hidden={i !== ch}
                    aria-label={`Chaîne ${c.num} : ${c.label}`}
                  >
                    {c.id === "accueil" && <ChannelHome go={goCh} />}
                    {c.id === "apropos" && <ChannelAbout page={aboutPage} setPage={setAboutPage} />}
                    {c.id === "projets" && (
                      <ChannelWorks
                        index={proj}
                        playing={playing}
                        zoom={zoom}
                        onToggle={() => press("play")}
                        onPrev={() => press("rew")}
                        onNext={() => press("ffwd")}
                      />
                    )}
                    {c.id === "competences" && (
                      <ChannelSkills
                        cursor={cursor}
                        selected={skill}
                        onSelect={(ic) => {
                          sfx.click();
                          setCursor(allSkills.findIndex((s) => s.icon === ic));
                          setSkill((s) => (s === ic ? null : ic));
                        }}
                        onOpenProject={(i) => {
                          setProj(i);
                          setPlaying(false);
                          goCh(2);
                        }}
                      />
                    )}
                    {c.id === "contact" && <ChannelContact recSignal={recSignal} />}
                  </section>
                ))}
              </div>

              {/* On-screen display */}
              {power && (
                <>
                  <div className="osd-ch" key={"osd" + osd} aria-live="polite">
                    <b>{String(channels[ch].num).padStart(2, "0")}</b>
                    <span>{channels[ch].label}</span>
                  </div>
                  {playingNow && <div className="osd-play">▶ PLAY</div>}
                  {volOsd > 0 && (
                    <div className="osd-vol" key={"vol" + volOsd} aria-hidden="true">
                      <span>{volLabel}</span>
                      <div>
                        {Array.from({ length: volMax }).map((_, i) => (
                          <i key={i} className={i < volValue ? "on" : ""} />
                        ))}
                      </div>
                    </div>
                  )}
                  <p className="osd-hint" key={"hint" + ch}>
                    {hints[channel]}
                  </p>
                </>
              )}

              {/* Guide & info overlays */}
              {power && overlay === "guide" && (
                <div className="tv-overlay guide" role="dialog" aria-label="Guide des programmes">
                  <h2>Guide des programmes</h2>
                  <ul className="gd-ch">
                    {channels.map((c, i) => (
                      <li key={c.id}>
                        <button type="button" className={i === ch ? "is-on" : ""} onClick={() => goCh(i)}>
                          <b>{c.num}</b> {c.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                  <h3>Ce soir sur la chaîne 3</h3>
                  <ul className="gd-prog">
                    {projects.map((p, i) => (
                      <li key={p.name}>
                        <button
                          type="button"
                          onClick={() => {
                            setProj(i);
                            setPlaying(false);
                            goCh(2);
                          }}
                        >
                          <time>
                            {String(20 + Math.floor((i * 30) / 60)).padStart(2, "0")}:
                            {i % 2 ? "30" : "00"}
                          </time>
                          <span className="notranslate">{p.name}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button type="button" className="tv-btn is-ghost" onClick={() => setOverlay(null)}>
                    Fermer
                  </button>
                </div>
              )}
              {power && overlay === "info" && (
                <div className="tv-overlay info" role="dialog" aria-label="Mode d'emploi">
                  <h2>Mode d&apos;emploi</h2>
                  <ul>
                    <li><kbd>1</kbd>–<kbd>5</kbd> ou <kbd>CH ▲▼</kbd> changer de chaîne (aussi : molette, flèches ↑ ↓)</li>
                    <li><kbd>◀ ▶</kbd> naviguer dans la chaîne (aussi : swipe, flèches ← →)</li>
                    <li><kbd>OK</kbd> / <kbd>❚❚</kbd> pause et détails d&apos;un projet</li>
                    <li><kbd>VOL</kbd> zoom sur les captures, intensité de l&apos;égaliseur</li>
                    <li><kbd>●</kbd> enregistrer un message (dictée vocale si disponible)</li>
                    <li>Touches de couleur : <span className="dot red" /> Rétro <span className="dot green" /> Clair <span className="dot yellow" /> Sombre <span className="dot blue" /> Minimal</li>
                    <li><kbd>G</kbd> guide · <kbd>M</kbd> son · <kbd>P</kbd> éteindre · <kbd>Échap</kbd> fermer</li>
                  </ul>
                  <button type="button" className="tv-btn is-ghost" onClick={() => setOverlay(null)}>
                    Compris
                  </button>
                </div>
              )}
            </div>

            {zap > 0 && <div className="fx-zap" key={"zap" + zap} aria-hidden="true" />}
            <div className="fx-scan" aria-hidden="true" />
          </div>
        </div>
        <div className="tv-foot" aria-hidden="true">
          <span>EVANS · TV</span>
          <i className={power ? "on" : ""} key={"led" + blink} />
        </div>
      </main>

      <Remote
        onKey={press}
        power={power}
        channel={channel}
        playing={playingNow}
        muted={muted}
        theme={theme}
        flash={flash}
        blink={blink}
        drawer={drawer}
        setDrawer={setDrawer}
        hint={hints[channel]}
      />
    </div>
  );
}
