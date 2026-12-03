# Ollioats website

A one-page website for Ollioats overnight oats. It's plain HTML, CSS and JavaScript with no build step: open `index.html` or host the folder anywhere.

## Changing prices, flavours and details

Everything about the business is in **`assets/config.js`**: prices, the smallest box size, the order email, Instagram link, delivery wording and the flavours (names, descriptions, allergens and pot colours). Edit that file and the whole site updates.

## Adding photos of your pots

The pots on the site are drawings until you add photos. For each flavour:

1. Take a photo of the pot (see tips below) and remove the background so it's a cut-out PNG or WebP. Free tools like remove.bg do this in seconds.
2. Put it in `assets/photos/`, for example `assets/photos/biscoff.png`.
3. In `assets/config.js`, set that flavour's `photo: "assets/photos/biscoff.png"`.

The photo then replaces the drawing everywhere on the site. Photo tips: daylight from a window, the pot at a slight angle so the topping shows, a plain background, and the same angle for every flavour.

## How ordering works

Customers build a box (weekly or one-off), then **Send my order** opens an email to the address in `config.js` with their order already written out. You reply to confirm delivery and payment. To take card payments on the site later, the button can link to a Stripe Payment Link or a Shopify checkout instead.

## Preview locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Put it online for free (GitHub Pages)

In the repository on GitHub: **Settings → Pages → Build and deployment → Deploy from a branch**, choose the branch and `/ (root)`, and save. The site appears at `https://<username>.github.io/my-website/` within a minute or two.

## What's inside

- `index.html`: the page
- `assets/styles.css`: the design (colours and fonts are at the top)
- `assets/main.js`: hero flavour switcher, flavour cards, box builder and animations
- `assets/pot.js`: the drawn pots (used until photos are added)
- `assets/vendor/`: GSAP and Lenis (animation and smooth scrolling)
- `assets/fonts/`: Fraunces and DM Sans, self-hosted
