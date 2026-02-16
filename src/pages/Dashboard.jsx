import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { formatCurrency } from '../utils/helpers';
import { TrendingUp, FileText, DollarSign, AlertCircle, Plus } from 'lucide-react';

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await api.get('/invoices/stats');
            setStats(response.data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    const statCards = [
        {
            name: 'Total Sales',
            value: formatCurrency(stats?.totalSales || 0),
            icon: DollarSign,
            color: 'bg-green-500',
        },
        {
            name: 'Today\'s Sales',
            value: formatCurrency(stats?.todaySales || 0),
            icon: TrendingUp,
            color: 'bg-blue-500',
        },
        {
            name: 'Total Invoices',
            value: stats?.totalInvoices || 0,
            icon: FileText,
            color: 'bg-purple-500',
        },
        {
            name: 'Pending Payments',
            value: formatCurrency(stats?.pendingPayments || 0),
            icon: AlertCircle,
            color: 'bg-orange-500',
        },
    ];

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <Link to="/invoices/create" className="btn btn-primary flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    New Invoice
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <div key={stat.name} className="card">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                                    <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                                </div>
                                <div className={`${stat.color} p-3 rounded-lg`}>
                                    <Icon className="h-6 w-6 text-white" />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="card">
                    <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
                    <div className="space-y-2">
                        <Link to="/invoices/create" className="block p-3 hover:bg-gray-50 rounded-lg transition">
                            <div className="flex items-center">
                                <FileText className="h-5 w-5 text-primary-600 mr-3" />
                                <span className="text-gray-700">Create New Invoice</span>
                            </div>
                        </Link>
                        <Link to="/customers" className="block p-3 hover:bg-gray-50 rounded-lg transition">
                            <div className="flex items-center">
                                <Plus className="h-5 w-5 text-primary-600 mr-3" />
                                <span className="text-gray-700">Add Customer</span>
                            </div>
                        </Link>
                        <Link to="/products" className="block p-3 hover:bg-gray-50 rounded-lg transition">
                            <div className="flex items-center">
                                <Plus className="h-5 w-5 text-primary-600 mr-3" />
                                <span className="text-gray-700">Add Product</span>
                            </div>
                        </Link>
                    </div>
                </div>

                <div className="card">
                    <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
                    <p className="text-gray-600">Today's Invoices: {stats?.todayInvoices || 0}</p>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
