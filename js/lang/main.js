// Drifter - the words of the main window, in the language of Steam.
import { calm } from '../common.js';
import { words } from './pick.js';
import * as english from './en/main.js';
import * as turkish from './tr/main.js';

export const L = calm(words({ english, turkish }));
