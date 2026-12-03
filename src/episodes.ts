// Registry of episodes. scripts/new-episode.mjs adds new ones above the marker.
import type { EpisodeDef } from "./shared/types";
import { EP01 } from "./ep01";
import { EP02 } from "./ep02";
import { EP03 } from "./ep03";
import { EP04 } from "./ep04";
import { EP05 } from "./ep05";
import { EP06 } from "./ep06";
import { EP07 } from "./ep07";
import { EP09 } from "./ep09";
// @new-episode-import

export const EPISODES: EpisodeDef[] = [
  EP01,
  EP02,
  EP03,
  EP04,
  EP05,
  EP06,
  EP07,
  EP09,
  // @new-episode-entry
];
