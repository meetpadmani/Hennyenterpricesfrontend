import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Save, Camera } from 'lucide-react';
import { formatCurrency } from '../utils/helpers';
import BarcodeScanner from '../components/BarcodeScanner';

const CreateInvoice = () => {
    const navigate = useNavigate();
    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState('');
    const [selectedProduct, setSelectedProduct] = useState('');
    const [items, setItems] = useState([]);
    const [discount, setDiscount] = useState(0);
    const [status, setStatus] = useState('UNPAID');
    const [loading, setLoading] = useState(false);
    const [barcodeInput, setBarcodeInput] = useState('');
    const [showScanner, setShowScanner] = useState(false);

    useEffect(() => {
        fetchCustomers();
        fetchProducts();
    }, []);

    const fetchCustomers = async () => {
        try {
            const response = await api.get('/customers');
            setCustomers(response.data);
        } catch (error) {
            toast.error('Failed to load customers');
        }
    };

    const fetchProducts = async () => {
        try {
            const response = await api.get('/products');
            setProducts(response.data);
        } catch (error) {
            toast.error('Failed to load products');
        }
    };

    const handleProductSelect = (productId) => {
        const product = products.find((p) => p._id === productId);
        if (!product) return;

        if (product.stock <= 0) {
            toast.error('Product is out of stock');
            return;
        }

        const existingItem = items.find((item) => item.product === product._id);
        if (existingItem) {
            updateQuantity(product._id, existingItem.quantity + 1);
        } else {
            addItem(product);
        }
        setSelectedProduct('');
    };

    const addItem = (product) => {
        if (product.stock < 1) {
            toast.error('Insufficient stock');
            return;
        }

        const gstAmount = (product.price * product.gstRate) / 100;
        const total = product.price + gstAmount;

        setItems([
            ...items,
            {
                product: product._id,
                productName: product.name,
                quantity: 1,
                price: product.price,
                gstRate: product.gstRate,
                gstAmount: gstAmount,
                total: total,
            },
        ]);
    };

    const updateQuantity = (productId, newQuantity) => {
        const product = products.find((p) => p._id === productId);

        if (newQuantity > product.stock) {
            toast.error(`Only ${product.stock} units available in stock`);
            return;
        }

        if (newQuantity <= 0) {
            removeItem(productId);
            return;
        }

        setItems(
            items.map((item) => {
                if (item.product === productId) {
                    const gstAmount = (item.price * item.gstRate * newQuantity) / 100;
                    const total = item.price * newQuantity + gstAmount;
                    return { ...item, quantity: newQuantity, gstAmount, total };
                }
                return item;
            })
        );
    };

    const removeItem = (productId) => {
        setItems(items.filter((item) => item.product !== productId));
    };

    const handleBarcodeInput = async (e) => {
        if (e.key === 'Enter' && barcodeInput.trim()) {
            try {
                const response = await api.get(`/products/barcode/${barcodeInput.trim()}`);
                handleProductSelect(response.data._id);
                setBarcodeInput('');
            } catch (error) {
                toast.error('Product not found');
                setBarcodeInput('');
            }
        }
    };

    const handleBarcodeScanned = async (barcode) => {
        try {
            const response = await api.get(`/products/barcode/${barcode}`);
            handleProductSelect(response.data._id);
            toast.success(`Product added: ${response.data.name}`);
        } catch (error) {
            toast.error('Product not found with barcode: ' + barcode);
        }
    };

    const calculateTotals = () => {
        const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const taxTotal = items.reduce((sum, item) => sum + item.gstAmount, 0);
        const grandTotal = subtotal + taxTotal - discount;
        return { subtotal, taxTotal, grandTotal };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedCustomer) {
            toast.error('Please select a customer');
            return;
        }

        if (items.length === 0) {
            toast.error('Please add at least one item');
            return;
        }

        const { subtotal, taxTotal, grandTotal } = calculateTotals();

        setLoading(true);
        try {
            const invoiceData = {
                customer: selectedCustomer,
                items,
                subtotal,
                taxTotal,
                discount,
                grandTotal,
                status,
            };

            await api.post('/invoices', invoiceData);
            toast.success('Invoice created successfully');
            navigate('/invoices');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create invoice');
        } finally {
            setLoading(false);
        }
    };

    const { subtotal, taxTotal, grandTotal } = calculateTotals();

    return (
        <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Create Invoice</h1>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="card">
                    <h2 className="text-lg font-semibold mb-4">Invoice Details</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="label">Customer *</label>
                            <select
                                value={selectedCustomer}
                                onChange={(e) => setSelectedCustomer(e.target.value)}
                                className="input"
                                required
                            >
                                <option value="">Select Customer</option>
                                {customers.map((customer) => (
                                    <option key={customer._id} value={customer._id}>
                                        {customer.name} - {customer.phone}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="label">Status</label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                className="input"
                            >
                                <option value="PAID">Paid</option>
                                <option value="UNPAID">Unpaid</option>
                                <option value="PENDING">Pending</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <h2 className="text-lg font-semibold mb-4">Add Products</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="label">Select Product</label>
                            <select
                                value={selectedProduct}
                                onChange={(e) => handleProductSelect(e.target.value)}
                                className="input"
                            >
                                <option value="">Select Product</option>
                                {products.map((product) => (
                                    <option key={product._id} value={product._id}>
                                        {product.name} - {formatCurrency(product.price)} (Stock: {product.stock})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <div>
                                <label className="label">Scan Barcode (Type or Camera)</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="Scan or enter barcode..."
                                        value={barcodeInput}
                                        onChange={(e) => setBarcodeInput(e.target.value)}
                                        onKeyPress={handleBarcodeInput}
                                        className="input flex-1"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowScanner(true)}
                                        className="btn btn-primary flex items-center gap-2 whitespace-nowrap"
                                    >
                                        <Camera className="h-4 w-4" />
                                        📷 Scan
                                    </button>
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                    Type barcode & press Enter, OR click 📷 Scan to use camera
                                </p>
                            </div>
                        </div>
                    </div>

                    {items.length > 0 && (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead>
                                    <tr>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                            Product
                                        </th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                            Price
                                        </th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                            Qty
                                        </th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                            GST
                                        </th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                            Total
                                        </th>
                                        <th className="px-4 py-2"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {items.map((item) => (
                                        <tr key={item.product}>
                                            <td className="px-4 py-2 text-sm">{item.productName}</td>
                                            <td className="px-4 py-2 text-sm">{formatCurrency(item.price)}</td>
                                            <td className="px-4 py-2">
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={item.quantity}
                                                    onChange={(e) =>
                                                        updateQuantity(item.product, parseInt(e.target.value) || 0)
                                                    }
                                                    className="w-20 px-2 py-1 border rounded"
                                                />
                                            </td>
                                            <td className="px-4 py-2 text-sm">{formatCurrency(item.gstAmount)}</td>
                                            <td className="px-4 py-2 text-sm font-medium">
                                                {formatCurrency(item.total)}
                                            </td>
                                            <td className="px-4 py-2">
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(item.product)}
                                                    className="text-red-600 hover:text-red-800"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="card">
                    <h2 className="text-lg font-semibold mb-4">Summary</h2>
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Subtotal:</span>
                            <span className="font-medium">{formatCurrency(subtotal)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Tax Total:</span>
                            <span className="font-medium">{formatCurrency(taxTotal)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600">Discount:</span>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={discount}
                                onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                                className="w-32 px-2 py-1 border rounded text-right"
                            />
                        </div>
                        <div className="flex justify-between text-lg font-bold border-t pt-2">
                            <span>Grand Total:</span>
                            <span className="text-primary-600">{formatCurrency(grandTotal)}</span>
                        </div>
                    </div>
                </div>

                <div className="flex gap-4">
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn btn-primary flex items-center gap-2 disabled:opacity-50"
                    >
                        <Save className="h-4 w-4" />
                        {loading ? 'Creating...' : 'Create Invoice'}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate('/invoices')}
                        className="btn btn-outline"
                    >
                        Cancel
                    </button>
                </div>
            </form>

            {showScanner && (
                <BarcodeScanner
                    onScan={handleBarcodeScanned}
                    onClose={() => setShowScanner(false)}
                />
            )}
        </div>
    );
};

export default CreateInvoice;
