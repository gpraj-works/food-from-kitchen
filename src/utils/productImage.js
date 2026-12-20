import ChickenKebab from "../assets/img/c3.png";
import ChickenCurry from "../assets/img/cu1.png";
import VegFriedRice from "../assets/img/r1.png";
import FishKebab from "../assets/img/fi1.png";
import FreshStrawberries from "../assets/img/f1.png";
import IceCream from "../assets/img/i1.png";
import MangoCooler from "../assets/img/d7.png";

const FALLBACK_IMAGES_BY_ID = {
  "seed-chicken-kebab": ChickenKebab,
  "seed-chicken-curry": ChickenCurry,
  "seed-fried-rice": VegFriedRice,
  "seed-fish-kebab": FishKebab,
  "seed-fresh-strawberries": FreshStrawberries,
  "seed-choco-vanilla-icecream": IceCream,
  "seed-mango-cooler": MangoCooler,
};

const FALLBACK_IMAGES_BY_TITLE = {
  "chicken kebab": ChickenKebab,
  "chicken curry": ChickenCurry,
  "veg fried rice": VegFriedRice,
  "fish kebab": FishKebab,
  "fresh strawberries": FreshStrawberries,
  "chocolate & vanilla ice cream": IceCream,
  "mango cooler": MangoCooler,
};

export const getProductImage = (item) => {
  if (item?.imageURL && item.imageURL.trim() !== "") {
    return item.imageURL;
  }
  if (item?.id && FALLBACK_IMAGES_BY_ID[item.id]) {
    return FALLBACK_IMAGES_BY_ID[item.id];
  }
  const normalizedTitle = item?.title?.trim().toLowerCase();
  if (normalizedTitle && FALLBACK_IMAGES_BY_TITLE[normalizedTitle]) {
    return FALLBACK_IMAGES_BY_TITLE[normalizedTitle];
  }
  return "";
};
