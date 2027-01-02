// Drifter - picks the words of Steam's language. What a translation lacks stays English.
import { SPOKEN } from '../common.js';

const group = (v) => v && typeof v === 'object' && !Array.isArray(v);
function over(en, own) {
  if (own === undefined) return en;
  if (!group(en) || !group(own)) return own;
  const all = { ...en };
  for (const k in own) all[k] = over(en[k], own[k]);
  return all;
}
// said: the same file of every language. How to add one: js/lang/README.md
export const words = (said, part = 'default') => over(said.english[part], said[SPOKEN][part]);
