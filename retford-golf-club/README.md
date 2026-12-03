# Retford Golf Club — redesign

A one-page redesign of the Retford Golf Club website in racing green, matte black and champagne gold. It's plain HTML, CSS and JavaScript with no build step.

## Preview

```bash
cd retford-golf-club && python3 -m http.server 8000
```

Then open http://localhost:8000.

## Changing details

- **`assets/config.js`**: the tee-booking link, phone number and enquiry email. Until an email is set, the enquiry form asks people to phone.
- **`assets/styles.css`**: colours and fonts are at the top (`--green`, `--black`, `--gold`).
- **`index.html`**: all the wording.

Before going live, check the course figures (par 72, 6,409 yards) and membership categories with the club. Some public listings give par 71 and 6,196 yards for the men's tees.

## Adding photos

The hero, course map and clubhouse use drawn artwork until photos are added. To use a photo of the clubhouse, replace the `<svg>` inside `.clubhouse__art` with:

```html
<img src="assets/photos/clubhouse.jpg" alt="The clubhouse at Retford Golf Club">
```

It is cropped and given a slow parallax automatically.

## What's inside

- `assets/main.js`: navigation, enquiry form, course routing, scroll animations
- `assets/vendor/`: GSAP, ScrollTrigger and Lenis (smooth scrolling)
- `assets/fonts/`: Cormorant Garamond and Manrope, self-hosted
