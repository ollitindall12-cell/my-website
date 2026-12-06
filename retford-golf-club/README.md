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

## Before going live

- The open competition dates are for 2027. Update them each season.
- Course figures (par 71, 6,196 yards from the Blue tees) come from the club's course page, dated March 2025.
- Check the Head PGA Professional's name in the Golf Shop section.

## What's inside

- `assets/main.js`: navigation, course guide, gallery, enquiry form, scroll animations
- `assets/photos/`: course, clubhouse and history photos, plus hole diagrams
- `assets/vendor/`: GSAP, ScrollTrigger and Lenis (smooth scrolling)
- `assets/fonts/`: Cormorant Garamond and Manrope, self-hosted
