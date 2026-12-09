# RukiRuki ❄️ (˶ᵔ ᵕ ᵔ˶)

ruki scripts BWAHAHAHAHHA. one loader for every game ruki has a script for, rukitranslate, n the rukiruki bot

site: https://nilaura.github.io/RukiRuki/ · discord: https://discord.com/invite/XjuznVzQ6p

## rukiloader (use this one)

```lua
loadstring(game:HttpGet("https://raw.githubusercontent.com/nilaura/RukiRuki/main/RukiLoader.luau"))()
```

- it checks what game ur in (every place in that game counts) n loads the script for it by itself
- if ruki doesnt have one for that game yet it tells u n lets u use rukitranslate instead
- if a script is patched or getting fixed it tells u before loading anything
- the game list lives in `games.json`, so new games show up without anyone changing their loadstring

## rukitranslate

snowy chat translator for roblox w bankai rukia everywhere ♡ works in every game

```lua
loadstring(game:HttpGet("https://raw.githubusercontent.com/nilaura/RukiRuki/main/RukiTranslate.luau"))()
```

## whats in here

- `RukiLoader.luau` - the loader
- `RukiTranslate.luau` - the translator
- `games.json` - every script the loader knows + if its working, updating, testing or patched
- `showcases.json` - the showcase vids on the site
- `changelogs/` - what changed every update
- `examples/script-card.txt` - the card for adding a script to the loader
- `media/` - pics of what each script does (the bot puts them here)
- `docs/` - the website
- `manifest.json` - tells rukitranslate what art to grab from here
- `icons/` - menu icon + the lil snow spirit that hops when it loads
- `gifs/bankai_bg/` - the bankai gif behind the menu (37 frames)
- `gifs/bankai_splash/` - the gif on the load splash + translator tab (38 frames)
- `gifs/shirayuki_info/` - sode no shirayuki gif on the info tab (22 frames)
- `audios/` - the icy chimes for when the menu / cmd bar opens n closes + the lil click n toggle sounds

## adding a game to the loader

fill in a card like `examples/script-card.txt`, then any of these:

- **discord:** `/owner game push`, attach the card (+ up to 4 pics of what it does)
- **the site:** click the lil ❄ at the very bottom, put in ur key from `/owner sitekey`, paste the card
- **by hand:** edit `games.json` here (copy an entry thats already there), the bot picks it up in a few min

statuses: `/owner game status` or the site · working 🟢 updating 🟡 testing 🔵 patched 🔴

showcases: `/owner showcase add` w youtube links (as many as u want at once) or the site

## how the art loads

- if ur exec has `getcustomasset` it downloads everything from here once, saves it in `workspace/RukiTranslate/assets` and uses the hq stuff
- if it doesnt, it just uses the roblox versions instead (still rukia, just no gif + lower quality)
- if github is down it uses whatever it cached last time

## changing stuff

- **new gif:** split it into frames named `01.jpg`, `02.jpg`… put them in a folder in `gifs/`, then change `dir`, `count` and `fps` in `manifest.json`
- **new icon / sound:** just replace the file w the same name
- **always** bump `"version"` in `manifest.json` after u change anything, otherwise ppl keep their old cached files
- the branch has to be called `main` or the links break

## credits

flusterchan , 6c0q ♡ [discord](https://discord.com/invite/XjuznVzQ6p)
