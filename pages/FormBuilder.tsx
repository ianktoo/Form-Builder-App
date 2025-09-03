
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Form, Section, Question, QuestionType, VisibilityCondition } from '../types';
import { supabase } from '../services/supabaseClient';
import { Plus, Trash2, GripVertical, Save, AlertCircle, Share2, X } from 'lucide-react';

const QuestionOptionsEditor: React.FC<{
  options: string[];
  onChange: (options: string[]) => void;
}> = ({ options, onChange }) => {
  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    onChange(newOptions);
  };

  const handleAddOption = () => {
    onChange([...options, `Option ${options.length + 1}`]);
  };

  const handleRemoveOption = (index: number) => {
    onChange(options.filter((_, i) => i !== index));
  };

  return (
    <div className="mt-4 pl-4 border-l-2 border-gray-200 dark:border-gray-600">
      <h4 className="text-sm font-semibold mb-2 text-gray-600 dark:text-gray-300">Options</h4>
      <div className="space-y-2">
        {options.map((option, index) => (
          <div key={index} className="flex items-center space-x-2">
            <input
              type="text"
              value={option}
              onChange={(e) => handleOptionChange(index, e.target.value)}
              className="w-full bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md px-2 py-1 text-sm"
            />
            <button
              onClick={() => handleRemoveOption(index)}
              className="text-red-500 hover:text-red-700 p-1 rounded-full"
              aria-label={`Remove option ${index + 1}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
      <button onClick={handleAddOption} className="flex items-center text-sm text-blue-600 dark:text-blue-400 hover:underline mt-2">
        <Plus className="w-4 h-4 mr-1"/> Add Option
      </button>
    </div>
  );
};

const ConditionalQuestionLogicEditor: React.FC<{
    question: Question;
    form: Form;
    onUpdate: (condition: VisibilityCondition | undefined) => void;
    onClose: () => void;
}> = ({ question, form, onUpdate, onClose }) => {
    const [condition, setCondition] = useState<VisibilityCondition | undefined>(question.visibilityCondition);

    const availableQuestions = form.sections
        .flatMap(s => s.questions)
        .filter(q => q.id !== question.id && q.type === QuestionType.MULTIPLE_CHOICE && q.order < question.order);

    const selectedQuestion = availableQuestions.find(q => q.id === condition?.questionId);

    const handleSave = () => {
        onUpdate(condition);
        onClose();
    };
    
    const handleRemove = () => {
        setCondition(undefined);
        onUpdate(undefined);
        onClose();
    }

    return (
        <div className="mt-4 p-4 border-t-2 border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 rounded-b-lg">
             <div className="flex justify-between items-center mb-3">
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200">Conditional Logic</h4>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600">
                    <X className="w-4 h-4"/>
                </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Show this question only when...</p>
            <div className="space-y-2">
                 <select
                    value={condition?.questionId || ''}
                    onChange={e => setCondition({ questionId: e.target.value, operator: 'equals', value: '' })}
                    className="w-full px-2 py-1 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md text-sm"
                >
                    <option value="" disabled>Select a question</option>
                    {availableQuestions.map(q => <option key={q.id} value={q.id}>{q.text}</option>)}
                </select>
                {condition?.questionId && (
                    <>
                        <select
                            value={condition.operator}
                            onChange={e => setCondition({...condition, operator: e.target.value as 'equals' | 'not_equals'})}
                            className="w-full px-2 py-1 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md text-sm"
                        >
                            <option value="equals">Equals</option>
                            <option value="not_equals">Not Equals</option>
                        </select>
                        <select
                            value={condition.value}
                            onChange={e => setCondition({...condition, value: e.target.value})}
                            className="w-full px-2 py-1 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md text-sm"
                        >
                            <option value="" disabled>Select an option</option>
                            {selectedQuestion?.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                    </>
                )}
            </div>
            <div className="flex space-x-2 mt-4">
                <button onClick={handleSave} className="flex-1 text-sm bg-blue-600 text-white px-3 py-1 rounded-md hover:bg-blue-700">Save Logic</button>
                {question.visibilityCondition && <button onClick={handleRemove} className="flex-1 text-sm bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600">Remove Logic</button>}
            </div>
        </div>
    );
};

const ConditionalSectionLogicEditor: React.FC<{
    section: Section;
    form: Form;
    onUpdate: (condition: VisibilityCondition | undefined) => void;
    onClose: () => void;
}> = ({ section, form, onUpdate, onClose }) => {
    const [condition, setCondition] = useState<VisibilityCondition | undefined>(section.visibilityCondition);

    const availableQuestions = form.sections
        .filter(s => s.order < section.order)
        .flatMap(s => s.questions)
        .filter(q => q.type === QuestionType.MULTIPLE_CHOICE);

    const selectedQuestion = availableQuestions.find(q => q.id === condition?.questionId);

    const handleSave = () => {
        onUpdate(condition);
        onClose();
    };
    
    const handleRemove = () => {
        setCondition(undefined);
        onUpdate(undefined);
        onClose();
    }

    return (
        <div className="mt-4 p-4 border-t-2 border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 rounded-b-lg">
             <div className="flex justify-between items-center mb-3">
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200">Conditional Logic</h4>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600">
                    <X className="w-4 h-4"/>
                </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Show this section only when...</p>
            <div className="space-y-2">
                 <select
                    value={condition?.questionId || ''}
                    onChange={e => setCondition({ questionId: e.target.value, operator: 'equals', value: '' })}
                    className="w-full px-2 py-1 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md text-sm"
                >
                    <option value="" disabled>Select a question</option>
                    {availableQuestions.map(q => <option key={q.id} value={q.id}>{q.text}</option>)}
                </select>
                {condition?.questionId && (
                    <>
                        <select
                            value={condition.operator}
                            onChange={e => setCondition({...condition, operator: e.target.value as 'equals' | 'not_equals'})}
                            className="w-full px-2 py-1 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md text-sm"
                        >
                            <option value="equals">Equals</option>
                            <option value="not_equals">Not Equals</option>
                        </select>
                        <select
                            value={condition.value}
                            onChange={e => setCondition({...condition, value: e.target.value})}
                            className="w-full px-2 py-1 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md text-sm"
                        >
                            <option value="" disabled>Select an option</option>
                            {selectedQuestion?.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                    </>
                )}
            </div>
            <div className="flex space-x-2 mt-4">
                <button onClick={handleSave} className="flex-1 text-sm bg-blue-600 text-white px-3 py-1 rounded-md hover:bg-blue-700">Save Logic</button>
                {section.visibilityCondition && <button onClick={handleRemove} className="flex-1 text-sm bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600">Remove Logic</button>}
            </div>
        </div>
    );
};

const SectionNavigator: React.FC<{ sections: Section[] }> = ({ sections }) => {
    const scrollToSection = (sectionId: string) => {
        document.getElementById(`section-${sectionId}`)?.scrollIntoView({ behavior: 'smooth' });
    }
    return (
        <aside className="w-56 flex-shrink-0 sticky top-8 self-start">
            <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-md">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">Sections</h3>
                <ul className="space-y-2">
                    {sections.map(section => (
                        <li key={section.id}>
                            <a 
                                href={`#section-${section.id}`} 
                                onClick={(e) => { e.preventDefault(); scrollToSection(section.id); }}
                                className="block text-sm text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 truncate"
                                title={section.title}
                            >
                                {section.title}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </aside>
    );
};

export const FormBuilder: React.FC = () => {
  const { formId } = useParams<{ formId: string }>();
  const [form, setForm] = useState<Form | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingQuestionLogicFor, setEditingQuestionLogicFor] = useState<string | null>(null);
  const [editingSectionLogicFor, setEditingSectionLogicFor] = useState<string | null>(null);
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);

  useEffect(() => {
    const fetchForm = async () => {
      if (!formId) return;
      setLoading(true);
      const { data, error } = await supabase.fetchFormById(formId);
      if (error) {
        setError(error.message);
      } else if (data) {
        // Ensure sections and questions are sorted by order
        const sortedSections = data.sections.sort((a, b) => a.order - b.order).map(section => ({
            ...section,
            questions: section.questions.sort((a, b) => a.order - b.order)
        }));
        setForm({ ...data, sections: sortedSections });
      }
      setLoading(false);
    };
    fetchForm();
  }, [formId]);

  const handleDragStart = (e: React.DragEvent, id: string, type: 'section' | 'question', sectionId?: string) => {
    e.dataTransfer.setData('id', id);
    e.dataTransfer.setData('type', type);
    if (sectionId) {
        e.dataTransfer.setData('sectionId', sectionId);
    }
    // Timeout helps prevent visual glitch
    setTimeout(() => setDraggedItemId(id), 0);
  };

  const handleDragEnd = () => {
      setDraggedItemId(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetId: string, type: 'section' | 'question', sectionId?: string) => {
    e.preventDefault();
    const draggedId = e.dataTransfer.getData('id');
    const draggedType = e.dataTransfer.getData('type') as 'section' | 'question';

    if (draggedType !== type || !form || draggedId === targetId) {
        handleDragEnd();
        return;
    }

    if (type === 'section') {
        const sections = [...form.sections];
        const draggedIndex = sections.findIndex(s => s.id === draggedId);
        const targetIndex = sections.findIndex(s => s.id === targetId);
        
        if (draggedIndex === -1 || targetIndex === -1) return;

        const [draggedItem] = sections.splice(draggedIndex, 1);
        sections.splice(targetIndex, 0, draggedItem);
        
        const updatedSections = sections.map((s, index) => ({ ...s, order: index + 1 }));
        setForm({ ...form, sections: updatedSections });
    } else if (type === 'question' && sectionId) {
        const draggedSectionId = e.dataTransfer.getData('sectionId');
        if (draggedSectionId !== sectionId) return; // Prevent dragging between sections

        const updatedSections = form.sections.map(s => {
            if (s.id === sectionId) {
                const questions = [...s.questions];
                const draggedIndex = questions.findIndex(q => q.id === draggedId);
                const targetIndex = questions.findIndex(q => q.id === targetId);

                if (draggedIndex === -1 || targetIndex === -1) return s;

                const [draggedItem] = questions.splice(draggedIndex, 1);
                questions.splice(targetIndex, 0, draggedItem);
                
                const updatedQuestions = questions.map((q, index) => ({ ...q, order: index + 1 }));
                return { ...s, questions: updatedQuestions };
            }
            return s;
        });
        setForm({ ...form, sections: updatedSections });
    }
    handleDragEnd();
  };

  const handleUpdateFormTitle = (title: string) => {
    if (form) setForm({ ...form, title });
  };

  const handleUpdateSection = (sectionId: string, updates: Partial<Section>) => {
    if (form) {
      const updatedSections = form.sections.map(s =>
        s.id === sectionId ? { ...s, ...updates } : s
      );
      setForm({ ...form, sections: updatedSections });
    }
  };
  
  const handleAddSection = () => {
    if (form) {
        const newSection: Section = {
            id: `s${Date.now()}`,
            form_id: form.id,
            title: 'New Section',
            order: form.sections.length + 1,
            questions: []
        };
        setForm({...form, sections: [...form.sections, newSection]});
    }
  };
  
  const handleRemoveSection = (sectionId: string) => {
     if(form) {
        const updatedSections = form.sections
            .filter(s => s.id !== sectionId)
            .map((s, index) => ({ ...s, order: index + 1 })); // Re-order remaining
        setForm({...form, sections: updatedSections});
     }
  };
  
  const handleAddQuestion = (sectionId: string) => {
      if(form) {
          const newQuestion: Question = {
              id: `q${Date.now()}`,
              section_id: sectionId,
              text: 'New Question',
              type: QuestionType.TEXT,
              required: false,
              order: (form.sections.find(s => s.id === sectionId)?.questions.length || 0) + 1
          };
          const updatedSections = form.sections.map(s => 
            s.id === sectionId ? {...s, questions: [...s.questions, newQuestion]} : s
          );
          setForm({...form, sections: updatedSections});
      }
  };

  const handleRemoveQuestion = (sectionId: string, questionId: string) => {
      if(form) {
          const updatedSections = form.sections.map(s => {
              if (s.id === sectionId) {
                  const updatedQuestions = s.questions
                    .filter(q => q.id !== questionId)
                    .map((q, index) => ({ ...q, order: index + 1 })); // Re-order remaining
                  return {...s, questions: updatedQuestions};
              }
              return s;
          });
          setForm({...form, sections: updatedSections});
      }
  };
  
  const handleUpdateQuestion = (sectionId: string, questionId: string, updates: Partial<Question>) => {
      if(form) {
          const updatedSections = form.sections.map(s => {
              if(s.id === sectionId) {
                  const updatedQuestions = s.questions.map(q => {
                      if (q.id === questionId) {
                          const newQuestion = { ...q, ...updates };
                          
                          const isOptionBased = newQuestion.type === QuestionType.MULTIPLE_CHOICE || newQuestion.type === QuestionType.CHECKBOX;

                          if (isOptionBased) {
                              if (!Array.isArray(newQuestion.options)) {
                                  newQuestion.options = ['Option 1'];
                              }
                          } else {
                              delete newQuestion.options;
                          }
                          return newQuestion;
                      }
                      return q;
                  });
                  return {...s, questions: updatedQuestions};
              }
              return s;
          });
          setForm({...form, sections: updatedSections});
      }
  };

  const handleSaveForm = async () => {
    if (!form) return;
    setSaving(true);
    setError(null);
    const { error } = await supabase.from('forms').update(form, { eq: { column: 'id', value: form.id } });
    if (error) {
      setError(error.message);
    } else {
      console.log('Form saved successfully');
    }
    setSaving(false);
  };

  if (loading) return <div className="flex justify-center items-center h-full">Loading...</div>;
  if (error) return <div className="text-red-500">Error: {error}</div>;
  if (!form) return <div>Form not found.</div>;

  return (
    <div className="container mx-auto max-w-6xl">
        <div className="flex justify-between items-center mb-8">
            <input
                type="text"
                value={form.title}
                onChange={(e) => handleUpdateFormTitle(e.target.value)}
                className="text-4xl font-bold bg-transparent border-b-2 border-transparent focus:border-blue-500 focus:outline-none w-full text-gray-900 dark:text-white"
            />
            <button onClick={handleSaveForm} disabled={saving} className="flex items-center bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-blue-400 transition-colors flex-shrink-0">
                <Save className="w-5 h-5 mr-2" />
                {saving ? 'Saving...' : 'Save Form'}
            </button>
        </div>
        <div className="flex items-start space-x-8">
            <SectionNavigator sections={form.sections} />
            <div className="flex-grow max-w-4xl">
                {form.sections.map((section) => (
                    <div 
                        key={section.id} 
                        id={`section-${section.id}`} 
                        className={`mb-8 bg-white dark:bg-gray-800 rounded-xl shadow-md scroll-mt-8 transition-opacity ${draggedItemId === section.id ? 'opacity-50' : ''}`}
                        draggable
                        onDragStart={(e) => handleDragStart(e, section.id, 'section')}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, section.id, 'section')}
                        onDragEnd={handleDragEnd}
                    >
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center w-full">
                                    <GripVertical className="w-6 h-6 mr-2 text-gray-400 cursor-grab" />
                                    <input
                                        type="text"
                                        value={section.title}
                                        onChange={(e) => handleUpdateSection(section.id, { title: e.target.value })}
                                        className="text-2xl font-semibold bg-transparent border-b-2 border-transparent focus:border-blue-500 focus:outline-none w-full text-gray-800 dark:text-gray-100"
                                    />
                                </div>
                                <div className="flex items-center space-x-2">
                                     <button 
                                        onClick={() => setEditingSectionLogicFor(editingSectionLogicFor === section.id ? null : section.id)} 
                                        className={`p-1 rounded-full ${section.visibilityCondition ? 'text-blue-500 bg-blue-100 dark:bg-blue-900/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'}`}
                                        title="Conditional Logic for Section"
                                    >
                                        <Share2 className="w-5 h-5" />
                                    </button>
                                    <button onClick={() => handleRemoveSection(section.id)} className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50">
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                            
                            <div className="space-y-4">
                                {section.questions.map((question) => (
                                    <div 
                                        key={question.id} 
                                        className={`border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-700/50 transition-opacity ${draggedItemId === question.id ? 'opacity-50' : ''}`}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, question.id, 'question', section.id)}
                                        onDragOver={handleDragOver}
                                        onDrop={(e) => handleDrop(e, question.id, 'question', section.id)}
                                        onDragEnd={handleDragEnd}
                                    >
                                        <div className="p-4 flex items-start space-x-4">
                                            <GripVertical className="w-5 h-5 mt-2 text-gray-400 cursor-grab" />
                                            <div className="flex-grow">
                                                <input
                                                    type="text"
                                                    value={question.text}
                                                    onChange={(e) => handleUpdateQuestion(section.id, question.id, { text: e.target.value })}
                                                    placeholder="Question text"
                                                    className="w-full bg-transparent focus:outline-none mb-2 text-gray-900 dark:text-white"
                                                />
                                                <div className="flex items-center space-x-4">
                                                <select value={question.type} onChange={e => handleUpdateQuestion(section.id, question.id, { type: e.target.value as QuestionType })} className="px-2 py-1 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md text-sm">
                                                    {Object.values(QuestionType).map(type => <option key={type} value={type}>{type.replace('_', ' ').toUpperCase()}</option>)}
                                                </select>
                                                <label className="flex items-center text-sm space-x-2 text-gray-600 dark:text-gray-300">
                                                    <input type="checkbox" checked={question.required} onChange={e => handleUpdateQuestion(section.id, question.id, { required: e.target.checked })} className="rounded"/>
                                                    <span>Required</span>
                                                </label>
                                                </div>
                                                {(question.type === QuestionType.MULTIPLE_CHOICE || question.type === QuestionType.CHECKBOX) && (
                                                    <QuestionOptionsEditor
                                                        options={question.options || []}
                                                        onChange={(newOptions) => handleUpdateQuestion(section.id, question.id, { options: newOptions })}
                                                    />
                                                )}
                                            </div>
                                            <div className="flex flex-col space-y-2">
                                                <button 
                                                    onClick={() => setEditingQuestionLogicFor(editingQuestionLogicFor === question.id ? null : question.id)} 
                                                    className={`p-1 rounded-full ${question.visibilityCondition ? 'text-blue-500 bg-blue-100 dark:bg-blue-900/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'}`}
                                                    title="Conditional Logic"
                                                >
                                                    <Share2 className="w-5 h-5" />
                                                </button>
                                                <button onClick={() => handleRemoveQuestion(section.id, question.id)} className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50">
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </div>
                                        {editingQuestionLogicFor === question.id && (
                                            <ConditionalQuestionLogicEditor 
                                                question={question}
                                                form={form}
                                                onUpdate={(condition) => handleUpdateQuestion(section.id, question.id, { visibilityCondition: condition })}
                                                onClose={() => setEditingQuestionLogicFor(null)}
                                            />
                                        )}
                                    </div>
                                ))}
                                <button onClick={() => handleAddQuestion(section.id)} className="flex items-center text-sm text-blue-600 dark:text-blue-400 hover:underline mt-4">
                                        <Plus className="w-4 h-4 mr-1"/> Add Question
                                    </button>
                            </div>
                        </div>
                        {editingSectionLogicFor === section.id && (
                           <ConditionalSectionLogicEditor
                                section={section}
                                form={form}
                                onUpdate={(condition) => handleUpdateSection(section.id, { visibilityCondition: condition })}
                                onClose={() => setEditingSectionLogicFor(null)}
                           />
                        )}
                    </div>
                ))}
                <button onClick={handleAddSection} className="w-full flex items-center justify-center py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors">
                    <Plus className="w-5 h-5 mr-2"/> Add Section
                </button>
            </div>
        </div>
      {error && <div className="mt-4 p-4 bg-red-100 text-red-700 rounded-lg flex items-center"><AlertCircle className="w-5 h-5 mr-2"/> {error}</div>}
    </div>
  );
};
