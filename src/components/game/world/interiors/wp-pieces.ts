import { CARE_PIECES } from "./wp-care";
import { CITY_PIECES } from "./wp-city";
import { COMMON, type Pieces } from "./wp-common";
import { MAKE_PIECES } from "./wp-make";
import { SHOW_PIECES } from "./wp-show";
import { TECH_PIECES } from "./wp-tech";

export const PIECES: Pieces = { ...COMMON, ...CITY_PIECES, ...TECH_PIECES, ...CARE_PIECES, ...MAKE_PIECES, ...SHOW_PIECES };
