import { useState } from "react";
import {
  ArrowCounterClockwise, ArrowUpRight, Check, Cube, DiceFive, DownloadSimple, GithubLogo,
  Pause, Play, Sparkle,
} from "@phosphor-icons/react";
import careMark from "../reference/care-logo-mark.svg?inline";
import {
  defaultExpressions, defaultHeadwear, fillyAccents, fillyExpressions, fillyHeadwear,
  fillyLooks, renderFillySvg, type FillyAccent, type FillyExpression, type FillyHeadwear, type FillyLook,
} from "../src/illustration";
import { expression } from "../src/illustration/face";
import { flower } from "../src/illustration/gear";
import { accents, ink } from "../src/illustration/ink";
import { FillyIllustration } from "../src/react/FillyIllustration";
import { downloadArt } from "./downloadArt";
import "./illustration.css";

const stories = {
  classic: ["Classic", "First to say hello. Usually mid-stride."],
  doctor: ["Doctor", "Always has time for one more heartbeat."],
  coder: ["Coder", "Headphones on. One last bug before bed."],
  orbit: ["Astro", "Brought a little starlight back for you."],
  artist: ["Artist", "That spot of paint was absolutely intentional."],
  onam: ["Onam", "A parasol and a handful of flowers for the pookalam."],
};
const expressions = { grin: "Grin", smile: "Smile", wink: "Wink", joy: "Joy", wow: "Surprise", calm: "Calm" };
const hats = { bare: "None", glasses: "Glasses", phones: "Headphones", beret: "Beret", helmet: "Helmet", flower: "Flower" };
const colors = { honey: "Honey", cherry: "Cherry", sky: "Sky", iris: "Iris", peach: "Rose" };

function Accessory({ id }: { id: FillyHeadwear }) {
  return (
    <svg width="32" height="32" viewBox="0 0 40 40" fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {id === "bare" && <><circle cx="20" cy="20" r="13" /><path d="M11 11L29 29"/></>}
      {id === "glasses" && <><g fill="#d0f3fd"><circle cx="10.5" cy="21" r="7.7"/><circle cx="29.5" cy="21" r="7.7"/></g><path d="M18 20Q20 18 22 20M4 17L6 11M36 17L34 11"/></>}
      {id === "phones" && <><path d="M5 24V18C5 0 35 0 35 18V24" strokeWidth="4"/><g fill="#ffcb37"><rect x="3" y="18" width="10" height="15" rx="5"/><rect x="27" y="18" width="10" height="15" rx="5"/></g></>}
      {id === "beret" && <g transform="rotate(-16 20 20)"><path d="M20 13V6" strokeWidth="4"/><path d="M9 26C-6 22 6 10 19 10S46 22 31 26V30H9Z" fill="#ff6260"/><path d="M9 26Q20 23 31 26"/></g>}
      {id === "helmet" && <><circle cx="20" cy="19" r="15" fill="#b3e8ea"/><rect x="9" y="12" width="22" height="15" rx="7" fill={ink}/><path d="M14 18L18 16" stroke="white"/><rect x="10" y="31" width="20" height="5" rx="2.5" fill="#fff"/></>}
      {id === "flower" && <g dangerouslySetInnerHTML={{ __html: flower(20, 20, .69, "#ffa0af") }} />}
    </svg>
  );
}

function choose<T>(items: readonly T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

export function IllustrationStudio() {
  const [look, setLook] = useState<FillyLook>("classic");
  const [mood, setMood] = useState<FillyExpression>("grin");
  const [hat, setHat] = useState<FillyHeadwear>("bare");
  const [accent, setAccent] = useState<FillyAccent>("honey");
  const [portrait, setPortrait] = useState(false);
  const [details, setDetails] = useState(true);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [motion, setMotion] = useState(!reduced);
  const motionLabel = reduced
    ? (motion ? "Save a still SVG" : "Save an animated SVG")
    : (motion ? "Pause motion" : "Play motion");
  const [error, setError] = useState(false);
  const options = { look, expression: mood, accent, portrait, headwear: hat, details, motion };
  const [name, story] = stories[look];

  function wear(next: FillyLook) {
    setLook(next);
    setHat(defaultHeadwear[next]);
    setMood(defaultExpressions[next]);
    setPortrait(false);
  }

  function shuffle() {
    setLook(choose(fillyLooks.filter(id => id !== look)));
    setHat(choose(fillyHeadwear.filter(id => id !== hat)));
    setMood(choose(fillyExpressions.filter(id => id !== mood)));
    setAccent(choose(fillyAccents.filter(id => id !== accent)));
  }

  async function save(format: "svg" | "png") {
    setError(false);
    try {
      const svg = renderFillySvg({ ...options, motion: format === "svg" && motion });
      const title = ["filly", portrait ? "avatar" : look, hat, mood, accent].join("-");
      await downloadArt(svg, title, format);
    } catch {
      setError(true);
    }
  }

  return (
    <main className="art-studio">
      <header className="art-header">
        <a className="art-logo" href="?">
          <img src={careMark} alt="" width="41" height="41" />
          <b>CARE</b><span>Filly Studio</span>
        </a>
        <nav aria-label="Resources">
          <a href="?classic=1"><Cube size={19} weight="bold"/>3D playground<ArrowUpRight size={15} weight="bold"/></a>
          <a href="https://github.com/ohcnetwork/care_filly_character" aria-label="Filly on GitHub" target="_blank" rel="noreferrer"><GithubLogo size={25} weight="fill"/></a>
        </nav>
      </header>
      <div className="art-workspace">
        <section className="art-stage" data-look={look} aria-label="Preview">
          <div className="art-tools">
            <div className="art-frames" role="group" aria-label="Framing">
              <button aria-pressed={!portrait} onClick={() => setPortrait(false)}>Full body</button>
              <button aria-pressed={portrait} onClick={() => setPortrait(true)}>Avatar</button>
            </div>
            <div className="art-toggles">
              {!portrait && <button title="Show details" aria-label="Show details" aria-pressed={details} onClick={() => setDetails(!details)}>
                {details ? <Sparkle weight="fill"/> : <Sparkle weight="regular" opacity=".48"/>}
              </button>}
              <button title={motionLabel} aria-label={motionLabel} onClick={() => setMotion(!motion)}>
                {reduced ? <span className="art-motion-choice">{motion ? "Anim" : "Still"}</span> : motion ? <Pause weight="fill"/> : <Play weight="fill"/>}
              </button>
            </div>
          </div>
          <div className="art-figure" key={look + portrait}>
            <FillyIllustration {...options} size="100%" alt={`${name} Filly, ${expressions[mood]}, ${hats[hat]}, ${colors[accent]}`} />
          </div>
        </section>
        <div className="art-lineup" role="group" aria-label="Choose a look">
          {fillyLooks.map(id => (
            <button key={id} aria-pressed={look === id} onClick={() => wear(id)}>
              <FillyIllustration look={id} size="100%" alt="" />
              {stories[id][0]}
            </button>
          ))}
        </div>
        <section className="art-controls" aria-label="Customize Filly">
          <div className="art-about">
            <h1 aria-live="polite">{name} Filly</h1>
            <button className="art-dice" aria-label="Shuffle look" title="Shuffle look" onClick={shuffle}><DiceFive size={27} weight="bold"/></button>
          </div>
          <p className="art-story">{story}</p>
          <div className="art-settings">
            <div role="group" aria-label="Expression">
              <h2>Expression <span>{expressions[mood]}</span></h2>
              <div className="art-options">
                {fillyExpressions.map(id => (
                  <button key={id} aria-label={expressions[id]} title={expressions[id]} aria-pressed={mood === id} onClick={() => setMood(id)}>
                    <svg width="38" viewBox="-99 -55 198 146" stroke={ink} strokeLinecap="round" strokeLinejoin="round" aria-hidden
                      dangerouslySetInnerHTML={{ __html: expression(id, accents[accent].blush) }} />
                  </button>
                ))}
              </div>
            </div>
            <div role="group" aria-label="Headwear">
              <h2>Headwear <span>{hats[hat]}</span></h2>
              <div className="art-options">
                {fillyHeadwear.map(id => (
                  <button key={id} aria-label={hats[id]} title={hats[id]} aria-pressed={hat === id} onClick={() => setHat(id)}>
                    <Accessory id={id}/>
                  </button>
                ))}
              </div>
            </div>
            <div role="group" aria-label="Accent color">
              <h2>Accent color <span>{colors[accent]}</span></h2>
              <div className="art-colors">
                {fillyAccents.map(id => (
                  <button key={id} style={{backgroundColor: accents[id].main}} aria-pressed={id === accent}
                    title={colors[id]} aria-label={colors[id]} onClick={() => setAccent(id)}>
                    {id === accent && <Check size={19} weight="bold"/>}
                  </button>
                ))}
                <button className="art-reset" onClick={() => {wear(look); setAccent("honey"); setDetails(true);}}><ArrowCounterClockwise size={16} weight="bold"/> Reset</button>
              </div>
            </div>
          </div>
          <div className="art-save">
            <button onClick={() => save("svg")}><DownloadSimple weight="bold" size={21}/> Download SVG</button>
            <button onClick={() => save("png")}><DownloadSimple weight="bold" size={21}/> Download PNG</button>
          </div>
          <p role="status" className="art-note">{error ? "Couldn’t save the image. Please try again." : `${motion ? "Animated" : "Static"} SVG · 2048 × 2048 PNG · Transparent`}</p>
        </section>
      </div>
    </main>
  );
}
