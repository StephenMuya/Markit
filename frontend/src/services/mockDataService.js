/**
 * mockDataService.js
 * Client-side data service that mirrors the FastAPI backend schemas and endpoints.
 * Supports filtering, keyset pagination simulation, property detail inspection,
 * deal pipeline persistence, and assemblage calculations.
 */

import {
  mockCitywideAnalytics,
  mockPropertiesCatalog,
  mockWorkflowPresets,
  defaultPipelineDeals,
  mockAssemblageBlock,
} from "../data/mockDashboardData";

const PIPELINE_STORAGE_KEY = "markit_deal_pipeline_v1";

/**
 * Fetch top-level citywide analytics summary
 * Equivalent to: GET /api/v1/analytics/summary
 */
export async function getAnalyticsSummary() {
  // Simulate tiny async tick for natural UI rendering
  await new Promise((resolve) => setTimeout(resolve, 50));
  return mockCitywideAnalytics;
}

/**
 * Fetch available workflow launcher presets
 */
export function getWorkflowPresets() {
  return mockWorkflowPresets;
}

/**
 * Search and filter NYC tax lots
 * Equivalent to: GET /api/v1/properties/search
 */
export async function searchProperties(filters = {}) {
  await new Promise((resolve) => setTimeout(resolve, 60));

  let results = [...mockPropertiesCatalog];

  // 1. Borough Filter
  if (filters.borough && filters.borough.trim() !== "") {
    results = results.filter((p) => p.borough === filters.borough);
  }

  // 2. Land Use Category Filter
  if (filters.landuse && filters.landuse.trim() !== "") {
    results = results.filter((p) => p.landuse === filters.landuse);
  }

  // 3. Street Address Substring
  if (filters.address && filters.address.trim() !== "") {
    const q = filters.address.trim().toLowerCase();
    results = results.filter(
      (p) =>
        p.address.toLowerCase().includes(q) ||
        p.bbl.includes(q) ||
        (p.ownername && p.ownername.toLowerCase().includes(q))
    );
  }

  // 4. Min Assessed Valuation
  if (filters.assesstot_min) {
    const minVal = parseFloat(filters.assesstot_min);
    if (!isNaN(minVal)) {
      results = results.filter((p) => (p.assesstot || 0) >= minVal);
    }
  }

  // 5. Max Built FAR (for underbuilt queries)
  if (filters.builtfar_max) {
    const maxFar = parseFloat(filters.builtfar_max);
    if (!isNaN(maxFar)) {
      results = results.filter((p) => (p.builtfar || 0) <= maxFar);
    }
  }

  // 6. Underbuilt toggle
  if (filters.underbuiltOnly) {
    results = results.filter((p) => p.underbuilt);
  }

  // 7. Max Year Built (for conversion plays)
  if (filters.yearbuilt_max) {
    const yMax = parseInt(filters.yearbuilt_max, 10);
    if (!isNaN(yMax)) {
      results = results.filter((p) => (p.yearbuilt || 0) <= yMax);
    }
  }

  // 8. Sorting
  const sortBy = filters.sort_by || "assesstot";
  const sortOrder = filters.sort_order === "asc" ? 1 : -1;

  results.sort((a, b) => {
    let valA = a[sortBy] ?? 0;
    let valB = b[sortBy] ?? 0;
    if (typeof valA === "string") {
      return valA.localeCompare(valB) * sortOrder;
    }
    return (valA - valB) * sortOrder;
  });

  const pageSize = parseInt(filters.page_size, 10) || 10;
  const cursor = filters.cursor ? parseInt(filters.cursor, 10) : 0;
  const pagedItems = results.slice(cursor, cursor + pageSize);
  const nextCursor = cursor + pageSize < results.length ? String(cursor + pageSize) : null;

  return {
    items: pagedItems,
    total: results.length,
    next_cursor: nextCursor,
    page_size: pageSize,
  };
}

/**
 * Fetch detailed 33-attribute property intelligence record by BBL
 * Equivalent to: GET /api/v1/properties/{bbl}
 */
export async function getPropertyByBBL(bbl) {
  await new Promise((resolve) => setTimeout(resolve, 40));
  const cleaned = String(bbl).trim();
  const found = mockPropertiesCatalog.find((p) => p.bbl === cleaned);
  if (!found) {
    throw new Error(`Property with BBL '${cleaned}' not found in MapPLUTO catalog.`);
  }
  return found;
}

/**
 * Deal Pipeline state management with localStorage persistence
 */
export function getPipelineDeals() {
  try {
    const raw = localStorage.getItem(PIPELINE_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn("Could not read pipeline deals from localStorage, falling back to default.", err);
  }
  return defaultPipelineDeals;
}

export function savePipelineDeal(deal) {
  const current = getPipelineDeals();
  const existingIdx = current.findIndex((d) => d.bbl === deal.bbl);

  let updated;
  if (existingIdx >= 0) {
    updated = [...current];
    updated[existingIdx] = {
      ...updated[existingIdx],
      ...deal,
      updatedAt: new Date().toISOString().split("T")[0],
    };
  } else {
    updated = [
      {
        ...deal,
        updatedAt: new Date().toISOString().split("T")[0],
      },
      ...current,
    ];
  }

  try {
    localStorage.setItem(PIPELINE_STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn("Could not write pipeline deals to localStorage.", err);
  }
  return updated;
}

export function updateDealStage(bbl, nextStage) {
  const current = getPipelineDeals();
  const updated = current.map((d) =>
    d.bbl === bbl
      ? { ...d, stage: nextStage, updatedAt: new Date().toISOString().split("T")[0] }
      : d
  );
  try {
    localStorage.setItem(PIPELINE_STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn("Could not write pipeline deals to localStorage.", err);
  }
  return updated;
}

export function removePipelineDeal(bbl) {
  const current = getPipelineDeals();
  const updated = current.filter((d) => d.bbl !== bbl);
  try {
    localStorage.setItem(PIPELINE_STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn("Could not write pipeline deals to localStorage.", err);
  }
  return updated;
}

/**
 * Assemblage Studio calculations
 */
export function getAssemblageBlock() {
  return mockAssemblageBlock;
}

export function calculateAssemblage(selectedBbls, blockData = mockAssemblageBlock) {
  const selectedParcels = blockData.parcels.filter((p) => selectedBbls.includes(p.bbl));

  const totalLotArea = selectedParcels.reduce((sum, p) => sum + (p.lotarea || 0), 0);
  const totalBldgArea = selectedParcels.reduce((sum, p) => sum + (p.bldgarea || 0), 0);
  const maxAllowableGfa = selectedParcels.reduce((sum, p) => sum + (p.maxGfa || 0), 0);
  const netSurplusAirRights = Math.max(0, maxAllowableGfa - totalBldgArea);

  const blendedBuiltFar = totalLotArea > 0 ? (totalBldgArea / totalLotArea).toFixed(2) : "0.00";
  const blendedMaxFar = totalLotArea > 0 ? (maxAllowableGfa / totalLotArea).toFixed(2) : "0.00";

  return {
    selectedCount: selectedParcels.length,
    totalLotArea,
    totalBldgArea,
    maxAllowableGfa,
    netSurplusAirRights,
    blendedBuiltFar,
    blendedMaxFar,
    selectedParcels,
  };
}
