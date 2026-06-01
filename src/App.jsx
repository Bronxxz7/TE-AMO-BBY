import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import "./App.css";

const audioSrc = "/audio/Prince Royce - Incondicional-Trimmed by FlexClip.mp3";

const lyrics = [
  { time: 3,  text: "OJO PESTAÑA Y CEJA" },
  { time: 4,  text: "Ojo en la Letra :3." },
  { time: 6,  text: "Sigo aquí a pesar de lo malo" },
  { time: 12, text: "De ese oscuro pasado" },
  { time: 15, text: "Siempre estoy junto a ti" },
  { time: 21, text: "Sigo aquí abrazado a lo nuestro" },
  { time: 26, text: "A este amor tan inmenso" },
  { time: 30, text: "Que no sabe morir" },
  { time: 35, text: "He llorado tanto más que el cielo" },
  { time: 38, text: "Lágrimas de dolor" },
  { time: 43, text: "He tocado fondo tantas veces" },
  { time: 45, text: "Luchando por tu amor" },
  { time: 50, text: "Soy incondicional, un amor tan real" },
  { time: 56, text: "Que no juzga, que sueña, que sufre y perdona" },
  { time: 60, text: "Un amor de verdad" },
  { time: 64, text: "Soy incondicional, un amor tan real" },
  { time: 70, text: "Que no espera algo a cambio" },
  { time: 74, text: "Que no tiene horario, un amor de verdad" },
];

// Static heart data — computed once, never re-randomized
const HEARTS = Array.from({ length: 28 }).map((_, i) => ({
  id: i,
  left: (i * 3.7 + 1.3) % 100,
  delay: (i * 0.31) % 8,
  duration: 7 + (i * 0.47) % 7,
  size: 14 + (i * 0.73) % 20,
}));

export default function App() {
  const audioRef    = useRef(null);
  const trackRef    = useRef(null);   // the scrolling <div>
  const lineRefs    = useRef([]);     // one ref per lyric line

  const [started,     setStarted]     = useState(false);
  const [playing,     setPlaying]     = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [ended,       setEnded]       = useState(false);

  // Which line is active right now
  const activeIndex = useMemo(() => {
    let idx = 0;
    lyrics.forEach((line, i) => {
      if (currentTime >= line.time) idx = i;
    });
    return idx;
  }, [currentTime]);

  // ── Scroll the track so the active line sits at the vertical center ──
  useEffect(() => {
    const track    = trackRef.current;
    const activeLine = lineRefs.current[activeIndex];
    if (!track || !activeLine) return;

    // offsetTop of the line relative to the track
    const lineTop    = activeLine.offsetTop;
    const lineHeight = activeLine.offsetHeight;
    const viewportH  = track.parentElement.offsetHeight; // .lyrics-viewport height

    // We want: lineTop + lineHeight/2  ≡  viewportH/2
    // → translate = viewportH/2 - lineTop - lineHeight/2
    const translateY = viewportH / 2 - lineTop - lineHeight / 2;

    track.style.transform = `translateY(${translateY}px)`;
  }, [activeIndex]);

  // ── Audio event listeners ────────────────────────────────────────────
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => setCurrentTime(audio.currentTime);
    const onEnd  = () => { setPlaying(false); setEnded(true); };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("ended",      onEnd);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("ended",      onEnd);
    };
  }, []);

  const startExperience = async () => {
    setStarted(true);
    setEnded(false);
    setTimeout(async () => {
      try {
        const audio = audioRef.current;
        audio.currentTime = 0;
        await audio.play();
        setPlaying(true);
      } catch (e) { console.log(e); }
    }, 400);
  };

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) { await audio.play(); setPlaying(true); }
    else              { audio.pause();      setPlaying(false); }
  };

  return (
    <main className="love-page">
      <audio ref={audioRef} src={audioSrc} preload="auto" />

      <div className="hearts-bg">
        {HEARTS.map((h) => (
          <span
            key={h.id}
            className="floating-heart"
            style={{
              left:              `${h.left}%`,
              animationDelay:    `${h.delay}s`,
              animationDuration: `${h.duration}s`,
              fontSize:          `${h.size}px`,
            }}
          >
            ❤️
          </span>
        ))}
      </div>

      {!started ? (
        <section className="intro-card">
          <div className="intro-heart">♡</div>
          <h1>Hola chiki</h1>
          <p>Antes de que escuches esta canción quiero decirte ..</p>
          <p>
            Gracias por todo lo que hiciste por mi 🧎🏻enserio te amo :c ... gracias por
            convertirte en mi persona y lugar favorito.
          </p>
          <p className="love-line">Te amo musho ❤️</p>
          <button className="start-btn" onClick={startExperience}>
            Abrir mi detalle
          </button>
        </section>
      ) : (
        <section className="phone-layout">

          <div className="dedication-card">
            <div className="heart-decoration">♡</div>
            <h2>Para ti Hermosa</h2>
            <p>
              Sabes que pase lo que pase yo te prometi estar en las buenas y en las malas, no pienso dejarte sola. Eres mi VIDA Y MI MUNDO ERES TODO LO QUE TENGO EN ESTE MUNDO MUERTO 
            </p>
            <span>Te amo 🥹💕</span>
          </div>

          <div className="player-card">
            <button
              onClick={toggleMusic}
              className={playing ? "heart-player beating" : "heart-player"}
            >
              <span>{playing ? "❚❚" : "▶"}</span>
            </button>
            <p className="artist">Prince Royce</p>
            <h3>Un amor de verdad ..</h3>
            <div className="progress-line">
              <div
                className="progress-fill"
                style={{ width: `${Math.min((currentTime / 90) * 100, 100)}%` }}
              />
            </div>
          </div>

          {/* ── Lyrics — Spotify style ── */}
          <div className="lyrics-card">
            {/* Fixed center marker (invisible, for reference) */}
            <div className="lyrics-viewport">
              <div
                ref={trackRef}
                className="lyrics-track"
              >
                {lyrics.map((line, index) => (
                  <p
                    key={index}
                    ref={(el) => (lineRefs.current[index] = el)}
                    className={index === activeIndex ? "lyric active" : "lyric"}
                  >
                    {line.text}
                  </p>
                ))}
              </div>
            </div>
          </div>

          {ended && (
            <div className="final-card">
              <h2>Mi amor...</h2>
              <p>
                No importa el tiempo, ni los días difíciles, mi amor por ti
                siempre encontrará la forma de quedarse.
              </p>
              <strong>Te amo hoy, mañana y siempre.</strong>
            </div>
          )}

        </section>
      )}
    </main>
  );
}