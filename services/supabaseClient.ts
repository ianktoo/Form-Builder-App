import { Form, Section, Question, Submission, Answer, FullSubmission, QuestionType, SubmissionStatus } from '../types';

// --- MOCK DATABASE ---
const MOCK_USER_ID = 'user-123';

let mockForms: Form[] = [
  {
    id: '1',
    title: 'Customer Feedback Survey',
    created_by: MOCK_USER_ID,
    created_at: new Date('2023-10-26T10:00:00Z').toISOString(),
    sections: [
      {
        id: 's1',
        form_id: '1',
        title: 'Your Experience',
        order: 1,
        questions: [
          { id: 'q1', section_id: 's1', text: 'How satisfied are you with our product?', type: QuestionType.MULTIPLE_CHOICE, options: ['Very Satisfied', 'Satisfied', 'Neutral', 'Unsatisfied'], required: true, order: 1 },
          { id: 'q2', section_id: 's1', text: 'Any additional feedback?', type: QuestionType.TEXTAREA, required: false, order: 2 },
          { id: 'q4', section_id: 's1', text: 'Which features did you use?', type: QuestionType.CHECKBOX, options: ['Feature A', 'Feature B', 'Feature C'], required: false, order: 3 },
          { 
            id: 'q5', 
            section_id: 's1', 
            text: 'We are sorry you were unsatisfied. What was the primary issue?', 
            type: QuestionType.TEXTAREA, 
            required: true, 
            order: 4,
            visibilityCondition: {
                questionId: 'q1',
                operator: 'equals',
                value: 'Unsatisfied'
            }
          },
        ],
      },
      {
        id: 's2',
        form_id: '1',
        title: 'Demographics',
        order: 2,
        visibilityCondition: {
          questionId: 'q1',
          operator: 'equals',
          value: 'Very Satisfied'
        },
        questions: [
          { id: 'q3', section_id: 's2', text: 'What is your age range?', type: QuestionType.MULTIPLE_CHOICE, options: ['18-25', '26-40', '41-60', '60+'], required: true, order: 1 },
        ],
      },
    ],
  },
];

let mockSubmissions: Submission[] = [
    { id: 'sub1', form_id: '1', user_id: 'user-abc', submitted_at: new Date('2023-11-01T14:30:00Z').toISOString(), status: 'Submitted', form_title: 'Customer Feedback Survey' },
    { id: 'sub2', form_id: '1', user_id: 'user-def', submitted_at: new Date('2023-11-02T09:15:00Z').toISOString(), status: 'In Review', form_title: 'Customer Feedback Survey' },
    { id: 'sub3', form_id: '1', user_id: 'user-ghi', submitted_at: new Date('2023-11-03T11:00:00Z').toISOString(), status: 'Approved', form_title: 'Customer Feedback Survey' },
    { id: 'sub4', form_id: '1', user_id: 'user-jkl', submitted_at: new Date('2023-11-04T18:00:00Z').toISOString(), status: 'Draft', form_title: 'Customer Feedback Survey' },
];

let mockAnswers: Answer[] = [
    { id: 'a1', submission_id: 'sub1', question_id: 'q1', value: 'Very Satisfied' },
    { id: 'a2', submission_id: 'sub1', question_id: 'q2', value: 'The new feature is fantastic!' },
    { id: 'a3', submission_id: 'sub1', question_id: 'q3', value: '26-40' },
    { id: 'a4', submission_id: 'sub2', question_id: 'q1', value: 'Neutral' },
    { id: 'a5', submission_id: 'sub2', question_id: 'q2', value: '' },
    { id: 'a6', submission_id: 'sub2', question_id: 'q3', value: '41-60' },
    { id: 'a7', submission_id: 'sub3', question_id: 'q1', value: 'Satisfied' },
    { id: 'a8', submission_id: 'sub3', question_id: 'q2', value: 'It was okay.' },
    { id: 'a9', submission_id: 'sub3', question_id: 'q3', value: '18-25' },
    { id: 'a10', submission_id: 'sub3', question_id: 'q4', value: ['Feature A', 'Feature C'] },
    { id: 'a11', submission_id: 'sub4', question_id: 'q1', value: 'Unsatisfied' },
];

const simulateDelay = <T,>(data: T, ms = 500): Promise<T> =>
  new Promise(resolve => setTimeout(() => resolve(JSON.parse(JSON.stringify(data))), ms));

// --- SIMULATED API ---
export const supabase = {
  from: (table: string) => {
    return {
      select: async (query: string = '*') => {
        console.log(`SELECT ${query} FROM ${table}`);
        if (table === 'forms') {
            return simulateDelay({ data: mockForms, error: null });
        }
        if (table === 'submissions') {
            const submissionsWithTitles = mockSubmissions.map(s => ({
                ...s,
                form_title: mockForms.find(f => f.id === s.form_id)?.title || 'Unknown Form'
            }));
            return simulateDelay({ data: submissionsWithTitles, error: null });
        }
        return simulateDelay({ data: [], error: { message: 'Table not found' } });
      },
      update: async (data: any, options?: { eq: { column: string, value: any }}) => {
        const id = options?.eq.value;
        console.log(`UPDATE ${table} SET ... WHERE id = ${id}`);
        if (table === 'forms') {
          const formIndex = mockForms.findIndex(f => f.id === id);
          if (formIndex !== -1) {
              mockForms[formIndex] = { ...mockForms[formIndex], ...data };
              return simulateDelay({ data: [mockForms[formIndex]], error: null });
          }
        }
        if (table === 'submissions') {
           const subIndex = mockSubmissions.findIndex(s => s.id === id);
            if (subIndex !== -1) {
                mockSubmissions[subIndex] = { ...mockSubmissions[subIndex], ...data };
                return simulateDelay({ data: [mockSubmissions[subIndex]], error: null });
            }
        }
        return simulateDelay({ data: null, error: { message: 'Record not found' } });
      },
      insert: async (data: any) => {
        if(table === 'submissions') {
            const newSubmission: Submission = { ...data, id: `sub${Date.now()}` };
            mockSubmissions.push(newSubmission);
            return simulateDelay({ data: [newSubmission], error: null });
        }
        if(table === 'answers') {
            // For drafts, remove old answers before inserting new ones
            const submissionId = data[0]?.submission_id;
            if (submissionId) {
                mockAnswers = mockAnswers.filter(a => a.submission_id !== submissionId);
            }
            const newAnswers = data.map((a: any) => ({ ...a, id: `a${Date.now()}${Math.random()}`}));
            mockAnswers.push(...newAnswers);
            return simulateDelay({ data: newAnswers, error: null });
        }
        return simulateDelay({ data: [], error: { message: 'Insert failed' } });
      }
    };
  },

  // Custom function to fetch full form details
  fetchFormById: async (id: string): Promise<{ data: Form | null, error: any }> => {
    console.log(`FETCH form by id=${id}`);
    const form = mockForms.find(f => f.id === id);
    return simulateDelay({ data: form || null, error: form ? null : { message: 'Form not found' } });
  },
  
  // Custom function to fetch full submission details
  fetchFullSubmissionById: async (id: string): Promise<{ data: FullSubmission | null, error: any }> => {
    console.log(`FETCH full submission by id=${id}`);
    const submission = mockSubmissions.find(s => s.id === id);
    if (!submission) {
        return simulateDelay({ data: null, error: { message: 'Submission not found' } });
    }
    const form = mockForms.find(f => f.id === submission.form_id);
     if (!form) {
        return simulateDelay({ data: null, error: { message: 'Associated form not found' } });
    }
    const answers = mockAnswers.filter(a => a.submission_id === id);
    
    const data: FullSubmission = { submission, answers, form };
    return simulateDelay({ data, error: null });
  },

  updateSubmissionStatus: async (id: string, status: SubmissionStatus): Promise<{ data: Submission | null, error: any }> => {
    console.log(`UPDATE submission status for id=${id} to ${status}`);
    const subIndex = mockSubmissions.findIndex(s => s.id === id);
    if (subIndex !== -1) {
        mockSubmissions[subIndex].status = status;
        return simulateDelay({ data: mockSubmissions[subIndex], error: null });
    }
    return simulateDelay({ data: null, error: { message: 'Submission not found' }});
  }
};
