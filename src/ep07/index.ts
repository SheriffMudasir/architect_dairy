import type { EpisodeDef } from "../shared/types";
import { SCRIPT } from "./script";
import { camAt, worldAt } from "./world";

export const EP07: EpisodeDef = { ...SCRIPT, compositionId: "Ep07IsFashionDesign", worldAt, camAt };
