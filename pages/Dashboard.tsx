import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Submission, Form } from '../types';
import { supabase } from '../services/supabaseClient';

export const Dashboard: React.FC = () => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [forms, setForms] = useState<Form[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const submissionsRes = await supabase.from('submissions').select();
      const formsRes = await supabase.from('forms').select();

      // FIX: Cast submissionsRes.data to Submission[] to resolve TypeScript error.
      if (submissionsRes.data) setSubmissions(submissionsRes.data as Submission[]);
      // FIX: Cast formsRes.data to Form[] to resolve TypeScript error.
      if (formsRes.data) setForms(formsRes.data as Form[]);

      setLoading(false);
    };
    fetchData();
  }, []);

  const submissionsByForm = forms.map(form => ({
    name: form.title,
    submissions: submissions.filter(s => s.form_id === form.id).length,
  }));
  
  const submissionsByDate = submissions.reduce((acc, submission) => {
    const date = new Date(submission.submitted_at).toLocaleDateString();
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const dateChartData = Object.keys(submissionsByDate).map(date => ({
    date,
    count: submissionsByDate[date]
  })).sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());


  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div className="container mx-auto">
      <h1 className="text-4xl font-bold mb-8 text-gray-900 dark:text-white">Dashboard</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Submissions per Form</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={submissionsByForm}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(31, 41, 55, 0.8)',
                  borderColor: 'rgba(55, 65, 81, 1)'
                }}
                labelStyle={{ color: '#f3f4f6' }}
              />
              <Legend />
              <Bar dataKey="submissions" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Daily Submissions</h2>
            <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dateChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(31, 41, 55, 0.8)',
                  borderColor: 'rgba(55, 65, 81, 1)'
                }}
                labelStyle={{ color: '#f3f4f6' }}
              />
              <Legend />
              <Bar dataKey="count" name="Submissions" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
