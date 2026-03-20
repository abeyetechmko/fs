/**
 * questionnaire.ts — Optional questionnaire page
 * Collects feedback (usability, difficulty, clarity) and stores in localStorage.
 */

const QUESTIONNAIRE_KEY = "bluecone_questionnaire";

export interface QuestionnaireAnswers {
  usability: string;
  difficulty: string;
  clarity: string;
  comments?: string;
  submittedAt?: number;
}

/**
 * Save questionnaire answers to localStorage.
 */
export function saveQuestionnaire(answers: QuestionnaireAnswers): void {
  try {
    const payload = {
      ...answers,
      submittedAt: Date.now(),
    };
    localStorage.setItem(QUESTIONNAIRE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.error("Failed to save questionnaire", e);
  }
}

/**
 * Load last submitted questionnaire (if any).
 */
export function loadQuestionnaire(): QuestionnaireAnswers | null {
  try {
    const raw = localStorage.getItem(QUESTIONNAIRE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as QuestionnaireAnswers;
  } catch {
    return null;
  }
}

/**
 * Initialize the questionnaire form: bind submit and optionally load previous.
 */
export function initQuestionnairePage(): void {
  const form = document.getElementById("questionnaire-form") as HTMLFormElement | null;
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const answers: QuestionnaireAnswers = {
      usability: (formData.get("usability") as string) || "",
      difficulty: (formData.get("difficulty") as string) || "",
      clarity: (formData.get("clarity") as string) || "",
      comments: (formData.get("comments") as string) || "",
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
