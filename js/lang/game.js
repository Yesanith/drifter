// Drifter - the words of a game's page, in the language of Steam.
import { calm } from '../common.js';
import { words } from './pick.js';
import * as english from './en/game.js';
import * as turkish from './tr/game.js';

export const G = calm(words({ english, turkish }));
