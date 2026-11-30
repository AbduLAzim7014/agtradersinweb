import { createContext, useContext, useEffect, useState } from "react";

const CompareContext = createContext(null);
const storageKey = "ag-traders-compare";
export const compareLimit = 4;

function readCompareIds() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(saved)
      ? [...new Set(saved.filter((id) => typeof id === "string"))].slice(
          0,
          compareLimit,
        )
      : [];
  } catch (error) {
    console.error("Unable to load saved product comparisons:", error);
    return [];
  }
}

export function CompareProvider({ children }) {
  const [compareIds, setCompareIds] = useState(readCompareIds);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(compareIds));
    } catch (error) {
      console.error("Unable to save product comparisons:", error);
    }
  }, [compareIds]);

  const toggleCompare = (id) => {
    if (!id) return "invalid";
    if (compareIds.includes(id)) {
      setCompareIds((current) => current.filter((item) => item !== id));
      return "removed";
    }
    if (compareIds.length >= compareLimit) return "limit";
    setCompareIds((current) => [...current, id]);
    return "added";
  };

  const removeCompare = (id) =>
    setCompareIds((current) => current.filter((item) => item !== id));

  return (
    <CompareContext.Provider
      value={{ compareIds, toggleCompare, removeCompare }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error("useCompare must be used within a CompareProvider");
  }
  return context;
}
