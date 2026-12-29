# Rev Rivals

A mostly idle 3D street racing game where you run the garage. Build the cars, train the drivers, send them out to race, and work your way from a Kei Hatch to the City Club.

Runs in the browser on phone and PC.

## Play
https://kinlayaus-sys.github.io/rev-rivals/

Your save lives in the browser you play in, so it doesn't move between devices or addresses.

## Run it yourself
There's nothing to build. Serve the folder with any web server and open it, for example:

    python -m http.server

Then go to http://localhost:8000. It needs the internet for three.js and the font.

| File | What's in it |
|---|---|
| `index.html` | Page layout and styles |
| `core.js` | Cars, rivals, tracks, race simulation |
| `parts.js` | What fits each car, and the rare parts |
| `idle.js` | Auto, training, time away, events |
| `act2.js` | The club, starting fresh, who drives which car |
| `crew.js`, `spon.js`, `lines.js` | Drivers, sponsors, racing lines |
| `home.js`, `ui.js` | Screens |
| `cheats.js` | Spoilers |
| `g3/` | 3D cars, tracks and cameras (three.js) |
