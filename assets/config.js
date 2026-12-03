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
    oneOff: 4.50,   // CHECK: price per pot for a one-off box
    weekly: 3.90,   // CHECK: price per pot on a weekly box
  },
  minPots: 3,       // CHECK: smallest box you'll deliver

  // Contact (orders are sent here by email)
  email: "hello@ollioats.com",                       // CHECK
  instagram: "https://www.instagram.com/ollioats/",  // CHECK

  // Delivery wording
  cutoffLine: "Order by Thursday 8pm for weekend delivery",                                                     // CHECK
  deliveryInfo: "Orders placed by Thursday 8pm are delivered at the weekend, ready for the week ahead.",       // CHECK
  deliveryArea: "We deliver locally. Send us your postcode and we'll let you know if you're in our area.",     // CHECK
  shelfLife: "4 days",                                                                                         // CHECK

  // Flavours. Colours draw the pot illustrations:
  //   layer = the fruit/flavour layer, top = topping colour, bits = topping pieces
  // allergens: CHECK every list against your real recipes.
  flavours: [
    {
      id: "golden-hour",
      name: "Golden Hour",
      tagline: "Mango, passion fruit & toasted coconut",
      notes: ["Fruity", "Tropical"],
      allergens: "Milk, oats (gluten)",
      colors: { layer: "#F5A524", top: "#FFD66B", bits: "#FFF6DA", bg: "#FFE3A3" },
    },
    {
      id: "berry-good",
      name: "Berry Good Morning",
      tagline: "Mixed berry compote & vanilla yoghurt",
      notes: ["Fruity", "Bestseller"],
      allergens: "Milk, oats (gluten)",
      colors: { layer: "#C2306A", top: "#7A2E8E", bits: "#E85D8F", bg: "#F7C6D9" },
    },
    {
      id: "apple-crumble",
      name: "Apple Crumble",
      tagline: "Cinnamon apple & buttery oat crumble",
      notes: ["Cosy", "Spiced"],
      allergens: "Milk, oats (gluten), wheat",
      colors: { layer: "#C98A3D", top: "#8A5A2B", bits: "#F2D49B", bg: "#F3D7AE" },
    },
    {
      id: "choc-hazelnut",
      name: "Choc Hazelnut",
      tagline: "Rich cocoa oats & roasted hazelnuts",
      notes: ["Indulgent", "Chocolatey"],
      allergens: "Milk, oats (gluten), hazelnuts, soy",
      colors: { layer: "#5A3324", top: "#3A1F15", bits: "#C98F5A", bg: "#D9BFA8" },
    },
    {
      id: "pb-jam",
      name: "PB & Jam",
      tagline: "Peanut butter swirl & raspberry jam",
      notes: ["Classic", "Nutty"],
      allergens: "Milk, oats (gluten), peanuts",
      colors: { layer: "#E2553F", top: "#B9733A", bits: "#F6C27A", bg: "#F9C9B8" },
    },
  ],
};
