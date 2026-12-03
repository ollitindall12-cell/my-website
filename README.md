# Ollioats website

A one-page website for Ollioats overnight oats. It's plain HTML, CSS and JavaScript with no build step: open `index.html` or host the folder anywhere.

## Changing prices, flavours and details

Everything about the business is in **`assets/config.js`**: prices, the smallest box size, the order email, Instagram link, delivery wording and the flavours (names, descriptions, allergens and pot colours). Edit that file and the whole site updates. Lines marked `CHECK` are placeholders to replace with your real details.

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
- `assets/main.js`: pot illustrations, flavour cards, box builder and animations
- `assets/vendor/`: GSAP and Lenis (animation and smooth scrolling)
- `assets/fonts/`: Bricolage Grotesque and DM Sans, self-hosted
