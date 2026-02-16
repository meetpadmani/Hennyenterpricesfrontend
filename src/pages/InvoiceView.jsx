import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { ArrowLeft, Download, Printer, Edit } from 'lucide-react';
import { formatCurrency, formatDate, getLogoUrl } from '../utils/helpers';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const InvoiceView = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [invoice, setInvoice] = useState(null);
    const [company, setCompany] = useState(null);
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState('');
    const [updating, setUpdating] = useState(false);
    const invoiceRef = useRef();

    useEffect(() => {
        fetchInvoice();
        fetchCompany();
    }, [id]);

    const fetchInvoice = async () => {
        try {
            const response = await api.get(`/invoices/${id}`);
            setInvoice(response.data);
            setStatus(response.data.status);
        } catch (error) {
            toast.error('Failed to load invoice');
            navigate('/invoices');
        } finally {
            setLoading(false);
        }
    };

    const fetchCompany = async () => {
        try {
            const response = await api.get('/company');
            setCompany(response.data);
        } catch (error) {
            console.error('Failed to load company settings');
        }
    };

    const handleStatusUpdate = async () => {
        setUpdating(true);
        try {
            await api.patch(`/invoices/${id}/status`, { status });
            toast.success('Invoice status updated');
            fetchInvoice();
        } catch (error) {
            toast.error('Failed to update status');
        } finally {
            setUpdating(false);
        }
    };

    const handleDownloadPDF = async () => {
        const element = invoiceRef.current;
        const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            allowTaint: true
        });
        const imgData = canvas.toDataURL('image/png');

        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgWidth = 210;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
        pdf.save(`invoice-${invoice.invoiceNumber}.pdf`);
    };

    const handlePrint = () => {
        window.print();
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
            <div className="flex justify-between items-center mb-6 print:hidden">
                <button
                    onClick={() => navigate('/invoices')}
                    className="btn btn-outline flex items-center gap-2"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                </button>
                <div className="flex gap-2">
                    <button onClick={handleDownloadPDF} className="btn btn-outline flex items-center gap-2">
                        <Download className="h-4 w-4" />
                        PDF
                    </button>
                    <button onClick={handlePrint} className="btn btn-outline flex items-center gap-2">
                        <Printer className="h-4 w-4" />
                        Print
                    </button>
                </div>
            </div>

            <div className="card mb-6 print:hidden">
                <div className="flex gap-4 items-end">
                    <div className="flex-1">
                        <label className="label">Invoice Status</label>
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
                    <button
                        onClick={handleStatusUpdate}
                        disabled={updating || status === invoice.status}
                        className="btn btn-primary disabled:opacity-50"
                    >
                        {updating ? 'Updating...' : 'Update Status'}
                    </button>
                </div>
            </div>

            <div ref={invoiceRef} className="card bg-white p-8">
                {/* Header */}
                <div className="flex justify-between items-start mb-8">
                    <div>
                        {company?.logo && (
                            <img
                                src={getLogoUrl(company.logo)}
                                alt="Company Logo"
                                className="h-24 mb-4 object-contain"
                                crossOrigin="anonymous"
                            />
                        )}
                        <h2 className="text-2xl font-bold text-gray-900">{company?.name || 'Company Name'}</h2>
                        {company?.address && <p className="text-gray-600">{company.address}</p>}
                        <p className="text-gray-600">{company?.phone}</p>
                        <p className="text-gray-600">{company?.email}</p>
                        {company?.gstNumber && <p className="text-gray-600">GST: {company.gstNumber}</p>}
                    </div>
                    <div className="text-right">
                        <h1 className="text-3xl font-bold text-primary-600 mb-2">INVOICE</h1>
                        <p className="text-gray-600">
                            <span className="font-medium">Invoice #:</span> {invoice.invoiceNumber}
                        </p>
                        <p className="text-gray-600">
                            <span className="font-medium">Date:</span> {formatDate(invoice.invoiceDate)}
                        </p>
                        <p className="text-gray-600">
                            <span className="font-medium">Status:</span>{' '}
                            <span
                                className={`font-semibold ${invoice.status === 'PAID'
                                    ? 'text-green-600'
                                    : invoice.status === 'UNPAID'
                                        ? 'text-red-600'
                                        : 'text-yellow-600'
                                    }`}
                            >
                                {invoice.status}
                            </span>
                        </p>
                    </div>
                </div>

                {/* Customer Details */}
                <div className="mb-8 pb-6 border-b">
                    <h3 className="text-sm font-semibold text-gray-500 mb-2">BILL TO:</h3>
                    <p className="font-semibold text-gray-900">{invoice.customer?.name}</p>
                    {invoice.customer?.address && <p className="text-gray-600">{invoice.customer.address}</p>}
                    <p className="text-gray-600">{invoice.customer?.phone}</p>
                    <p className="text-gray-600">{invoice.customer?.email}</p>
                    {invoice.customer?.gstNumber && (
                        <p className="text-gray-600">GST: {invoice.customer.gstNumber}</p>
                    )}
                </div>

                {/* Items Table */}
                <table className="w-full mb-8">
                    <thead>
                        <tr className="border-b-2 border-gray-300">
                            <th className="text-left py-2 text-gray-700">#</th>
                            <th className="text-left py-2 text-gray-700">Product</th>
                            <th className="text-right py-2 text-gray-700">Price</th>
                            <th className="text-right py-2 text-gray-700">Qty</th>
                            <th className="text-right py-2 text-gray-700">GST</th>
                            <th className="text-right py-2 text-gray-700">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoice.items?.map((item, index) => (
                            <tr key={index} className="border-b">
                                <td className="py-3 text-gray-600">{index + 1}</td>
                                <td className="py-3">
                                    <p className="font-medium text-gray-900">{item.productName}</p>
                                    <p className="text-sm text-gray-500">GST @ {item.gstRate}%</p>
                                </td>
                                <td className="text-right py-3 text-gray-600">{formatCurrency(item.price)}</td>
                                <td className="text-right py-3 text-gray-600">{item.quantity}</td>
                                <td className="text-right py-3 text-gray-600">{formatCurrency(item.gstAmount)}</td>
                                <td className="text-right py-3 font-medium text-gray-900">
                                    {formatCurrency(item.total)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Totals */}
                <div className="flex justify-end mb-8">
                    <div className="w-64">
                        <div className="flex justify-between py-2 border-b">
                            <span className="text-gray-600">Subtotal:</span>
                            <span className="font-medium">{formatCurrency(invoice.subtotal)}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b">
                            <span className="text-gray-600">Tax Total:</span>
                            <span className="font-medium">{formatCurrency(invoice.taxTotal)}</span>
                        </div>
                        {invoice.discount > 0 && (
                            <div className="flex justify-between py-2 border-b">
                                <span className="text-gray-600">Discount:</span>
                                <span className="font-medium text-red-600">
                                    -{formatCurrency(invoice.discount)}
                                </span>
                            </div>
                        )}
                        <div className="flex justify-between py-3 border-t-2 border-gray-300">
                            <span className="text-lg font-bold">Grand Total:</span>
                            <span className="text-lg font-bold text-primary-600">
                                {formatCurrency(invoice.grandTotal)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center text-gray-500 text-sm pt-6 border-t">
                    <p>Thank you for your business!</p>
                    <p className="mt-2">This is a computer-generated invoice.</p>
                </div>
            </div>
        </div>
    );
};

export default InvoiceView;
