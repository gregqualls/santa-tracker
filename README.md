# Santa Tracker

A bright, silent, ad-free Santa tracker for your front window. Project it onto a screen, and children outside can see where Santa is, how long until he reaches **your** town, and when to be in bed.

![Santa's sleigh flying over a snowy town, split across three window panes](docs/preview.jpg)

It runs on a computer in your home. There are no accounts, no adverts and nothing to install except [Node.js](https://nodejs.org) (version 16 or newer).

## Start it

1. [Download the ZIP](https://github.com/gregqualls/santa-tracker/archive/refs/heads/main.zip) and unzip it.
2. On Windows, double-click `Start Santa Tracker.bat`. On a Mac or Linux, run `node server.js`.
3. It prints an address such as `http://192.168.0.20:2412`. Open that in the browser on your projector, TV or tablet, on the same Wi-Fi.
4. Press OK (or click) once for full screen.

If Windows asks whether Node.js may use your network, say yes for the kind of network you are on.

## Make it yours

Open the same address with `/setup` on the end, on your phone. You can:

- change the town, timezone, bedtime and the time Santa lands
- move and stretch the picture to fit your window
- flip the picture, if your projector does not do that itself

The projector updates by itself within a few seconds. Everything is saved in `settings.json`.

The picture is always split into three columns, so window bars never cut through a word. It works on a plain window too.

## What it shows

| When (your local time) | On screen |
| --- | --- |
| Before Santa sets off | Sleeps until Christmas, and busy elves |
| Christmas Eve | The live map, presents delivered, stockings and mince pies |
| From bedtime | Time for bed! Santa only stops if you are asleep |
| When he could arrive | Santa is close! |
| Landing time | Santa is here! |
| Until 6am | Santa has been, back to sleep |
| Christmas Day and Boxing Day | Happy Christmas, and a thank-you for the mince pie |

Santa reaches each place just after midnight, its own local time.

## Keeping the projector awake

The page plays a hidden, silent video, because most devices stay on during video. Some projectors have their own sleep timer as well, so turn that off in the projector's settings.

## Try another time

Add these to the address:

- `?at=2026-12-24T23:50Z` pretends it is that time (the Z means UTC)
- `?preview` draws a window frame over the picture
- `?scene=here` holds one scene: `map`, `fly`, `treats`, `bedsoon`, `bed`, `asleep`, `close`, `here`, `shh`, `been`, `back`, `merry`, `thanks`, `sleeps` or `workshop`

Run `node test.js` to check Santa's route.

## Good to know

Anyone on your home network can open the setup page. Do not put this server on the open internet.

MIT licence: copy it, change it, share it.
