import React from 'react';
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import FindWorkersPage from './pages/FindWorkersPage';
import AiMatchPage from './pages/AiMatchPage';
import WorkerPublicProfilePage from './pages/WorkerPublicProfilePage';
import LoginPage from './pages/LoginPage';
import WorkerRegisterPage from './pages/WorkerRegisterPage';
import CustomerRegisterPage from './pages/CustomerRegisterPage';
import WorkerDashboard from './pages/WorkerDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-slate-50">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/workers" element={<FindWorkersPage />} />
                <Route path="/ai-match" element={<AiMatchPage />} />
                <Route path="/workers/:identifier" element={<WorkerPublicProfilePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register/worker" element={<WorkerRegisterPage />} />
                <Route path="/register/customer" element={<CustomerRegisterPage />} />

                <Route
                  path="/dashboard/worker"
                  element={
                    <ProtectedRoute allowedRoles={['worker']}>
                      <WorkerDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/customer"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <CustomerDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
