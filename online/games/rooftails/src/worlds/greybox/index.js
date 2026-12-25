// Test world without art. Not offered in the lobby.
import { definePack } from '../pack.js';
import layout from './layout.js';
import look from './look.js';
import theme from './theme.js';

export default definePack({ id: 'greybox', title: 'Greybox', layout, look, theme });
