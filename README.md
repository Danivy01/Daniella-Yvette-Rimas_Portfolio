# Daniella Yvette Rimas Portfolio

Live site: https://daniella-yvette-rimas.netlify.app/

## Updating the site

All text and links are in `content.json`. Edit that file and push. Netlify rebuilds `index.html` from it.

- **New job:** add an entry at the top of `experience`. The first job gets the yellow highlight. Use `points` for a simple list, or `work` to group points by system.
- **New project:** put the picture in `assets/projects/` (1200 x 720 works best) and add an entry to `projects`. `image` and `links` are optional.
- **New certificate:** add an entry to `certifications`. `url` is optional.
- **About me:** edit `about`. In `text`, `**words**` makes bold text and `[words](#projects)` makes a link. `photo` needs a picture with a see-through background, about 1050 x 1000, with the head near the top and centered.
- **New tool:** add it to a group in `stack`, with `icon` (a file name in `assets/icons/`, without `.svg`) or `letters`.

To see changes on your computer, run `node build.mjs` and open `index.html`.

## Files

- `content.json`: all text and links
- `build.mjs`: turns the content into `index.html`
- `css/site.css`: the design
- `cyclistance-app.html`, `cyclistance-website.html`, `getgo.html`, `lasac-website.html`: older project pages, still online because the resume links to them. They use `css/style.css` and `index.js`.
