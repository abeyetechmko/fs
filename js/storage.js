/**
 * storage.ts — Local storage for BlueCone Mapper
 * Persists ellipse configurations and selected eye in the browser (no backend).
 */
const STORAGE_KEY = "bluecone_mapper_data";
const DEFAULT_DATA = {
    eye: "left",
    savedTests: 0,
    tests: [],
};
/**
 * Load stored data from localStorage.
 * Returns default structure if missing or invalid.
 */
export function loadData() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw)
            return Object.assign({}, DEFAULT_DATA);
        const data = JSON.parse(raw);
        if (!data || typeof data.eye !== "string" || !Array.isArray(data.tests)) {
            return Object.assign({}, DEFAULT_DATA);
        }
        data.savedTests = data.tests.length;
        return data;
    }
    catch (_a) {
        return Object.assign({}, DEFAULT_DATA);
    }
}
/**
 * Save the full data object to localStorage.
 */
export function saveData(data) {
    data.savedTests = data.tests.length;
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
    catch (e) {
        console.error("Failed to save to localStorage", e);
    }
}
/**
 * Update only the selected eye and persist.
 */
export function saveEye(eye) {
    const data = loadData();
    data.eye = eye;
    saveData(data);
}
/**
 * Append a new ellipse test for the current eye and persist.
 * Returns updated data.
 */
export function saveTest(test) {
    var _a;
    const data = loadData();
    data.tests.push(Object.assign(Object.assign({}, test), { timestamp: (_a = test.timestamp) !== null && _a !== void 0 ? _a : Date.now() }));
    saveData(data);
    return data;
}
/**
 * Clear all saved data from localStorage.
 */
export function clearAllData() {
    try {
        localStorage.removeItem(STORAGE_KEY);
    }
    catch (e) {
        console.error("Failed to clear localStorage", e);
    }
}
