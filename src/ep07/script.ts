// Episode 07 — "Is Fashion Design?" — Sheikha Al Mayassa challenges Norman Foster (Design Doha, Nov 2026).
// Built to drive comments: pick a side early, a contradiction to catch, a second argument, a yes/no CTA.
// Real clips (short, credited) + narration + cinematic graphics. Both sides steelmanned; narrator neutral.
import type { Beat, EpisodeScript } from "../shared/types";

const FOSTER = { who: "Lord Norman Foster", role: "Architect · Foster + Partners" };
const MAYASSA = { who: "Sheikha Al Mayassa", role: "Chair · Qatar Museums" };

const beats: Beat[] = [
  { id: "hook", act: "a", label: "", clip: { src: "talk", from: 0.45, to: 7.47 }, text: "I'm not an architect, and I'm going to dare challenge Norman with his comment that fashion is not design." },
  { id: "who", act: "a", label: "", em: ["most powerful", "Norman Foster"], text: "That's Sheikha Al Mayassa, once ranked the most powerful person in the art world. The man she's challenging: Norman Foster, architect of the Gherkin and Apple Park." },
  { id: "side", act: "a", label: "", em: ["Fashion isn't design", "Team Foster", "Team Mayassa"], pause: 1.5, text: "His claim? Fashion isn't design. Before you hear him out, pick a side. Team Foster, or Team Mayassa? Comment it." },
  { id: "claim", act: "a", label: "", clip: { src: "talk", from: 11.8, to: 20.84, ...FOSTER }, text: "Designer, fashion, style, which I love and enjoy like everybody, but that is not design." },
  { id: "stakes", act: "a", label: "", em: ["runway", "trainers", "Not design"], text: "Think about it. The dress on the runway. The trainers on your feet. The bag on your arm. Not design?" },
  { id: "logic", act: "a", label: "", em: ["isn't style", "how we live"], text: "Here's his logic. For Foster, design isn't style. It's the decisions that shape how we live: our streets, our cities, our future." },
  { id: "everything", act: "a", label: "", clip: { src: "talk", from: 28.0, to: 32.25, ...FOSTER }, text: "Everything is designed. Nothing happens by accident." },
  { id: "wait", act: "a", label: "", em: ["Wait", "everything", "fashion"], text: "Wait. If everything is designed, how can fashion not be?" },
  { id: "her", act: "a", label: "", em: ["experience", "even a meal"], text: "Her answer: design is how we experience the world. Spaces, moments, even a meal." },
  { id: "food", act: "a", label: "", clip: { src: "talk", from: 58.25, to: 60.2, ...MAYASSA }, text: "Even food for us is design, by the way." },
  { id: "callout", act: "a", label: "", clip: { src: "talk", from: 70.9, to: 77.24 }, text: "I did say that everything was designed. But you said fashion is not. So I had to challenge you." },
  { id: "boundless", act: "a", label: "", clip: { src: "talk", from: 79.12, to: 86.82, ...FOSTER }, text: "Design does not have limits. It's absolutely boundless, totally all-embracing." },
  { id: "backdown", act: "a", label: "", em: ["back down", "miss his point"], text: "So did Foster back down? Or did she miss his point? Comment what you think." },
  { id: "harder", act: "a", label: "", em: ["Zaha Hadid", "shoes", "Bauhaus"], text: "Here's what makes it harder. Zaha Hadid, an architect, designed shoes. A century ago, the Bauhaus put weavers and architects in the same school." },
  { id: "settle", act: "a", label: "", em: ["Yes or no", "tag"], text: "So settle it. Is fashion design? Yes or no. And tag the friend who'll disagree." },
];

const REAL =
  "photorealistic cinematic still, shot on a full-frame camera with a 50mm lens, shallow depth of field, dramatic moody lighting with warm highlights and deep shadows, rich colour grade, subtle film grain, vertical 9:16 composition, no text, no lettering, no logos, no brand names, no recognisable trademarks";

export const SCRIPT: EpisodeScript = {
  id: "ep07",
  number: 7,
  title: "Is Fashion Design?",
  look: "cinematic",
  beats,
  headlines: { a: { lead: "Is fashion", accent: "design?" } },
  hook: { lines: ["SHE CHALLENGED FOSTER", "TO HIS FACE"], until: 3.2, top: 300 },
  prompts: [
    { beat: "side", text: "Team Foster or Team Mayassa?", from: 0.62, untilBeat: "claim" },
    { beat: "backdown", text: "Backed down, or missed the point?", from: 0.55 },
  ],
  cta: "Is fashion design? YES or NO",
  cover: { lines: ["SHE CHALLENGED FOSTER", "TO HIS FACE"], beat: "hook", offset: 1.2, style: "hook" },
  endCard: false,
  generate: {
    style: REAL,
    images: [
      { name: "ai-runway", aspect: "9:16", prompt: "A fashion runway: a model in a dramatic sculptural red gown walks a catwalk, rows of spectators in the dark and camera flashes, spotlight on the model" },
      { name: "ai-trainers", aspect: "9:16", prompt: "Close-up of a pair of colourful modern running trainers on a wet city pavement at night, neon reflections, laces and stitching visible, dynamic low angle; plain unbranded shoes with no logos, no stripes, no swoosh, no marks" },
      { name: "ai-handbag", aspect: "9:16", prompt: "A simple soft red leather tote bag with two plain straps (no lock, no clasp, no hardware) hanging from a woman's arm in a city street at golden hour, face out of frame, plain shopfronts with no signs, no words, no letters anywhere" },
      { name: "ai-city", aspect: "9:16", prompt: "Aerial drone photograph of a European city at golden hour: boulevards, a tram line, a park, bridges over a river, towers, people in the streets" },
      { name: "ai-dinner", aspect: "9:16", prompt: "A beautifully plated fine-dining dinner on a table: artful small dishes, glasses, a carefully arranged centrepiece, warm candle light in an elegant restaurant, three-quarter view" },
    ],
  },
  inserts: [
    // who: the two of them
    { kind: "poster", beat: "who", from: 0, to: 0.52, src: "poster-mayassa", name: "Sheikha Al Mayassa", role: "Chair · Qatar Museums", color: "red", shape: "circle" },
    { kind: "flash", beat: "who", text: "VS", atWord: "challenging", tone: "yellow", dur: 0.45 },
    { kind: "poster", beat: "who", from: 0.55, to: 1, src: "poster-foster", name: "Norman Foster", role: "Architect · the Gherkin, Apple Park", color: "blue", shape: "square" },
    // side: pick one
    { kind: "photo", beat: "side", from: 0, to: 0.4, src: "ai-runway", layout: "full", move: "in" },
    { kind: "flash", beat: "side", text: "Not design?", atWord: "design", tone: "dark", dur: 0.6 },
    { kind: "poster", beat: "side", from: 0.4, to: 0.7, src: "poster-foster", name: "Team Foster?", color: "blue", shape: "square" },
    { kind: "poster", beat: "side", from: 0.7, to: 1, src: "poster-mayassa", name: "Team Mayassa?", color: "red", shape: "circle" },
    // stakes
    { kind: "photo", beat: "stakes", from: 0, to: 0.34, src: "ai-runway", layout: "full", move: "up" },
    { kind: "photo", beat: "stakes", from: 0.34, to: 0.62, src: "ai-trainers", layout: "full", move: "in" },
    { kind: "photo", beat: "stakes", from: 0.62, to: 1, src: "ai-handbag", layout: "full", move: "left" },
    { kind: "flash", beat: "stakes", text: "Not design?", atWord: "Not", tone: "red", dur: 0.7 },
    // his logic
    { kind: "poster", beat: "logic", from: 0, to: 0.3, src: "poster-foster", name: "Foster's logic", color: "blue", shape: "square" },
    { kind: "flash", beat: "logic", text: "Style ≠ design", atWord: "style", tone: "light", dur: 0.7 },
    { kind: "photo", beat: "logic", from: 0.45, to: 1, src: "ai-city", layout: "full", move: "down" },
    // the contradiction
    { kind: "flash", beat: "wait", text: "Wait.", atWord: "Wait", tone: "yellow", dur: 0.6 },
    { kind: "poster", beat: "wait", from: 0.18, to: 1, src: "poster-foster", name: "Everything… except fashion?", color: "yellow", shape: "triangle" },
    // her side
    { kind: "poster", beat: "her", from: 0, to: 0.42, src: "poster-mayassa", name: "Her answer", role: "Design = how we experience", color: "red", shape: "circle" },
    { kind: "photo", beat: "her", from: 0.42, to: 1, src: "ai-dinner", layout: "full", move: "in" },
    // the second argument
    { kind: "poster", beat: "backdown", from: 0, to: 0.48, src: "poster-foster", name: "Backed down?", color: "blue", shape: "square" },
    { kind: "poster", beat: "backdown", from: 0.48, to: 1, src: "poster-mayassa", name: "Or missed the point?", color: "red", shape: "circle" },
    // harder
    { kind: "poster", beat: "harder", from: 0, to: 0.5, src: "portrait-hadid", name: "Zaha Hadid", role: "Architect · designed shoes", color: "yellow", shape: "triangle" },
    { kind: "flash", beat: "harder", text: "Shoes.", atWord: "shoes", tone: "red", dur: 0.55 },
    { kind: "photo", beat: "harder", from: 0.55, to: 1, src: "weaving", layout: "wide", move: "in" },
    { kind: "mark", beat: "harder", from: 0.62, to: 1, shape: "underline", x: 540, y: 1290, w: 700, h: 40, label: "BAUHAUS WEAVERS, 1920s" },
    // settle — back to the opening frame (loop)
    { kind: "photo", beat: "settle", from: 0, to: 1.5, src: "frame-open", layout: "full", move: "out", focus: [0.5, 0.5] },
  ],
  music: {
    style:
      "Instruments: plucked synth ostinato, muted electric bass, light brushed percussion, a few tense string swells. A modern debate-show documentary bed: curious, a little playful, tense on the turns. Key: A minor. Tempo around 104 BPM.",
    sections: [
      { from: "hook", to: "side", mood: "a sudden tense start, then a playful curious groove" },
      { from: "claim", to: "wait", mood: "tension builds: a ticking pulse, a sting on the contradiction" },
      { from: "her", to: "boundless", mood: "lighter, warmer, a little laughter in the groove" },
      { from: "backdown", to: "settle", mood: "rising question, ending unresolved on a held note" },
    ],
    dips: ["claim", "everything", "food", "callout", "boundless"],
  },
  sfx: [],
};
