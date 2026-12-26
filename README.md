# Ng Shun Yi · Personal site

Static personal website: experience, delivery approach, projects, products and contact.
No build step, no dependencies. Plain HTML, CSS and JavaScript.

## Structure

```
index.html             Home: schedule, story, delivery, work, hackathons, products, background, contact
products.html          One product a screen
404.html               Not-found page
assets/site.css        Shared styles, black and white
assets/panels.js       Full-screen sections: how one slides over the next, and the menu colours
assets/dots.js         Pictures made of dots (home story, products list, 404)
assets/loader.js       Loading screen: dots gather into the page heading. Home shows it every time
assets/play.js         The play/pause button that fills up until the next step
assets/contact.js      Email buttons (the address is never in the page)
assets/dino.js         The footer dino
assets/surat-form.js   Surat interest form (Tally)
assets/berita-mark.svg Berita's logo, shown in grey by site.css
vercel.json            Vercel settings (clean URLs, asset caching)
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy to Vercel

1. Push this folder to a new GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Framework preset: **Other**. Leave the build command and output directory empty.
4. Deploy. Add a custom domain later under **Settings → Domains**.

## Notes

- Font: Outfit, from Google Fonts. Emphasis is weight, not colour.
- Sections alternate black and white. To add one, put a `<i class="at" id="...">` marker before it and keep the order alternating.
- The home schedule covers January 2024 to June 2027 (42 months). `--s` is a bar's start month, `--d` its length in months.
- Cuti and AI agent office are commented out in `index.html` and `products.html`.
- Animations respect the visitor's "reduce motion" setting.
- Files in `assets` are cached for a week, so returning visitors keep the old copy. After changing one, raise the `?v=` number on its link in each page.
