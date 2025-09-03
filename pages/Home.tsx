
import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, BarChart2, Inbox, Eye } from 'lucide-react';

export const Home: React.FC = () => {
  return (
    <div className="container mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white">Welcome to the Ultimate Form Builder</h1>
        <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">Create, manage, and analyze forms with ease. Everything you need in one place.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <HomeCard
          icon={<FileText className="w-10 h-10 text-blue-500" />}
          title="Form Editor"
          description="Build beautiful, dynamic forms with our intuitive drag-and-drop editor. Customize questions, sections, and validation rules."
          linkTo="/build/1"
          linkText="Start Building"
        />
        <HomeCard
          icon={<Eye className="w-10 h-10 text-green-500" />}
          title="Live Form Preview"
          description="See how your form will look to users. Fill it out and test the submission process."
          linkTo="/form/1"
          linkText="Preview Form"
        />
        <HomeCard
          icon={<BarChart2 className="w-10 h-10 text-purple-500" />}
          title="Analytics Dashboard"
          description="Visualize submission data with interactive charts and metrics. Gain insights into user responses."
          linkTo="/dashboard"
          linkText="View Dashboard"
        />
        <HomeCard
          icon={<Inbox className="w-10 h-10 text-yellow-500" />}
          title="Applications"
          description="Review all applications, check their status, and manage the review process."
          linkTo="/applications"
          linkText="View Applications"
        />
      </div>
    </div>
  );
};

interface HomeCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  linkTo: string;
  linkText: string;
}

const HomeCard: React.FC<HomeCardProps> = ({ icon, title, description, linkTo, linkText }) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg hover:shadow-2xl transition-shadow duration-300 flex flex-col">
      <div className="mb-4">{icon}</div>
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
      <p className="text-gray-600 dark:text-gray-400 flex-grow">{description}</p>
      <Link to={linkTo} className="mt-6 inline-block text-blue-600 dark:text-blue-400 font-semibold hover:underline">
        {linkText} &rarr;
      </Link>
    </div>
  );
};
