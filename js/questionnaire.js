/**
 * questionnaire.ts — Optional questionnaire page
 * Collects feedback (usability, difficulty, clarity) and stores in localStorage.
 */
const QUESTIONNAIRE_KEY = "bluecone_questionnaire";
/**
 * Save questionnaire answers to localStorage.
 */
export function saveQuestionnaire(answers) {
    try {
        const payload = Object.assign(Object.assign({}, answers), { submittedAt: Date.now() });
        localStorage.setItem(QUESTIONNAIRE_KEY, JSON.stringify(payload));
    }
    catch (e) {
        console.error("Failed to save questionnaire", e);
    }
}
/**
 * Load last submitted questionnaire (if any).
 */
export function loadQuestionnaire() {
    try {
        const raw = localStorage.getItem(QUESTIONNAIRE_KEY);
        if (!raw)
            return null;
        return JSON.parse(raw);
    }
    catch (_a) {
        return null;
    }
}
/**
 * Initialize the questionnaire form: bind submit and optionally load previous.
 */
export function initQuestionnairePage() {
    const form = document.getElementById("questionnaire-form");
    if (!form)
        return;
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const answers = {
            usability: formData.get("usability") || "",
            difficulty: formData.get("difficulty") || "",
            clarity: formData.get("clarity") || "",
            comments: formData.get("comments") || "",
        };
        saveQuestionnaire(answers);
        const feedback = document.getElementById("questionnaire-feedback");
        if (feedback) {
            feedback.hidden = false;
            feedback.textContent = "Thank you! Your feedback has been saved locally.";
        }
    });
}
initQuestionnairePage();
