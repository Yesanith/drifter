# Translating Drifter

Drifter writes some texts of its own: the home page, game pages, pop-ups, its settings. They are all in this folder, one folder for each language. Everything else you see in Steam comes from Steam and is already translated.

You don't need to know how to code. You only change the text between quotes.

| Folder | Language |
| :--- | :--- |
| [`en`](en) | English, the original |
| [`tr`](tr) | Turkish |

## Fix a text

1. Open the file in your language's folder, press the pencil at the top right, and change the text.
2. Press **Commit changes** and send it as a pull request. GitHub makes a copy for you on the way.

Rather not? [Open an issue](https://github.com/Yesanith/drifter/issues) with the old text and the new one.

## Add a language

1. Copy the `en` folder and name it after your language: `de`, `fr`, `pt-br`.
2. Translate the files. Start with `main.js` and `game.js`, which people see most.
3. Send a pull request with your folder. Say which language it is, and that it still has to be [switched on](#switch-a-language-on) if you didn't do that part.

You don't have to finish everything. **Delete a line you haven't translated** and Drifter shows the English text there. Keep all six files, even if one has nothing in it but `export default {};`.

GitHub looks over your pull request by itself and tells you if a name was changed by accident or a quote is missing.

| File | What's in it |
| :--- | :--- |
| `main.js` | Library home, top bar, downloads, collections, news |
| `game.js` | A game's page |
| `windows.js` | Bell menu, pop-ups, recordings, game servers, Small Mode, chat, the DLC list |
| `properties.js` | A game's properties |
| `settings.js` | Drifter's settings |
| `overlay.js` | The names of the tools in the in-game overlay |

## How a line works

```js
installed: 'INSTALLED',
```

The part before the colon is the name Drifter looks for. **Leave it as it is** and change only the text in quotes:

```js
installed: 'YÜKLÜ',
```

**An apostrophe in the text:** put the text in double quotes, like `"What's new"`.

**A number or a name in the text:** it comes in through the letter in brackets. Put the letter where your language needs it, and keep the `+` signs and the spaces inside the quotes:

```js
updated: (t) => 'Updated ' + t,        // English
updated: (t) => 'Güncellendi: ' + t,   // Turkish
```

**One or many:** `n === 1 ? 'DAY' : 'DAYS'` means "if the number is 1, the first text, otherwise the second". Languages with more forms than that can have them. Write the forms in a comment if you don't know how to put them in code, and it will be added for you.

**Signs to keep:** `→`, `↓`, `↑` and the `_` at the end of a text, which is drawn as a cursor.

## Good to know

- **Capitals:** keep a text in capitals if the English one is. Drifter turns them into normal letters itself when **Mono labels** is off.
- **Length:** buttons and labels have little room, so stay close to the length of the English text and pick a shorter word if you can.
- **Steam's words:** use the word Steam uses in your language, for example for *Workshop* or *Achievements*.
- **Tone:** short and friendly, the way you'd say it to a friend.

### `settings.js`

The English names of the options and colours are not in this folder. They are in [`skin.json`](../../skin.json) and [`css/colors.css`](../../css/colors.css). Use [`tr/settings.js`](tr/settings.js) as your example. The English name stays in front, because Millennium saves your choices under it:

```js
'Round avatars': ['Yuvarlak avatarlar', 'Temanın kare avatarları yerine yuvarlak avatarlar.'],
```

The first text is the name, the second is the description.

### `overlay.js`

Each tool has a name, and some have a shorter one for small screens:

```js
Achievements: ['ACHIEVEMENTS', 'ACHIEV.'],
```

### The end of `windows.js` and `properties.js`

- `many` puts a number before *items*, *clips* or *shots*. The English one cuts the last letter off when the number is 1. If your language doesn't do that, copy the one in [`tr/windows.js`](tr/windows.js).
- `joined` puts a few texts together, such as *FREE ON C:*. Change the order if your language needs another one.

## Switch a language on

This part is code. Leave it out of your pull request if you like, and it will be done for you. For German:

1. [`js/common.js`](../common.js): add Steam's name for the language to `LOCALES`, with the code for its dates: `german: 'de-DE'`. Steam's names are in [this list](https://partner.steamgames.com/doc/store/localization/languages), under *API language code*.
2. The six files beside this one (`main.js`, `game.js`, `windows.js`, `properties.js`, `settings.js`, `overlay.js`): import the new file, and add the language wherever it says `{ english, turkish }`:

   ```js
   import * as german from './de/main.js';

   export const L = calm(words({ english, turkish, german }));
   ```

3. [`skin.json`](../../skin.json) and [`js/surfaces.js`](../surfaces.js): add the new files beside the lines with `js/lang/tr` and `../lang/tr`, so they load early.

To try it, put the changed files in Drifter's folder on your computer, set Steam to the language, and restart Steam.
