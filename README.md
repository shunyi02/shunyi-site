# Ng Shun Yi · Personal site

A personal website told as an old black and white film: a projector starts, the hall goes dark, and scrolling runs
the film. No build step and no dependencies. Plain HTML, CSS and JavaScript.

## Structure

```
index.html             Home: the film, with the readable text after each scene
products.html          Every product with its film poster
404.html               Not-found page
assets/site.css        Shared styles
assets/cinema.js       The film: opening, hall, scenes, captions and projector sound
assets/tour.js         The play button that walks through the whole page
assets/film/           The pictures (WebP)
  hall-off, hall-on      The hall with the wall lamps, and lit by the screen
  proj-off, proj-0..9    The projector, one fifth of a turn of its reels
  work/ awards/ lobby-walk/ desk/   Numbered frames, one folder for each scene
  poster-*.webp          The six product posters
  share.jpg              The picture shown when the site is shared as a link
assets/icons.svg       All icons
assets/contact.js      Email buttons (the address is never in the page)
assets/dino.js         The footer dino
assets/surat-form.js   Surat interest form (Tally)
tools/render/          The Blender (bpy) scripts that made the pictures (their paths point to /tmp). Not used by the site
vercel.json            Vercel settings (clean URLs, asset caching)
```

## Order of the home page

One picture stays behind the whole page. A scene's last frame stays, dark and out of focus, behind its text.

| Scene | Text after it | How the next scene begins |
|---|---|---|
| Projector, hall, name, record cards | Work | The light goes out, a spotlight comes on |
| Two trophies | Hackathons | The curtain behind them opens |
| Cinema lobby | Products | Into The Agents poster, down to a page on its table |
| Pages stamped "Approved" | How I work, then skills as end credits | Fades to black |
| Credits on the screen, back to the seats, "To be continued" | Contact | |

## Run locally

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

Vercel deploys `main` by itself. Framework preset: **Other**, with no build command.

## Notes

- Font: Outfit, from Google Fonts.
- The opening plays once a visit and can be skipped. The projector sound is off until someone turns it on.
- The play button's speeds and reading stops are the `SCENE`, `READ` and `PAN` lists at the top of `tour.js`.
- To change a caption or a scene's length, edit `data-sub` or `--h` on its `.reel` in `index.html`. The settings are explained at the top of `cinema.js`.
- Words on the record cards, plaques, pages and posters are part of the pictures, so changing them means rendering again.
- With "reduce motion" on, there is no opening or flicker and each scene is two still pictures.
- Cuti and AI agent office are commented out in `products.html`.
- `assets` is cached for a week. After changing a CSS or JS file, raise the `?v=` number on its link in each page. New frames need a new folder name, for the same reason.
- The share picture and canonical links use `https://shunyi-site.vercel.app`. Change them if the site gets its own domain.
