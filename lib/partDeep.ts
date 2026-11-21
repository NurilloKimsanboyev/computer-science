import type { Deep, DeepMap } from "./partDeepTypes";
import { deep1 } from "./partDeep1";
import { deep2 } from "./partDeep2";
import { deep3 } from "./partDeep3";

export type { Deep };
const all: DeepMap = { ...deep1, ...deep2, ...deep3 };
export const deepFor = (slug: string, name: string): Deep | undefined => all[`${slug}:${name}`];
