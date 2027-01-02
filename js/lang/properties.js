// Drifter - the words of a game's properties, in the language of Steam.
import { PLAIN, calm, locale } from '../common.js';
import { words } from './pick.js';
import * as english from './en/properties.js';
import * as turkish from './tr/properties.js';

export const T = calm(words({ english, turkish }));
if (PLAIN) T.verCount = T.verCount.toLocaleLowerCase(locale);
Object.assign(T, words({ english, turkish }, 'joined')(T));
