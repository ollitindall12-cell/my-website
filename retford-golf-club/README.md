# Retford Golf Club — redesign

A one-page redesign of the Retford Golf Club website in racing green, matte black and champagne gold. It's plain HTML, CSS and JavaScript with no build step.

## Preview

```bash
cd retford-golf-club && python3 -m http.server 8000
```

Then open http://localhost:8000.

## Changing details

- **`assets/config.js`**: booking links, phone, emails and Facebook. Every button and link on the page reads from here.
- **`assets/holes.js`**: the hole-by-hole course guide (name, par, yards, stroke index and pro's tip).
- **`assets/styles.css`**: colours and fonts are at the top (`--green`, `--black`, `--gold`).
- **`index.html`**: all other wording, including the open competition dates.

## Photos

All photos in `assets/photos/` come from the club's current website. Photos that had text printed on them have been cropped, and every photo is resized for the web. Hole diagrams are in `assets/photos/holes/1.jpg` to `18.jpg`. To swap a photo, replace the file and keep its name.

The front page shows a slow slideshow of three photos, `hero-1`, `hero-2` and `hero-3`, each fading into the next every 7 seconds. Each photo comes in two sizes: `-2800.jpg` for large and high-resolution screens, and `-1600.jpg` for everything else. The browser picks the right one. To swap a photo, replace both sizes and use the largest original you have. To add or remove a photo, copy or delete a `hero__slide` block in `index.html`. If the club ever has drone footage, it can replace the slideshow.

The club crest in `assets/brand/` is the club's own badge, recoloured in champagne gold. The favicon and home-screen icon are the same crest on racing green.

## Keeping it up to date

All details were checked against the club's website in December 2026. These parts go out of date and need updating each season:

- Open competition dates, in `index.html`
- Society prices (from £35 midweek, £40 weekends) and corporate packages (from £600 + VAT)
- Staff names in the Golf Shop and Lessons sections

Hole 10 is listed as 546 yards from the Blue tees, which matches the club's scorecard total of 6,196 yards. The club's hole description and diagram say 538 yards.

## What's inside

- `assets/main.js`: navigation, course guide, gallery, enquiry form, scroll animations
- `assets/photos/`: course, clubhouse and history photos, plus hole diagrams
- `assets/brand/`: the crest, the favicon and the home-screen icon
- `assets/vendor/`: GSAP, ScrollTrigger and Lenis (smooth scrolling)
- `assets/fonts/`: Cormorant Garamond and Manrope, self-hosted
