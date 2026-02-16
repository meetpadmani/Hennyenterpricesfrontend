import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    Building2,
    Users,
    Package,
    FileText,
    LogOut,
    Menu,
    X,
} from 'lucide-react';
import { useState } from 'react';

const Layout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navigation = [
        { name: 'Dashboard', href: '/', icon: LayoutDashboard },
        { name: 'Company Settings', href: '/company', icon: Building2 },
        { name: 'Customers', href: '/customers', icon: Users },
        { name: 'Products', href: '/products', icon: Package },
        { name: 'Invoices', href: '/invoices', icon: FileText },
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Sidebar for desktop */}
            <div className="hidden md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col">
                <div className="flex flex-col flex-grow bg-primary-700 pt-5 overflow-y-auto">
                    <div className="flex items-center flex-shrink-0 px-4">
                        <h1 className="text-white text-xl font-bold">Invoice System</h1>
                    </div>
                    <nav className="mt-8 flex-1 px-2 space-y-1">
                        {navigation.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.href;
                            return (
                                <Link
                                    key={item.name}
                                    to={item.href}
                                    className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md ${isActive
                                            ? 'bg-primary-800 text-white'
                                            : 'text-primary-100 hover:bg-primary-600'
                                        }`}
                                >
                                    <Icon className="mr-3 h-5 w-5" />
                                    {item.name}
                                </Link>
                            );
                        })}
                    </nav>
                    <div className="flex-shrink-0 flex border-t border-primary-800 p-4">
                        <div className="flex items-center w-full">
                            <div className="flex-1">
                                <p className="text-sm font-medium text-white">{user?.email}</p>
                                <p className="text-xs text-primary-200">{user?.role}</p>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="ml-3 text-primary-200 hover:text-white"
                            >
                                <LogOut className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile sidebar */}
            <div className="md:hidden">
                <div className="fixed top-0 left-0 right-0 bg-primary-700 z-40 flex items-center justify-between px-4 py-3">
                    <h1 className="text-white text-lg font-bold">Invoice System</h1>
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="text-white"
                    >
                        {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </button>
                </div>

                {sidebarOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 z-30 pt-14">
                        <div className="fixed inset-y-0 left-0 w-64 bg-primary-700 pt-14">
                            <nav className="px-2 space-y-1">
                                {navigation.map((item) => {
                                    const Icon = item.icon;
                                    const isActive = location.pathname === item.href;
                                    return (
                                        <Link
                                            key={item.name}
                                            to={item.href}
                                            onClick={() => setSidebarOpen(false)}
                                            className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md ${isActive
                                                    ? 'bg-primary-800 text-white'
                                                    : 'text-primary-100 hover:bg-primary-600'
                                                }`}
                                        >
                                            <Icon className="mr-3 h-5 w-5" />
                                            {item.name}
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>
                    </div>
                )}
            </div>

            {/* Main content */}
            <div className="md:pl-64 flex flex-col flex-1">
                <main className="flex-1 pt-14 md:pt-0">
                    <div className="py-6">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                            <Outlet />
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
