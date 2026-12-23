# Bubu și ceata de Paște

A browser game about the Holy Week, for children. Bubu, a plush ladybug,
travels through the villages of Romania. Each chapter is a region and a day of
the Holy Week. In each village three children need help; every mission paints
a band of the region's Easter egg, and a new friend joins the group with a
skill that is kept until the end of the game.

| Chapter | Region | Day |
|---|---|---|
| 1 | Dobrogea | Palm Sunday |
| 2 | Muntenia | Holy Monday |
| 3 | Oltenia | Holy Tuesday |
| 4 | Banat | Holy Wednesday |
| 5 | Crișana | Holy Thursday |
| 6 | Maramureș | Holy Friday |
| 7 | Bucovina | Holy Saturday and the night of the Resurrection |
| 8 | Moldova | Easter Sunday |
| 9 | Transilvania | Bright Monday |

Every chapter has three missions, in any order, then a riddle solved by the
whole group and an egg that tells the story of the day. The chapters open one
after another. A finished mission can be played again, harder, for a golden egg.

## Running it

ES modules need a web server, any will do:

```sh
python3 serve.py            # http://localhost:8000
python3 serve.py 8000 0.0.0.0   # also for a phone in the same network
```

There is nothing to install or build.

## Addresses for testing

Nothing is saved with `?test` and `?from`.

| Address | What it does |
|---|---|
| `?test` | a list of everything, to start from anywhere |
| `?from=<mission>` | starts at a mission of `js/missions/index.js`, such as `hora`; with `%2B` at the end, the harder version |
| `?from=sat4` | the village of chapter 4; also `enigma4` (the riddle), `ou4` (the story egg), `sfarsit4` (the ending) |
| `?from=noapte`, `?from=final` | the night of the Resurrection, the dance at the end |
| `?perf` | frames a second, the time spent on one, the density of the drawing |
| `?debug` | exposes `window.easter` |

## How it is made

Plain HTML, CSS and JavaScript modules, a 2D canvas, no libraries. All the
pictures are painted in code, except Bubu; all the sounds and songs are
generated too. It is meant for old phones, tablets and laptops:

- there are two canvases: the scenery is painted once on the one behind, only
  the figures are drawn every frame;
- figures are painted beforehand into sprites, a few each frame, while the
  curtain is closed; only one scene is in memory;
- the density of the drawing goes down by itself on a slow device.

| Folder | What is in it |
|---|---|
| `js/core` | the stage, the loop, the pointer, sprites |
| `js/art` | the paintings |
| `js/audio` | instruments, songs, effects |
| `js/scenes` | the title, the villages, the riddles, the story egg, the feasts |
| `js/missions` | the missions |
| `js/game` | the texts of the story and the saved progress |
| `js/ui` | cards, talks, buttons |

© 2026 Lumea lui Bubu · prof. ing. Robert Ștefan
