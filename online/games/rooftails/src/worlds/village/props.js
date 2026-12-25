// All 39 pieces of furniture of the village, one builder per kind. Sizes come from KINDS in core/tables.js.
import * as tiny from './props/tiny.js';
import * as small from './props/small.js';
import * as medium from './props/medium.js';
import * as large from './props/large.js';

export default { ...tiny, ...small, ...medium, ...large };
