import { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Save, Upload } from 'lucide-react';
import { getLogoUrl } from '../utils/helpers';

const CompanySettings = () => {
    const [formData, setFormData] = useState({
        name: '',
        gstNumber: '',
        address: '',
        phone: '',
        email: '',
    });
    const [logo, setLogo] = useState(null);
    const [logoPreview, setLogoPreview] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchCompanySettings();
    }, []);

    const fetchCompanySettings = async () => {
        try {
            const response = await api.get('/company');
            setFormData(response.data);
            if (response.data.logo) {
                setLogoPreview(getLogoUrl(response.data.logo));
            }
        } catch (error) {
            toast.error('Failed to load company settings');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setLogo(file);
            setLogoPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);

        try {
            const data = new FormData();
            data.append('name', formData.name);
            data.append('gstNumber', formData.gstNumber);
            data.append('address', formData.address);
            data.append('phone', formData.phone);
            data.append('email', formData.email);
            if (logo) {
                data.append('logo', logo);
            }

            await api.put('/company', data, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            toast.success('Company settings saved successfully');
        } catch (error) {
            toast.error('Failed to save company settings');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Company Settings</h1>

            <div className="card max-w-2xl">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="label">Company Logo</label>
                        {logoPreview && (
                            <img
                                src={logoPreview}
                                alt="Company Logo"
                                className="w-32 h-32 object-contain mb-4 border rounded"
                            />
                        )}
                        <label className="btn btn-outline cursor-pointer inline-flex items-center gap-2">
                            <Upload className="h-4 w-4" />
                            Upload Logo
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleLogoChange}
                                className="hidden"
                            />
                        </label>
                    </div>

                    <div>
                        <label className="label">Company Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className="input"
                            required
                        />
                    </div>

                    <div>
                        <label className="label">GST Number</label>
                        <input
                            type="text"
                            name="gstNumber"
                            value={formData.gstNumber}
                            onChange={handleChange}
                            className="input"
                        />
                    </div>

                    <div>
                        <label className="label">Address</label>
                        <textarea
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            className="input"
                            rows="3"
                        />
                    </div>

                    <div>
                        <label className="label">Phone</label>
                        <input
                            type="text"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            className="input"
                        />
                    </div>

                    <div>
                        <label className="label">Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="input"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="btn btn-primary flex items-center gap-2 disabled:opacity-50"
                    >
                        <Save className="h-4 w-4" />
                        {saving ? 'Saving...' : 'Save Settings'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CompanySettings;
