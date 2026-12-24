# Bubu și ceata de Paște

**A browser game for children about the Holy Week, set in the villages of Romania.**

Bubu, a plush ladybug, travels through nine regions, one for each day from Palm Sunday to Bright Monday. In every
village three children need help. Each mission paints a band of the region's Easter egg and brings a new friend into the
group. The game is in Romanian.

![The title screen: Bubu with four children in folk costumes](docs/title.jpg)

| | |
|---|---|
| ![A village in Bucovina, with a painted church and three children to help](docs/village.jpg) | ![The night of the Resurrection: children with candles in front of the church](docs/night.jpg) |

## Highlights

- **Nine regions, 27 missions.** Boats among the reeds, pottery, egg painting, a wooden toaca, a round dance and more.
- **The story of each day**, told on a painted egg that the child turns.
- **Friends with skills.** Every child who joins the group keeps a skill, used in the riddle that ends each chapter.
- **Worth playing again.** A finished mission can be played again, harder, for a golden egg.
- **Painted and played in code.** Apart from Bubu, every picture, sound and song is made by the game itself.
- **Works on phones, tablets and laptops**, and draws less by itself on a slow device.
- **Private.** No accounts, no tracking and no outside requests; progress stays in the browser.

## Getting started

You need Python 3, only to serve the files. There is nothing to install or build.

```sh
git clone https://github.com/rstefan1/bubu-easter.git
cd bubu-easter
python3 serve.py
```

Open <http://localhost:8000>. To play on a phone or tablet in the same network, run `python3 serve.py 8000 0.0.0.0`
and open `http://<your computer's address>:8000` on it.

Play with a finger or the mouse.

## The chapters

| | Region | Day |
|--:|---|---|
| 1 | Dobrogea | Palm Sunday |
| 2 | Muntenia | Holy Monday |
| 3 | Oltenia | Holy Tuesday |
| 4 | Banat | Holy Wednesday |
| 5 | Crișana | Holy Thursday |
| 6 | Maramureș | Holy Friday |
| 7 | Bucovina | Holy Saturday and the night of the Resurrection |
| 8 | Moldova | Easter Sunday |
| 9 | Transilvania | Bright Monday |

The chapters open one after another. Each has three missions, in any order, then a riddle solved by the whole group and
the egg that tells the story of the day.

## Project structure

```text
index.html, css/   the page and its style
js/main.js         starts the game and leads from one scene to the next
js/core/           the stage, the loop, the pointer, sprites
js/art/            the paintings
js/audio/          instruments, songs, effects
js/scenes/         the title, the villages, the riddles, the story egg, the feasts
js/missions/       the missions, listed in index.js
js/game/           the texts of the story and the saved progress
js/ui/             cards, talks, buttons
assets/            Bubu and the font
```

## Development

There is nothing to compile: edit a file and reload the page. These addresses help with testing; nothing is saved with
`?test` or `?from`.

| Address | Effect |
|---|---|
| `?test` | a list of everything, to start from anywhere |
| `?from=hora` | starts at a mission of `js/missions/index.js`; with `%2B` at the end, the harder version |
| `?from=sat4` | the village of chapter 4; also `enigma4` (the riddle), `ou4` (the story egg), `sfarsit4` (the ending) |
| `?from=noapte`, `?from=final` | the night of the Resurrection, the dance at the end |
| `?perf` | shows the frame rate, the time spent on a frame and the density of the drawing |
| `?debug` | exposes the game as `window.easter` |

### Made for old devices

- There are two canvases: the scenery is painted once on the one behind, and only the figures are drawn every frame.
- Figures are painted beforehand into sprites, a few each frame, while the curtain is closed. Only one scene is in memory.
- The density of the drawing goes down by itself on a slow device.

## License

- **Code**, including the drawings and sound effects it makes: [MIT](LICENSE).
- **Pictures, music and texts:** [CC BY-NC-ND 4.0](LICENSE-CONTENT.txt). They may be shared with attribution, but not
  sold or published in a modified form.
- **Not covered:** the likeness of Bubu, which is based on a commercially sold plush toy; the
  traditional melody of the troparion "Hristos a înviat"; and the
  Baloo 2 font, which has [its own license](assets/fonts/OFL.txt).

Created by Robert Ștefan.
