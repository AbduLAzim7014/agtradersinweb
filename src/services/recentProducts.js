const storageKey = "ag-traders-recent-products";
const maxRecentProducts = 8;

export function getRecentlyViewedIds() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(saved)
      ? [...new Set(saved.filter((id) => typeof id === "string"))].slice(
          0,
          maxRecentProducts,
        )
      : [];
  } catch (error) {
    console.error("Unable to load recently viewed products:", error);
    return [];
  }
}

export function addRecentlyViewed(productId) {
  if (!productId) return;
  const id = String(productId);
  const updated = [
    id,
    ...getRecentlyViewedIds().filter((savedId) => savedId !== id),
  ].slice(0, maxRecentProducts);

  try {
    localStorage.setItem(storageKey, JSON.stringify(updated));
  } catch (error) {
    console.error("Unable to save recently viewed products:", error);
  }
}
