# Bubu și ceata de Paște

A browser game about the Holy Week, for children. Bubu, a plush ladybug,
travels through the villages of Romania. Each chapter is a region and a day of
the Holy Week. In each village three children need help; every mission paints
a band of the region's Easter egg, and a new friend joins the group with a
skill that is kept until the end of the game.

The first chapter is ready: Dobrogea, on Palm Sunday.

## Running it

ES modules need a web server, any will do:

```sh
python3 serve.py            # http://localhost:8000
python3 serve.py 8000 0.0.0.0   # also for a phone in the same network
```

There is nothing to install or build.

## Addresses for testing

Nothing is saved with the first two.

| Address | What it does |
|---|---|
| `?test` | a list of everything, to start from anywhere |
| `?from=<place>` | starts at `willow`, `wreaths`, `hide` (with `%2B` at the end, the harder version), `sat`, `enigma`, `ou` or `sfarsit` |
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
| `js/scenes` | the title, the village, the riddle, the story egg |
| `js/missions` | the missions |
| `js/game` | the texts of the story and the saved progress |
| `js/ui` | cards, talks, buttons |

© 2026 Lumea lui Bubu · prof. ing. Robert Ștefan
