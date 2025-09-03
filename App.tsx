import React from 'react';
import { HashRouter, Routes, Route, NavLink } from 'react-router-dom';
import { FormBuilder } from './pages/FormBuilder';
import { Dashboard } from './pages/Dashboard';
import { ApplicationsList } from './pages/SubmissionsList';
import { FormViewer } from './pages/FormViewer';
import { ApplicationDetail } from './pages/SubmissionDetail';
import { Home } from './pages/Home';
import { CreateSubmission } from './pages/CreateSubmission';
import { FileText, BarChart2, Inbox, Home as HomeIcon } from 'lucide-react';

const App: React.FC = () => {
  return (
    <HashRouter>
      <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
        <aside className="w-64 flex-shrink-0 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
          <div className="h-full flex flex-col">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Form Builder</h1>
            </div>
            <nav className="flex-grow p-4 space-y-2">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `flex items-center px-4 py-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`
                }
              >
                <HomeIcon className="w-5 h-5 mr-3" />
                Home
              </NavLink>
              <NavLink
                to="/build/1"
                className={({ isActive }) =>
                  `flex items-center px-4 py-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`
                }
              >
                <FileText className="w-5 h-5 mr-3" />
                Form Editor
              </NavLink>
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `flex items-center px-4 py-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`
                }
              >
                <BarChart2 className="w-5 h-5 mr-3" />
                Dashboard
              </NavLink>
               <NavLink
                to="/applications"
                className={({ isActive }) =>
                  `flex items-center px-4 py-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`
                }
              >
                <Inbox className="w-5 h-5 mr-3" />
                Applications
              </NavLink>
            </nav>
          </div>
        </aside>
        <main className="flex-1 overflow-y-auto p-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/build/:formId" element={<FormBuilder />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/applications" element={<ApplicationsList />} />
            <Route path="/form/:formId" element={<FormViewer />} />
            <Route path="/application/:submissionId" element={<ApplicationDetail />} />
            <Route path="/create-application/:formId" element={<CreateSubmission />} />
            <Route path="/edit-application/:submissionId" element={<CreateSubmission />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  );
};

export default App;