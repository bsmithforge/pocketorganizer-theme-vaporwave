<p align="center">
  <img src="docs/banner.png" alt="Sunset Grid, a theme for PocketOrganizer: a window with a pink and blue title bar in front of a striped sun, a pink grid running to the horizon and palm trees" width="100%">
</p>

<p align="center">
  <a href="https://github.com/bsmithforge/PocketOrganizer"><img src="https://img.shields.io/badge/for-PocketOrganizer-ff71ce?style=flat-square" alt="For PocketOrganizer"></a>
  <img src="https://img.shields.io/badge/status-new-01cdfe?style=flat-square" alt="Status: new">
  <img src="https://img.shields.io/badge/looks-day%20and%20night-b967ff?style=flat-square" alt="Looks: day and night">
  <img src="https://img.shields.io/badge/JavaScript-none-05ffa1?style=flat-square" alt="No JavaScript">
</p>

# Sunset Grid

**Keep track of your things at the end of a long summer day.**

A theme that makes [PocketOrganizer](https://github.com/bsmithforge/PocketOrganizer) look like an old computer at sunset: neon pink and cyan, windows with title bars, chrome letters, a grid that runs to the horizon, palm trees, and soft electric piano notes.

<img src="docs/home.png" alt="The home screen at night: four windows with pink headings on deep purple, a glowing grid at the bottom, and a small sunset with palm trees below the menu" width="100%">

## Use it

PocketOrganizer looks for themes in the folder `themes` of its data folder.

```sh
git clone https://github.com/bsmithforge/pocketorganizer-theme-vaporwave
docker compose cp pocketorganizer-theme-vaporwave pocketorganizer:/data/themes/sunset-grid
```

Where the data folder is on your own disk, clone it straight into `data/themes/sunset-grid`. Then reload the page and choose **Sunset Grid** in the menu with light and dark. Its sounds can be turned off in the same menu.

If something can't be used any more, add `?plain` to the address to see the page without the theme, and [tell us about it](https://github.com/bsmithforge/pocketorganizer-theme-vaporwave/issues).

## By day and by night

It follows the choice of light or dark in the same menu. By day it is pastel, by night it is neon.

<img src="docs/day.png" alt="A list of animals by day: pale pink and lilac, with a table in a white window and the main button in magenta" width="100%">

<p>
  <img src="docs/phone-night.png" alt="An entry on a phone at night, with fields, a switch that is on and tags" width="49%">
  <img src="docs/phone-day.png" alt="The menu on a phone by day, with a pastel sunset and palm trees at its bottom" width="49%">
</p>

Signing in happens in front of the whole sunset:

<img src="docs/sign-in.png" alt="The sign-in page: a window in front of a big striped sun, between hills, palm trees and a pink grid" width="100%">

## How it behaves

- **Windows** have a title bar, like on an old computer. Its button closes the window.
- **Long texts** stay in an ordinary font, because they are read for a long time. Only the interface uses the rounded neon font.
- **The focus** is a clear line in a colour that nothing else has: yellow by night, blue by day.
- **Words stay readable.** Every colour was measured against what it lies on: at least 4.5 to 1 for text, and 3 to 1 for the edges of fields, switches and the focus.
- **On a phone**, the small sunset at the bottom of the menu gives way when the menu needs the room.
- **From right to left**, everything turns around, title bars too.
- **Movement** is only the sign-in window drifting into place. For people who ask for less movement, nothing moves.
- **The colour in the settings** of PocketOrganizer has no effect, because the theme brings its own.

<img src="docs/window.png" alt="The window for inviting someone at night: a title bar from pink to cyan, choices with round marks, and a pink button" width="100%">

## What is here

| | |
|---|---|
| `theme.json` | Its name, that it has a day and a night look, and which sound belongs to which moment |
| `theme.css` | The whole look, in the order that its first lines say |
| `fonts/` | Three fonts, each with its licence |
| `pictures/` | The sunset by day and by night, and the floor of grid lines behind the screens |
| `sounds/` | Seven short notes, one for each moment that PocketOrganizer has a sound for |
| `tools/` | The scripts that draw the pictures and make the sounds. Run them with `node tools/pictures.mjs` and `node tools/sounds.mjs` |
| `docs/` | The pictures on this page, and `art.html`, which draws the banner with the theme itself |

## What comes next

- [x] Colours by day and by night, fonts, and the sunset
- [x] Windows: panels, title bars, menus and the side menu
- [x] Buttons, fields, switches and lists
- [x] Sounds for every moment
- [x] A check of every screen by keyboard, on a phone, from right to left, and with reduced motion
- [ ] A window that looks the same whatever comes first in it, once the parts of a window have names of their own (see below)

## Good to know for whoever changes it

- The title bar is the title of the window, pulled out to its edges. That works because PocketOrganizer puts the title first and gives every window the same room inside.
- Fields that look like plain text until they are pointed at, as in the list of fields of a type, have the same name as other fields. So the theme leaves the edges and colours of fields to PocketOrganizer, which already takes them from the theme's colours.

## Credits

Everything in this folder except the fonts was made for this theme: the styles, the pictures, which are drawn from shapes by `tools/pictures.mjs`, and the sounds, which are made from sine waves by `tools/sounds.mjs`. They are under the MIT license in [LICENSE](LICENSE).

The fonts come from the [Google Fonts repository](https://github.com/google/fonts) and are under the [SIL Open Font License](https://openfontlicense.org):

- **Tilt Neon** by Andy Clymer, [licence](fonts/tilt-neon-OFL.txt). For the interface. The font can lean in any direction; this is only its upright form, cut out with fontTools so that it is smaller. Nothing else is changed.
- **Tektur** by Adam Jagosz, [licence](fonts/tektur-OFL.txt). For titles. Unchanged, only packed as woff2.
- **VT323** by Peter Hull, [licence](fonts/vt323-OFL.txt). For code. Unchanged, only packed as woff2.
