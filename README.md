# RukiRuki ❄️ (˶ᵔ ᵕ ᵔ˶)

rukitranslate and other ruki scrippts BWAHAHAHAHHA

rukitranslate - snowy chat translator for roblox w bankai rukia everywhere ♡

## load it

```lua
loadstring(game:HttpGet("https://raw.githubusercontent.com/nilaura/RukiRuki/main/RukiTranslate.luau"))()
```

## whats in here

- `RukiTranslate.luau` - the script itself
- `manifest.json` - tells the script what art to grab from here
- `icons/` - menu icon + the lil snow spirit that hops when it loads
- `gifs/bankai_bg/` - the bankai gif behind the menu (37 frames)
- `gifs/bankai_splash/` - the gif on the load splash + translator tab (38 frames)
- `gifs/shirayuki_info/` - sode no shirayuki gif on the info tab (22 frames)
- `audios/` - the icy chimes for when the menu / cmd bar opens n closes + the lil click n toggle sounds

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
