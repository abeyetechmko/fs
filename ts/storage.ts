/**
 * storage.ts — Local storage for BlueCone Mapper
 * Persists ellipse configurations and selected eye in the browser (no backend).
 */

const STORAGE_KEY = "bluecone_mapper_data";

/** Single saved ellipse configuration (one "test") */
export interface EllipseTest {
  size: number;
  ellipticity: number;
  rotation: number;
  /** Which eye this configuration was saved for */
  eye?: "left" | "right";
  /** Optional timestamp for charts (added when saving) */
  timestamp?: number;
}

/** Root object stored in localStorage */
export interface StoredData {
  eye: "left" | "right";
  savedTests: number;
  tests: EllipseTest[];
}

const DEFAULT_DATA: StoredData = {
  eye: "left",
  savedTests: 0,
  tests: [],
};

/**
 * Load stored data from localStorage.
 * Returns default structure if missing or invalid.
 */
export function loadData(): StoredData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DATA };
    const data = JSON.parse(raw) as StoredData;
    if (!data || typeof data.eye !== "string" || !Array.isArray(data.tests)) {
      return { ...DEFAULT_DATA };
    }
    data.savedTests = data.tests.length;
    return data;
  } catch {
    return { ...DEFAULT_DATA };
  }
}

/**
 * Save the full data object to localStorage.
 */
export function saveData(data: StoredData): void {
  data.savedTests = data.tests.length;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("Failed to save to localStorage", e);
  }
}

/**
 * Update only the selected eye and persist.
 */
export function saveEye(eye: "left" | "right"): void {
  const data = loadData();
  data.eye = eye;
  saveData(data);
}

/**
 * Append a new ellipse test for the current eye and persist.
 * Returns updated data.
 */
export function saveTest(test: EllipseTest): StoredData {
  const data = loadData();
  data.tests.push({
    ...test,
    timestamp: test.timestamp ?? Date.now(),
  });
  saveData(data);
  return data;
}

/**
 * Clear all saved data from localStorage.
 */
export function clearAllData(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error("Failed to clear localStorage", e);
  }
}
