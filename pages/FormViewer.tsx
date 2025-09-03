import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Form, Question, QuestionType, Section } from '../types';
import { supabase } from '../services/supabaseClient';

const isVisible = (element: Question | Section, answers: Record<string, string | string[]>): boolean => {
    if (!element.visibilityCondition) {
        return true;
    }
    const { questionId, operator, value } = element.visibilityCondition;
    const triggerAnswer = answers[questionId];

    if (operator === 'equals') {
        return triggerAnswer === value;
    }
    if (operator === 'not_equals') {
        return triggerAnswer !== value;
    }

    return true; // Default to visible
};


export const FormViewer: React.FC = () => {
  const { formId } = useParams<{ formId: string }>();
  const [form, setForm] = useState<Form | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const fetchForm = async () => {
      if (!formId) return;
      setLoading(true);
      const { data } = await supabase.fetchFormById(formId);
      setForm(data);
      setLoading(false);
    };
    fetchForm();
  }, [formId]);
  
  // Effect to clear answers of hidden questions
  useEffect(() => {
    if (!form) return;
    
    const newAnswers = { ...answers };
    let changed = false;

    form.sections.forEach(section => {
        const sectionIsVisible = isVisible(section, answers);
        section.questions.forEach(question => {
            const questionIsVisible = sectionIsVisible && isVisible(question, answers);
            if (!questionIsVisible && newAnswers[question.id] !== undefined) {
                delete newAnswers[question.id];
                changed = true;
            }
        });
    });

    if (changed) {
        setAnswers(newAnswers);
    }
  }, [answers, form]);

  const handleAnswerChange = (questionId: string, value: string | string[]) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!form) return;
      
      setSubmitting(true);
      const submissionData = {
          form_id: form.id,
          user_id: 'user-anonymous',
          submitted_at: new Date().toISOString(),
          form_title: form.title,
      };

      const { data: submissionResult } = await supabase.from('submissions').insert(submissionData);
      
      if (submissionResult && submissionResult.length > 0) {
          const submissionId = submissionResult[0].id;
          const answerData = Object.keys(answers).map(questionId => ({
              submission_id: submissionId,
              question_id: questionId,
              value: answers[questionId]
          }));
          await supabase.from('answers').insert(answerData);
          setSubmitted(true);
      }
      setSubmitting(false);
  };

  if (loading) return <div>Loading form...</div>;
  if (!form) return <div>Form not found.</div>;
  
  if (submitted) {
      return (
        <div className="max-w-2xl mx-auto text-center py-20">
            <h2 className="text-3xl font-bold text-green-600">Thank You!</h2>
            <p className="mt-4 text-lg">Your submission has been received.</p>
        </div>
      )
  }

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg">
      <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">{form.title}</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">Please fill out the form below.</p>
      <form onSubmit={handleSubmit}>
        {form.sections.map(section => {
            const sectionIsVisible = isVisible(section, answers);
            if (!sectionIsVisible) return null;

            return (
              <div key={section.id} className="mb-8">
                <h2 className="text-2xl font-semibold border-b-2 border-gray-200 dark:border-gray-700 pb-2 mb-6 text-gray-800 dark:text-gray-100">{section.title}</h2>
                <div className="space-y-6">
                  {section.questions.map(question => {
                      const questionIsVisible = isVisible(question, answers);
                      if (!questionIsVisible) return null;
                      
                      return (
                          <div key={question.id}>
                            <label className="block font-medium mb-2 text-gray-700 dark:text-gray-300">
                                {question.text} {question.required && <span className="text-red-500">*</span>}
                            </label>
                            <QuestionInput question={question} value={answers[question.id] || ''} onChange={handleAnswerChange} />
                          </div>
                      );
                  })}
                </div>
              </div>
            );
        })}
        <button type="submit" disabled={submitting} className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-blue-400 transition-colors">
          {submitting ? 'Submitting...' : 'Submit'}
        </button>
      </form>
    </div>
  );
};

interface QuestionInputProps {
    question: Question;
    value: string | string[];
    onChange: (questionId: string, value: string | string[]) => void;
}

const QuestionInput: React.FC<QuestionInputProps> = ({ question, value, onChange }) => {
    const commonClasses = "w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none";
    
    switch(question.type) {
        case QuestionType.TEXT:
            return <input type="text" value={value as string} onChange={e => onChange(question.id, e.target.value)} required={question.required} className={commonClasses} />;
        case QuestionType.TEXTAREA:
            return <textarea value={value as string} onChange={e => onChange(question.id, e.target.value)} required={question.required} className={commonClasses} rows={4}></textarea>;
        case QuestionType.DATE:
            return <input type="date" value={value as string} onChange={e => onChange(question.id, e.target.value)} required={question.required} className={commonClasses} />;
        case QuestionType.MULTIPLE_CHOICE:
            return (
                <div className="space-y-2">
                    {question.options?.map(option => (
                        <label key={option} className="flex items-center space-x-3 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                            <input type="radio" name={question.id} value={option} checked={value === option} onChange={e => onChange(question.id, e.target.value)} required={question.required} className="h-4 w-4 text-blue-600 focus:ring-blue-500"/>
                            <span>{option}</span>
                        </label>
                    ))}
                </div>
            )
        case QuestionType.CHECKBOX:
            const handleCheckboxChange = (option: string, isChecked: boolean) => {
                const currentValues = (Array.isArray(value) ? value : []) as string[];
                let newValues: string[];
                if (isChecked) {
                    newValues = [...currentValues, option];
                } else {
                    newValues = currentValues.filter(v => v !== option);
                }
                onChange(question.id, newValues);
            };

            return (
                <div className="space-y-2">
                    {question.options?.map(option => (
                         <label key={option} className="flex items-center space-x-3 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                            <input 
                                type="checkbox" 
                                value={option} 
                                checked={Array.isArray(value) && value.includes(option)} 
                                onChange={e => handleCheckboxChange(option, e.target.checked)}
                                className="h-4 w-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                            />
                            <span>{option}</span>
                        </label>
                    ))}
                </div>
            );
        default:
            return <p>Unsupported question type</p>
    }
}