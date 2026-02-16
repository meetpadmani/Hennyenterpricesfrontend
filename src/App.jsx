import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import { useState, useEffect } from 'react';
import api from './utils/api';

// Pages
import SetupAdmin from './pages/SetupAdmin';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CompanySettings from './pages/CompanySettings';
import Customers from './pages/Customers';
import Products from './pages/Products';
import CreateInvoice from './pages/CreateInvoice';
import InvoiceList from './pages/InvoiceList';
import InvoiceView from './pages/InvoiceView';
import Layout from './components/Layout';

function App() {
    const [adminExists, setAdminExists] = useState(null);

    useEffect(() => {
        checkAdmin();
    }, []);

    const checkAdmin = async () => {
        try {
            const response = await api.get('/auth/check-admin');
            setAdminExists(response.data.adminExists);
        } catch (error) {
            console.error('Error checking admin:', error);
        }
    };

    if (adminExists === null) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <AuthProvider>
            <BrowserRouter>
                <Toaster position="top-right" />
                <Routes>
                    {!adminExists ? (
                        <>
                            <Route path="/setup" element={<SetupAdmin onSetup={() => setAdminExists(true)} />} />
                            <Route path="*" element={<Navigate to="/setup" replace />} />
                        </>
                    ) : (
                        <>
                            <Route path="/login" element={<Login />} />
                            <Route
                                path="/"
                                element={
                                    <ProtectedRoute>
                                        <Layout />
                                    </ProtectedRoute>
                                }
                            >
                                <Route index element={<Dashboard />} />
                                <Route path="company" element={<CompanySettings />} />
                                <Route path="customers" element={<Customers />} />
                                <Route path="products" element={<Products />} />
                                <Route path="invoices" element={<InvoiceList />} />
                                <Route path="invoices/create" element={<CreateInvoice />} />
                                <Route path="invoices/:id" element={<InvoiceView />} />
                            </Route>
                        </>
                    )}
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
