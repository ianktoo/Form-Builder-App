
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Submission, SubmissionStatus } from '../types';
import { supabase } from '../services/supabaseClient';
import { Eye, Plus, Edit } from 'lucide-react';

const statusColors: Record<SubmissionStatus, string> = {
    Draft: 'bg-gray-200 text-gray-800',
    Submitted: 'bg-blue-200 text-blue-800',
    'In Review': 'bg-yellow-200 text-yellow-800',
    Approved: 'bg-green-200 text-green-800',
    Rejected: 'bg-red-200 text-red-800',
};

const StatusBadge: React.FC<{ status: SubmissionStatus }> = ({ status }) => {
    return (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusColors[status]}`}>
            {status}
        </span>
    );
};

export const ApplicationsList: React.FC = () => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubmissions = async () => {
      setLoading(true);
      const { data } = await supabase.from('submissions').select();
      if(data) setSubmissions(data as Submission[]);
      setLoading(false);
    };
    fetchSubmissions();
  }, []);

  if (loading) return <div>Loading applications...</div>;

  return (
    <div className="container mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">My Applications</h1>
        <Link 
            to="/create-application/1" 
            className="flex items-center bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
            <Plus className="w-5 h-5 mr-2" />
            Start New Application
        </Link>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="p-4 font-semibold">Application Name</th>
              <th className="p-4 font-semibold">Submitted At</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {submissions.map(submission => (
              <tr key={submission.id} className="border-b border-gray-200 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="p-4">{submission.form_title || 'N/A'}</td>
                <td className="p-4">{new Date(submission.submitted_at).toLocaleString()}</td>
                <td className="p-4">
                    <StatusBadge status={submission.status} />
                </td>
                <td className="p-4 flex items-center space-x-4">
                  <Link to={`/application/${submission.id}`} className="flex items-center text-blue-600 hover:underline">
                    <Eye className="w-4 h-4 mr-1"/> View Details
                  </Link>
                   {submission.status === 'Draft' && (
                     <Link to={`/edit-application/${submission.id}`} className="flex items-center text-green-600 hover:underline">
                        <Edit className="w-4 h-4 mr-1"/> Continue Application
                    </Link>
                   )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
