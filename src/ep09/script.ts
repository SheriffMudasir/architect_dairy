// Episode 09 — "The White House Ballroom" — the East Wing demolition and the fight over it.
// Architecture's Biggest Fights, part 1. Politically charged: the narrator never takes a side;
// both sides steelmanned; contested numbers attributed. Comment triggers: upgrade or vandalism (~12 s),
// the "not touching it" contradiction, tradition or a line crossed, KEEP or TEAR.
import type { Beat, EpisodeScript } from "../shared/types";

const beats: Beat[] = [
  { id: "hook", act: "a", label: "", em: ["July 2025", "not touching it"], text: "July 2025: It won't interfere with the current building. It'll be near it, but not touching it." },
  { id: "gone", act: "a", label: "", em: ["East Wing", "gone"], text: "Three months later, the East Wing was gone." },
  { id: "side", act: "a", label: "", em: ["bigger than the mansion", "Upgrade", "vandalism"], pause: 1.5, text: "In its place: a new wing bigger than the mansion itself. Upgrade, or vandalism? Pick a side in the comments." },
  { id: "lost", act: "a", label: "", em: ["1902", "First Lady's office"], text: "The East Wing dated back to 1902. It was the First Lady's office, and the public's way in." },
  { id: "size", act: "a", label: "", em: ["90,000", "55,000"], text: "The new wing: about 90,000 square feet. The mansion: about 55,000." },
  { id: "price", act: "a", label: "", em: ["200", "300", "400"], text: "And the price kept climbing: 200 million dollars, then 300, then 400." },
  { id: "donors", act: "a", label: "", em: ["donors", "in return"], text: "The White House says donors are paying, reportedly including Amazon, Apple, Google and Lockheed Martin. Critics ask what they get in return." },
  { id: "courts", act: "a", label: "", em: ["halted", "agreed"], text: "Then the courts. In March, a judge halted construction until Congress approved it. In August, an appeals court agreed." },
  { id: "scotus", act: "a", label: "", em: ["five to four", "whether it's legal", "Chief Justice"], text: "Then the Supreme Court let it continue, five to four, without ruling on whether it's legal. Even the Chief Justice dissented." },
  { id: "topping", act: "a", label: "", em: ["final steel beam"], text: "Last month, the final steel beam went up." },
  { id: "pro", act: "a", label: "", em: ["always change", "Truman"], text: "Supporters say presidents always change the White House. Truman gutted the entire house." },
  { id: "con", act: "a", label: "", em: ["before approval", "business before the government"], text: "Critics say this is different: torn down before approval, and paid for by companies with business before the government." },
  { id: "line", act: "a", label: "", em: ["tradition", "line crossed"], text: "So: tradition, or a line crossed?" },
  { id: "keep", act: "a", label: "", em: ["2029", "Keep", "tear it down"], text: "The real question: in 2029, a new president moves in. Keep it, or tear it down? Comment keep or tear." },
  { id: "next", act: "a", label: "", em: ["sinking", "Follow"], text: "Next: the San Francisco tower that's sinking. Follow for part two." },
];

export const SCRIPT: EpisodeScript = {
  id: "ep09",
  number: 9,
  title: "The White House Ballroom",
  look: "cinematic",
  beats,
  headlines: { a: { lead: "The White House", accent: "ballroom" } },
  hook: { lines: ["HE PROMISED NOT", "TO TOUCH IT"], until: 3.2, top: 300 },
  prompts: [
    { beat: "side", text: "Upgrade or vandalism?", from: 0.55, untilBeat: "lost" },
    { beat: "line", text: "Tradition, or a line crossed?", from: 0.2 },
    { beat: "keep", text: "KEEP or TEAR?", from: 0.55 },
  ],
  cta: "Follow for Part 2",
  cover: { lines: ["HE PROMISED NOT", "TO TOUCH IT"], beat: "hook", offset: 1.2, style: "hook" },
  endCard: false,
  inserts: [
    { kind: "photo", beat: "hook", from: 0, to: 1, src: "north-portico", layout: "full", move: "in", focus: [0.5, 0.45] },
    { kind: "quote", beat: "hook", from: 0.22, to: 1, text: "Near it, but not touching it.", by: "Donald Trump · 31 July 2025" },
    { kind: "flash", beat: "gone", text: "Gone.", atWord: "gone", tone: "red", dur: 0.7 },
    { kind: "flash", beat: "side", text: "Upgrade?", atWord: "Upgrade", tone: "blue", dur: 0.5 },
    { kind: "flash", beat: "side", text: "Vandalism?", atWord: "vandalism", tone: "red", dur: 0.5 },
    { kind: "number", beat: "size", from: 0.05, to: 0.55, value: 90000, suffix: " sq ft", label: "The new wing", accent: true },
    { kind: "number", beat: "size", from: 0.58, to: 1, value: 55000, suffix: " sq ft", label: "The mansion" },
    { kind: "flash", beat: "price", text: "$200M", atWord: "200", tone: "light", dur: 0.6 },
    { kind: "flash", beat: "price", text: "$300M", atWord: "300", tone: "yellow", dur: 0.6 },
    { kind: "flash", beat: "price", text: "$400M", atWord: "400", tone: "red", dur: 0.9 },
    { kind: "stamp", beat: "donors", from: 0.15, to: 0.75, text: "DONOR-FUNDED", sub: "REPORTEDLY AMAZON · APPLE · GOOGLE · LOCKHEED MARTIN" },
    { kind: "flash", beat: "donors", text: "In return?", atWord: "return", tone: "dark", dur: 0.7 },
    { kind: "chapter", beat: "courts", n: 2, title: "The courts", color: "blue" },
    { kind: "stamp", beat: "courts", from: 0.35, to: 0.7, text: "HALTED", sub: "FEDERAL JUDGE · MARCH 2026" },
    { kind: "stamp", beat: "courts", from: 0.72, to: 1, text: "UPHELD", sub: "APPEALS COURT · AUGUST 2026" },
    { kind: "stamp", beat: "scotus", from: 0.12, to: 0.75, text: "5–4 · CONTINUE", sub: "SUPREME COURT · 31 AUGUST 2026" },
    { kind: "flash", beat: "scotus", text: "Even the Chief Justice", atWord: "Chief", tone: "dark", dur: 0.9 },
    { kind: "flash", beat: "line", text: "Tradition?", atWord: "tradition", tone: "blue", dur: 0.5 },
    { kind: "flash", beat: "line", text: "Line crossed?", atWord: "line", tone: "red", dur: 0.6 },
    { kind: "photo", beat: "keep", from: 0, to: 1, src: "north-portico", layout: "full", move: "out", focus: [0.5, 0.45] },
    { kind: "chapter", beat: "next", n: 2, title: "Next: a sinking tower", color: "yellow", to: 1 },
  ],
  music: {
    style:
      "Instruments: low pulsing strings, deep synth bass, sparse piano, ticking percussion, heavy timpani hits. Tense political-thriller documentary score, restrained, never melodramatic. Key: D minor. Tempo around 92 BPM.",
    sections: [
      { from: "hook", to: "side", mood: "cold open: a ticking pulse, then a heavy hit on the demolition" },
      { from: "lost", to: "donors", mood: "steady tension, rising with each price jump" },
      { from: "courts", to: "topping", mood: "legal thriller: driving strings, hits on each ruling" },
      { from: "pro", to: "keep", mood: "balanced, questioning, holding on the debate" },
      { from: "next", mood: "a short upbeat sting for the series tease" },
    ],
    dips: ["side", "line"],
  },
  sfx: [],
};
