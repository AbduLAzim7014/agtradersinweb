export const isCatalogVerified =
  import.meta.env.VITE_STORE_CATALOG_VERIFIED === "true";

export const freeShippingMinimum = 1000;

export const isVerifiedCatalogProduct = (product) =>
  isCatalogVerified && product?.catalogSource === "firestore";
