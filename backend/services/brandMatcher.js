// Normalize text for matching
const normalize = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .trim();

// Match stores with brands
const matchBrands = (stores, brands) => {
  const results = [];

  for (const storeName of stores) {
    const normalizedStore = normalize(storeName);

    for (const brand of brands) {
      const alreadyAdded = results.find(
        (b) => b.brandName === brand.brandName
      );
      if (alreadyAdded) continue;

      for (const variation of brand.variations) {
        if (normalizedStore.includes(normalize(variation))) {
          results.push({
            brandName: brand.brandName,
            productId: brand.productId,
            storeName: storeName
          });
          break;
        }
      }
    }
  }

  return results;
};

module.exports = matchBrands;
