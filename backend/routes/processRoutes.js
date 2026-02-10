const express = require("express");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");

const MallResult = require("../models/MallResult");
const matchBrands = require("../services/brandMatcher");

const router = express.Router();


const malls = require("../data/malls.json");

const loadBrands = () => {
  return new Promise((resolve) => {
    const brands = [];

    fs.createReadStream(
      path.join(__dirname, "../data/brands.csv")
    )
      .pipe(csv())
      .on("data", (row) => {
        if (!row.name) return;

        const brandName = row.name.trim();

        brands.push({
          brandName: brandName,
          productId: brandName.toUpperCase().replace(/\s+/g, "_"),
          variations: [
            brandName,
            brandName.toLowerCase(),
            brandName.toUpperCase(),
            brandName.replace(/\s+/g, "")
          ]
        });
      })
      .on("end", () => {
        console.log("✅ Loaded brands sample:", brands.slice(0, 5));
        resolve(brands);
      });
  });
};

router.post("/process", async (req, res) => {
  try {
    const brands = await loadBrands();

    
    await MallResult.deleteMany({});

    let savedCount = 0;

    for (const mall of malls) {
      const stores = mall.directory || [];
      const matchedProducts = matchBrands(stores, brands);

      if (matchedProducts.length > 0) {
        await MallResult.create({
          mallName: mall.Name,
          city: mall.City,
          state: mall.State,
          products: matchedProducts
        });
        savedCount++;
      }
    }

    res.json({
      message: "Processing completed successfully",
      mallsSaved: savedCount
    });

  } catch (error) {
    console.error("❌ Processing error:", error);
    res.status(500).json({ error: "Processing failed" });
  }
});


router.get("/results", async (req, res) => {
  try {
    const results = await MallResult.find({});
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch results" });
  }
});

module.exports = router;
