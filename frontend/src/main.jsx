import React from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './ui/Toast.jsx';
import { SearchProvider } from './ui/SearchContext.jsx';
import AppLayout from './ui/AppLayout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Applications from './pages/Applications.jsx';
import Reminders from './pages/Reminders.jsx';
import Documents from './pages/Documents.jsx';
import Companies from './pages/Companies.jsx';
import Portals from './pages/Portals.jsx';
import Login from './pages/Login.jsx';
import './styles.css';

const queryClient = new QueryClient();

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <SearchProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route element={<AppLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="/applications" element={<Applications />} />
                <Route path="/reminders" element={<Reminders />} />
                <Route path="/documents" element={<Documents />} />
                <Route path="/companies" element={<Companies />} />
                <Route path="/portals" element={<Portals />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </SearchProvider>
    </QueryClientProvider>
  </React.StrictMode>,
);
