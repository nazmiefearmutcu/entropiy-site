# entropiy.tech

Static showcase for FlowMap, ShowMe, Panoptes, Awareness and Prizma, served by GitHub Pages. No build step: edit the files and push.

- `index.html`: Turkish copy in the elements, English in `data-en` / `data-en-alt`.
- `main.css`: layout and the scroll scenes. Each `.stage` is pinned while its camera, pictures and captions move. Camera points are the inline `--d…` (wide) and `--m…` (tall) values: `x`/`y` is the point of the picture held at the centre, `z` the zoom.
- `site.js`: language switch, header marker, and the scenes: it plays them on the way down and folds the played part away on the way up, so nothing runs backwards.
- `assets/shots/`: product screenshots, 2880×1800 plus a 1440 px `-s` copy.
- `scripts/entropy.py`: renders the hero picture, a 40×40×40 lattice cut to a sphere whose points diffuse further the later they are in time.
