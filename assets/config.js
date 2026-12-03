/*
 * OLLIOATS SITE SETTINGS
 * ----------------------
 * Everything about the business lives here: prices, flavours, delivery
 * and contact details. Edit this file and the whole site updates.
 * Keep the allergen lists in step with your recipes whenever they change.
 */
window.OLLIOATS = {
  // Prices in pounds
  prices: {
    oneOff: 5.99,   // price per pot for a one-off box
    weekly: 5.99,   // price per pot on a weekly box (set lower to show a weekly saving)
  },
  minPots: 3,

  // Contact (orders are sent here by email)
  email: "ollioats@gmail.com",
  instagram: "https://www.instagram.com/ollioats/",

  // Delivery wording
  area: "Retford",
  cutoffLine: "Order by Thursday 8pm for weekend delivery",
  deliveryInfo: "Orders placed by Thursday 8pm are delivered at the weekend, ready for the week ahead.",
  deliveryArea: "We deliver across Retford. Just outside town? Email us your postcode and we'll let you know if we can reach you.",
  shelfLife: "5 days",

  // Flavours.
  //   photo:   optional, e.g. "assets/photos/biscoff.png" (a cut-out PNG/WebP).
  //            When set, the photo replaces the drawn pot everywhere.
  //   topping: which drawing to use: "biscuit", "cookie" or "raspberry"
  //   colors:  bg = the flavour's background colour, the rest draw the pot
  //   protein, kcal: per pot, shown across the site. Keep them matched to your labels.
  //   allergens: keep these matched to your recipes.
  flavours: [
    {
      id: "biscoff",
      name: "Biscoff",
      tagline: "Creamy oats with a Biscoff spread swirl and a crunchy biscuit crumb.",
      notes: ["Caramelised", "Bestseller"],
      allergens: "Milk, oats (gluten), wheat, soy",
      protein: "30g+",   // per pot
      kcal: "500",       // per pot
      photo: "",
      topping: "biscuit",
      colors: { bg: "#A9561C", soft: "#F3D9BC", sauce: "#B8681F", sauceLight: "#D98E3F", sauceDark: "#8A4612" },
    },
    {
      id: "oreo",
      name: "Oreo",
      tagline: "Cookies and cream oats loaded with crushed Oreo pieces.",
      notes: ["Cookies & cream", "Indulgent"],
      allergens: "Milk, oats (gluten), wheat, soy",
      protein: "30g+",   // per pot
      kcal: "500",       // per pot
      photo: "",
      topping: "cookie",
      colors: { bg: "#2C2422", soft: "#E4DFDA", sauce: "#EFE8DD", sauceLight: "#FFFFFF", sauceDark: "#CFC4B6" },
    },
    {
      id: "raspberry",
      name: "Raspberry",
      tagline: "Creamy vanilla oats topped with raspberry compote and fresh raspberries.",
      notes: ["Fruity", "Fresh"],
      allergens: "Milk, oats (gluten)",
      protein: "30g+",   // per pot
      kcal: "500",       // per pot
      photo: "",
      topping: "raspberry",
      colors: { bg: "#A8173D", soft: "#F6D2DA", sauce: "#C81E45", sauceLight: "#E8456A", sauceDark: "#8C0F2E" },
    },
  ],
};
