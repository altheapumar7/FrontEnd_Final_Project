import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/auth/Login';
import Dashboard from './components/dashboard/Dashboard';
import StudentsList from './components/dashboard/StudentsList';
import CoursesList from './components/dashboard/CoursesList';

const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    if (!token) {
        return <Navigate to="/" replace />;
    }
    return children;
};

function App() {
    return (
        <Router>
            <Routes>
                {/* Public Route */}
                <Route path="/" element={<Login />} />

                {/* Protected Routes */}
                <Route path="/dashboard" element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                } />
                <Route path="/students" element={
                    <ProtectedRoute>
                        <StudentsList />
                    </ProtectedRoute>
                } />
                <Route path="/courses" element={
                    <ProtectedRoute>
                        <CoursesList />
                    </ProtectedRoute>
                } />

                {/* Fallback — unknown routes → login */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
}

export default App;