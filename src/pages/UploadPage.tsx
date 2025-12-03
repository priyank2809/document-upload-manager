import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { FileUploader } from '../components/upload/FileUploader';
import './UploadPage.css';

export const UploadPage: React.FC = () => {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className="upload-page">
            <header className="page-header">
                <div className="header-content">
                    <div className="header-left">
                        <h1>📄 Document Manager</h1>
                        {user && <p className="welcome-text">Welcome, {user.name}!</p>}
                    </div>

                    <div className="header-right">
                        <div className="user-info">
                            <div className="user-avatar">
                                {user?.name?.charAt(0).toUpperCase() || 'U'}
                            </div>
                            <span className="user-email">{user?.email}</span>
                        </div>
                        <button onClick={handleLogout} className="logout-button">
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="page-content">
                <FileUploader />
            </main>

            <footer className="page-footer">
                <p>
                    Secure Document Upload System • {new Date().getFullYear()} •
                    Powered by React & TypeScript
                </p>
            </footer>
        </div>
    );
};