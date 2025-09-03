import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Form, Question, QuestionType, Section, Submission, SubmissionStatus } from '../types';
import { supabase } from '../services/supabaseClient';
import { Check } from 'lucide-react';

// Helper function to determine if a question or section should be visible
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

// Reusable component for rendering different question types
const QuestionInput: React.FC<{
    question: Question;
    value: string | string[];
    onChange: (questionId: string, value: string | string[]) => void;
}> = ({ question, value, onChange }) => {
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
                        <label key={option} className="flex items-center space-x-3 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
                            <input type="radio" name={question.id} value={option} checked={value === option} onChange={e => onChange(question.id, e.target.value)} required={question.required} className="h-4 w-4 text-blue-600 focus:ring-blue-500"/>
                            <span>{option}</span>
                        </label>
                    ))}
                </div>
            )
        case QuestionType.CHECKBOX:
            const handleCheckboxChange = (option: string, isChecked: boolean) => {
                const currentValues = (Array.isArray(value) ? value : []) as string[];
                let newValues: string[] = isChecked ? [...currentValues, option] : currentValues.filter(v => v !== option);
                onChange(question.id, newValues);
            };
            return (
                <div className="space-y-2">
                    {question.options?.map(option => (
                         <label key={option} className="flex items-center space-x-3 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
                            <input type="checkbox" value={option} checked={Array.isArray(value) && value.includes(option)} onChange={e => handleCheckboxChange(option, e.target.checked)} className="h-4 w-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"/>
                            <span>{option}</span>
                        </label>
                    ))}
                </div>
            );
        default:
            return <p>Unsupported question type</p>
    }
}

const Stepper: React.FC<{ steps: string[], currentStep: number }> = ({ steps, currentStep }) => {
    return (
        <nav aria-label="Progress">
            <ol role="list" className="flex items-center">
                {steps.map((step, stepIdx) => (
                    <li key={step} className={`relative ${stepIdx !== steps.length - 1 ? 'pr-8 sm:pr-20' : ''}`}>
                        {stepIdx < currentStep ? (
                            <>
                                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                                    <div className="h-0.5 w-full bg-blue-600" />
                                </div>
                                <div className="relative flex h-8 w-8 items-center justify-center bg-blue-600 rounded-full">
                                    <Check className="h-5 w-5 text-white" aria-hidden="true" />
                                </div>
                            </>
                        ) : stepIdx === currentStep ? (
                            <>
                                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                                    <div className="h-0.5 w-full bg-gray-200 dark:bg-gray-700" />
                                </div>
                                <div className="relative flex h-8 w-8 items-center justify-center bg-white dark:bg-gray-800 border-2 border-blue-600 rounded-full" aria-current="step">
                                    <span className="h-2.5 w-2.5 bg-blue-600 rounded-full" aria-hidden="true" />
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                                    <div className="h-0.5 w-full bg-gray-200 dark:bg-gray-700" />
                                </div>
                                <div className="group relative flex h-8 w-8 items-center justify-center bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-full">
                                    <span className="h-2.5 w-2.5 bg-transparent rounded-full" aria-hidden="true" />
                                </div>
                            </>
                        )}
                         <span className="absolute top-10 w-max -ml-2 text-xs font-semibold text-gray-600 dark:text-gray-300">{step}</span>
                    </li>
                ))}
            </ol>
        </nav>
    );
}

export const CreateSubmission: React.FC = () => {
    const { formId, submissionId } = useParams<{ formId?: string, submissionId?: string }>();
    const navigate = useNavigate();
    const [form, setForm] = useState<Form | null>(null);
    const [submission, setSubmission] = useState<Submission | null>(null);
    const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
    const [currentStep, setCurrentStep] = useState(0);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        const fetchInitialData = async () => {
          setLoading(true);
          if (submissionId) { // Editing an existing submission
            const { data: fullSub } = await supabase.fetchFullSubmissionById(submissionId);
            if(fullSub) {
                setForm(fullSub.form);
                setSubmission(fullSub.submission);
                const initialAnswers = fullSub.answers.reduce((acc, ans) => {
                    acc[ans.question_id] = ans.value;
                    return acc;
                }, {} as Record<string, string | string[]>);
                setAnswers(initialAnswers);
            }
          } else if (formId) { // Creating a new submission
            const { data } = await supabase.fetchFormById(formId);
            setForm(data);
          }
          setLoading(false);
        };
        fetchInitialData();
    }, [formId, submissionId]);
    
    const visibleSections = useMemo(() => {
        return form ? form.sections.filter(section => isVisible(section, answers)) : [];
    }, [form, answers]);

    useEffect(() => {
        if (!form) return;
        const currentVisibleSectionId = visibleSections[currentStep]?.id;
        if (!currentVisibleSectionId && currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    }, [visibleSections, currentStep, form]);

    // Effect to clear answers of questions that become hidden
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
    
    const handleNext = () => {
        if (currentStep < visibleSections.length - 1) {
            setCurrentStep(currentStep + 1);
        }
    };
    
    const handlePrevious = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };
      
    const handleSave = async (status: SubmissionStatus) => {
        if (!form) return;
        
        setSaving(true);
        let currentSubmissionId = submission?.id;
        
        if (currentSubmissionId) { // Update existing submission
            await supabase.from('submissions').update({ status, submitted_at: new Date().toISOString() }, { eq: { column: 'id', value: currentSubmissionId }});
        } else { // Create new submission
            const submissionData = {
                form_id: form.id,
                user_id: 'user-manual-entry',
                submitted_at: new Date().toISOString(),
                status: status,
                form_title: form.title,
            };
            const { data: submissionResult } = await supabase.from('submissions').insert(submissionData);
            if (submissionResult && submissionResult.length > 0) {
                currentSubmissionId = submissionResult[0].id;
                setSubmission(submissionResult[0]);
            }
        }

        if (currentSubmissionId) {
            const answerData = Object.entries(answers).map(([questionId, value]) => ({
                submission_id: currentSubmissionId,
                question_id: questionId,
                value
            }));
            await supabase.from('answers').insert(answerData);
        }
        setSaving(false);
        if (status === 'Submitted') {
            setSubmitted(true);
        } else {
            navigate(`/applications`);
        }
    };

    if (loading) return <div>Loading application...</div>;
    if (!form) return <div>Form not found.</div>;
    
    if (submitted) {
        return (
          <div className="max-w-2xl mx-auto text-center py-20">
              <h2 className="text-3xl font-bold text-green-600">Thank You!</h2>
              <p className="mt-4 text-lg">Your application has been submitted.</p>
          </div>
        )
    }

    const currentSection = visibleSections[currentStep];

    return (
        <div className="max-w-4xl mx-auto">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg">
                <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">{form.title}</h1>
                <p className="text-gray-600 dark:text-gray-400 mb-8">{submissionId ? 'Edit your application' : 'Fill out the form section by section.'}</p>
                <div className="mb-12 pt-4">
                    <Stepper steps={visibleSections.map(s => s.title)} currentStep={currentStep}/>
                </div>
                
                {currentSection && (
                    <div className="mb-8">
                        <h2 className="text-2xl font-semibold border-b-2 border-gray-200 dark:border-gray-700 pb-2 mb-6 text-gray-800 dark:text-gray-100">{currentSection.title}</h2>
                        <div className="space-y-6">
                            {currentSection.questions.filter(q => isVisible(q, answers)).map(question => (
                                <div key={question.id}>
                                    <label className="block font-medium mb-2 text-gray-700 dark:text-gray-300">
                                        {question.text} {question.required && <span className="text-red-500">*</span>}
                                    </label>
                                    <QuestionInput question={question} value={answers[question.id] || ''} onChange={handleAnswerChange} />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="flex justify-between mt-8">
                    <button onClick={handlePrevious} disabled={currentStep === 0 || saving} className="bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 px-6 py-2 rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed">
                        Previous
                    </button>
                    
                    <div className="flex space-x-2">
                         <button onClick={() => handleSave('Draft')} disabled={saving} className="bg-gray-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-gray-600 disabled:bg-gray-400">
                            {saving ? 'Saving...' : 'Save Draft'}
                        </button>
                        {currentStep < visibleSections.length - 1 ? (
                            <button onClick={handleNext} disabled={saving} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700">
                                Next
                            </button>
                        ) : (
                            <button onClick={() => handleSave('Submitted')} disabled={saving} className="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-700 disabled:bg-green-400">
                                {saving ? 'Submitting...' : 'Submit Application'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};