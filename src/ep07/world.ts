// Episode 7 has no 3D: every beat is a clip, a photo, a poster or an illustration.
import { makeCamAt } from "../shared/camera";
import { Timeline } from "../shared/timeline";
import { World } from "../shared/types";

export const camAt = makeCamAt({});
export const worldAt = (_tl: Timeline, _t: number): World => ({ items: [], tags: [] });
