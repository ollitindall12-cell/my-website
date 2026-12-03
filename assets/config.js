/*
 * OLLIOATS SITE SETTINGS
 * ----------------------
 * Everything about the business lives here: prices, flavours, delivery
 * and contact details. Edit this file and the whole site updates.
 * Items marked "CHECK" are placeholders: replace them with your real details.
 */
window.OLLIOATS = {
  // Prices in pounds
  prices: {
    oneOff: 5.99,   // price per pot for a one-off box
    weekly: 5.99,   // price per pot on a weekly box (set lower to show a weekly saving)
  },
  minPots: 3,       // CHECK: smallest box you'll deliver

  // Contact (orders are sent here by email)
  email: "ollioats@gmail.com",
  instagram: "",   // CHECK: paste your Instagram link here to show it in the footer

  // Delivery wording
  area: "Retford",
  cutoffLine: "Order by Thursday 8pm for weekend delivery",                                                     // CHECK
  deliveryInfo: "Orders placed by Thursday 8pm are delivered at the weekend, ready for the week ahead.",       // CHECK
  deliveryArea: "We deliver across Retford. Just outside town? Email us your postcode and we'll let you know if we can reach you.",
  shelfLife: "4 days",                                                                                         // CHECK

  // Flavours. Colours draw the pot illustrations:
  //   layer = the fruit/flavour layer, top = topping colour, bits = topping pieces
  // allergens: CHECK every list against your real recipes.
  flavours: [
    {
      id: "biscoff",
      name: "Biscoff",
      tagline: "Biscoff spread swirl & crunchy biscuit crumb", // CHECK wording
      notes: ["Caramelised", "Bestseller"],
      allergens: "Milk, oats (gluten), wheat, soy",            // CHECK against your recipe
      colors: { layer: "#C47A2C", top: "#8B4F1D", bits: "#E8B77A", bg: "#F3D2A6" },
    },
    {
      id: "oreo",
      name: "Oreo",
      tagline: "Cookies & cream oats with crushed Oreo pieces", // CHECK wording
      notes: ["Cookies & cream", "Indulgent"],
      allergens: "Milk, oats (gluten), wheat, soy",            // CHECK against your recipe
      colors: { layer: "#3A3230", top: "#1E1A19", bits: "#F6F1E7", bg: "#DCD8D3" },
    },
    {
      id: "raspberry",
      name: "Raspberry",
      tagline: "Raspberry compote & creamy vanilla oats",       // CHECK wording
      notes: ["Fruity", "Fresh"],
      allergens: "Milk, oats (gluten)",                        // CHECK against your recipe
      colors: { layer: "#D7264F", top: "#A3123A", bits: "#F57A96", bg: "#F9C4CF" },
    },
  ],
};
