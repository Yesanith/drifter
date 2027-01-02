// Drifter - the words of the in-game overlay, in the language of Steam.
import { calm } from '../common.js';
import { words } from './pick.js';
import * as english from './en/overlay.js';
import * as turkish from './tr/overlay.js';

// a language that is not in this folder gets Steam's own words (js/surfaces/overlay.js)
export const NAMES = calm(words({ english, turkish }));
