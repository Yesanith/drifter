<div align="center">

![Drifter, a Steam theme for Millennium](images/header.png)

**A dark, sharp Steam theme with its own layouts and one accent colour.**

[![Downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fsteambrew.app%2Fapi%2Fv2%2Fdetails%2FVx5KYOYKfRftK8Upxsfr&query=%24.data.download&label=downloads&style=flat-square&labelColor=0A0A0A&color=C6F432)](https://steambrew.app/theme?id=Vx5KYOYKfRftK8Upxsfr)
[![Version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FYesanith%2Fdrifter%2Fmain%2Fskin.json&query=%24.version&label=version&style=flat-square&labelColor=0A0A0A&color=C6F432)](https://github.com/Yesanith/drifter/commits/main)

[Install](#install) · [Help](#help-and-feedback) · [Known issues](#known-issues) · [Screenshots](#whats-different) · [Options](#make-it-yours) · [Translate](js/lang/README.md)

</div>

![Library home](images/home.jpg)

## Install

1. Install [Millennium](https://steambrew.app).
2. Open [Drifter's page](https://steambrew.app/theme?id=Vx5KYOYKfRftK8Upxsfr) in the theme library and install it.
3. In Millennium's settings, open **Themes** and choose **Drifter**. Reload Steam if it asks.

> [!NOTE]
> Drifter is ready to use and still in progress. See [what's missing](#whats-missing) and the [known issues](#known-issues).

## Help and feedback

Questions or ideas? Discuss Drifter in the **theme-support** topic on the official [Millennium Discord server](https://steambrew.app/discord).

Found a bug that isn't listed below? [Open an issue](https://github.com/Yesanith/drifter/issues/new/choose) and add a screenshot if you can.

What changed in each version is in the [changelog](CHANGELOG.md).

## Known issues

- **Steam updates** can break parts of the theme until Drifter is updated. Most layouts step aside and show Steam's own when that happens.
- **Controller overlay:** the main menu covers your game with a solid dark blue. The overlay hasn't been tested with a real controller yet, so reports are welcome.
- **Extendium with SteamDB:** store pages had overlapping buttons. This should be fixed since 0.7.0, but isn't confirmed yet ([#1](https://github.com/Yesanith/drifter/issues/1)).

## What's different

Most themes recolour Steam. Drifter also moves things around.

### Library home

Your last game with a play button, the ones before it, your hours, friends who are playing, and the news. **View all** opens a News page of its own.

### Game pages

The whole header picture, one bar to play, and then news, friends and your hours. Achievements, screenshots, DLC, Workshop, trading cards, notes and game info are tiles that open in place.

Prefer the old pages? Both have a **Classic** setting, and the home can go back to Steam's own.

![Game page](images/game.jpg)

### In-game overlay

Press Shift+Tab for a big clock, how long you've been playing, and every tool as a tile. Open tools light up, and your game stays in view.

![In-game overlay](images/overlay.jpg)

### Collections

Filter by installed, never played, or what your friends are playing. Jump to a letter on the right, and point at a cover to see your hours and play.

![Collection](images/collection.jpg)

### Notifications

Pop-ups use game art or your friend's picture. The bell menu has three columns: games from your wishlist that are on sale, people, and Steam.

![Notifications](images/notifications.jpg)

### And the rest

| Chat | Downloads |
| :---: | :---: |
| ![Chat](images/chat.jpg) | ![Downloads](images/downloads.jpg) |
| Tabs on top, your friend's picture and current game beside the messages | Speed, disk use and progress in one panel |
| **Game properties** | **Small Mode** |
| ![Game properties](images/properties.jpg) | ![Small Mode](images/small-mode.jpg) |
| A page for every tab, and a DLC list you can search | Type a few letters, press Enter, play. Turn it on with **View > Small Mode** |

The top bar, recordings, the server browser, settings and menus are redesigned too. The store and Big Picture share the same colours and type.

## Make it yours

Press the sliders button in the top bar to open Drifter's settings. They open over any page, the store too:

![Drifter's settings](images/options.jpg)

- **Look:** accent colour, monospace labels, round avatars, less motion, top bar buttons
- **Library:** new or classic home and game pages, header picture, list size and icons, news, games that aren't installed
- **Store:** broadcasts, footer, blurring mature images
- **Privacy:** show, blur or hide your wallet balance
- **Colours:** every colour of the theme

Colours change at once. For the other options, press **Reload** when you're done.

**Languages:** English and Turkish, following Steam's language. Want yours? [Help translate Drifter](js/lang/README.md).

**Matching plugins:** HLTB for Steam, Size on Disk and Easy SteamGrid.

## What's missing

These already use Drifter's colours and type, but still have Steam's layout:

- Big Picture and the controller overlay
- The collections overview
- The Workshop and Shortcut tabs in a game's properties

Also on the list:

- **Store:** new designs for game pages and search
- **Sign-in window:** it still looks like Steam's own
- **Languages:** Drifter's own text is only in English and Turkish ([you can help](js/lang/README.md))

## License

[MIT](LICENSE). The JetBrains Mono font in `fonts/` has its own [Open Font License](fonts/OFL.txt). Drifter is a fan project and isn't affiliated with Valve or Millennium. Game art in the screenshots belongs to its owners. Names and messages in the chat and notification pictures are made up.
