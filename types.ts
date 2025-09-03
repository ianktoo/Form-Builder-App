
export enum QuestionType {
  TEXT = 'text',
  TEXTAREA = 'textarea',
  MULTIPLE_CHOICE = 'multiple_choice',
  CHECKBOX = 'checkbox',
  DATE = 'date',
}

export interface VisibilityCondition {
  questionId: string;
  operator: 'equals' | 'not_equals';
  value: string;
}

export interface Question {
  id: string;
  section_id: string;
  text: string;
  type: QuestionType;
  options?: string[]; // For multiple choice, checkbox
  required: boolean;
  order: number;
  visibilityCondition?: VisibilityCondition;
}

export interface Section {
  id:string;
  form_id: string;
  title: string;
  order: number;
  questions: Question[];
  visibilityCondition?: VisibilityCondition;
}

export interface Form {
  id: string;
  title: string;
  created_by: string;
  created_at: string;
  sections: Section[];
}

export type SubmissionStatus = 'Draft' | 'Submitted' | 'In Review' | 'Approved' | 'Rejected';

export interface Submission {
  id: string;
  form_id: string;
  user_id: string;
  submitted_at: string;
  status: SubmissionStatus;
  form_title?: string;
}

export interface Answer {
  id: string;
  submission_id: string;
  question_id: string;
  value: string | string[];
}

export interface FullSubmission {
  submission: Submission;
  answers: Answer[];
  form: Form;
}
