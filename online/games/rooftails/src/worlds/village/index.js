// World 2: Stonebell Village. A terraced mountain village at golden hour.
import { definePack } from '../pack.js';
import layout from './layout.js';
import look from './look.js';
import theme from './theme.js';
import props from './props.js';
import { fixtures, moving, scene, shutter } from './scene.js';

export default definePack({ id: 'village', title: 'Stonebell Village', layout, look, theme, props, fixtures, scene, shutter, moving });
