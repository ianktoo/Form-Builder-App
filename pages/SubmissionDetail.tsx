
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { FullSubmission, Answer, SubmissionStatus } from '../types';
import { supabase } from '../services/supabaseClient';

const statusColors: Record<SubmissionStatus, { bg: string, text: string, border: string }> = {
    Draft: { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-800 dark:text-gray-200', border: 'border-gray-300 dark:border-gray-600' },
    Submitted: { bg: 'bg-blue-100 dark:bg-blue-900/50', text: 'text-blue-800 dark:text-blue-200', border: 'border-blue-300 dark:border-blue-700' },
    'In Review': { bg: 'bg-yellow-100 dark:bg-yellow-900/50', text: 'text-yellow-800 dark:text-yellow-200', border: 'border-yellow-300 dark:border-yellow-700' },
    Approved: { bg: 'bg-green-100 dark:bg-green-900/50', text: 'text-green-800 dark:text-green-200', border: 'border-green-300 dark:border-green-700' },
    Rejected: { bg: 'bg-red-100 dark:bg-red-900/50', text: 'text-red-800 dark:text-red-200', border: 'border-red-300 dark:border-red-700' },
};

const AdminStatusChanger: React.FC<{
    currentStatus: SubmissionStatus;
    submissionId: string;
    onStatusChange: (newStatus: SubmissionStatus) => void;
}> = ({ currentStatus, submissionId, onStatusChange }) => {
    const [status, setStatus] = useState(currentStatus);
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        const { data } = await supabase.updateSubmissionStatus(submissionId, status);
        if (data) {
            onStatusChange(data.status);
        }
        setSaving(false);
    };

    return (
        <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Admin Actions</h3>
            <div className="mt-4 flex items-center space-x-4">
                <select 
                    value={status}
                    onChange={(e) => setStatus(e.target.value as SubmissionStatus)}
                    className="flex-grow p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                    <option value="Submitted">Submitted</option>
                    <option value="In Review">In Review</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                </select>
                <button 
                    onClick={handleSave} 
                    disabled={saving || status === currentStatus}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {saving ? 'Saving...' : 'Save Status'}
                </button>
            </div>
        </div>
    )
}


export const ApplicationDetail: React.FC = () => {
  const { submissionId } = useParams<{ submissionId: string }>();
  const [fullSubmission, setFullSubmission] = useState<FullSubmission | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubmission = async () => {
      if (!submissionId) return;
      setLoading(true);
      const { data } = await supabase.fetchFullSubmissionById(submissionId);
      setFullSubmission(data);
      setLoading(false);
    };
    fetchSubmission();
  }, [submissionId]);
  
  const getAnswer = (questionId: string): Answer | undefined => {
      return fullSubmission?.answers.find(a => a.question_id === questionId);
  }
  
  const handleStatusChange = (newStatus: SubmissionStatus) => {
    if (fullSubmission) {
        setFullSubmission({
            ...fullSubmission,
            submission: {
                ...fullSubmission.submission,
                status: newStatus,
            }
        });
    }
  }

  if (loading) return <div>Loading application details...</div>;
  if (!fullSubmission) return <div>Application not found.</div>;
  
  const { submission, form } = fullSubmission;
  const statusStyle = statusColors[submission.status];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg">
        <div className="flex justify-between items-start">
            <div>
                <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">{form.title}</h1>
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-8 space-x-4">
                    <span>Submitted by: <span className="font-mono">{submission.user_id}</span></span>
                    <span>|</span>
                    <span>On: {new Date(submission.submitted_at).toLocaleString()}</span>
                </div>
            </div>
            <div className={`px-4 py-2 rounded-lg border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
                <span className="font-semibold">{submission.status}</span>
            </div>
        </div>


        {form.sections.map(section => (
          <div key={section.id} className="mb-8">
            <h2 className="text-2xl font-semibold border-b-2 border-gray-200 dark:border-gray-700 pb-2 mb-6 text-gray-800 dark:text-gray-100">{section.title}</h2>
            <div className="space-y-6">
                {section.questions.map(question => {
                    const answer = getAnswer(question.id);
                    const answerValue = answer?.value;
                    const displayValue = answerValue && (Array.isArray(answerValue) ? answerValue.join(', ') : answerValue);
                    
                    return (
                        <div key={question.id}>
                            <p className="font-medium text-gray-700 dark:text-gray-300">{question.text}</p>
                            <p className="mt-2 text-gray-900 dark:text-white bg-gray-100 dark:bg-gray-700 p-3 rounded-md min-h-[2.5rem] flex items-center">
                                {displayValue || <span className="text-gray-500 italic">No answer provided</span>}
                            </p>
                        </div>
                    );
                })}
            </div>
          </div>
        ))}

        {submission.status !== 'Draft' && (
            <AdminStatusChanger 
                currentStatus={submission.status}
                submissionId={submission.id}
                onStatusChange={handleStatusChange}
            />
        )}
      </div>
    </div>
  );
};
