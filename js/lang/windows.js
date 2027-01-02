// Drifter - the words of windows of their own, in the language of Steam.
import { calm } from '../common.js';
import { words } from './pick.js';
import * as english from './en/windows.js';
import * as turkish from './tr/windows.js';

export const S = calm(words({ english, turkish }));
export const C = calm(words({ english, turkish }, 'chat'));
export const many = words({ english, turkish }, 'many');
