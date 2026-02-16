import { useRef } from 'react';
import Barcode from 'react-barcode';
import { X, Printer } from 'lucide-react';

const BarcodePrintModal = ({ product, onClose }) => {
    const printRef = useRef();

    const handlePrint = () => {
        const printContent = printRef.current;
        const windowPrint = window.open('', '', 'width=800,height=600');

        windowPrint.document.write(`
      <html>
        <head>
          <title>Print Barcode - ${product.name}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
              margin: 0;
              padding: 20px;
            }
            .barcode-container {
              text-align: center;
              border: 2px solid #000;
              padding: 20px;
              background: white;
            }
            .product-name {
              font-size: 18px;
              font-weight: bold;
              margin-bottom: 10px;
            }
            .product-price {
              font-size: 16px;
              margin-bottom: 15px;
              color: #333;
            }
            .barcode-wrapper {
              margin: 15px 0;
            }
            @media print {
              body {
                padding: 0;
              }
              .no-print {
                display: none;
              }
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);

        windowPrint.document.close();
        windowPrint.focus();

        setTimeout(() => {
            windowPrint.print();
            windowPrint.close();
        }, 250);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Print Barcode</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div ref={printRef} className="barcode-container border-2 border-gray-300 p-6 rounded-lg bg-white">
                    <div className="product-name text-lg font-bold mb-2">
                        {product.name}
                    </div>
                    <div className="product-price text-gray-700 mb-4">
                        ₹{product.price} | GST: {product.gstRate}%
                    </div>
                    <div className="barcode-wrapper flex justify-center">
                        <Barcode
                            value={product.barcode || product.sku || '0000000000'}
                            format="CODE128"
                            width={2}
                            height={50}
                            displayValue={true}
                            fontSize={14}
                        />
                    </div>
                    <div className="text-sm text-gray-500 mt-2">
                        SKU: {product.sku}
                    </div>
                </div>

                <div className="flex gap-2 mt-6">
                    <button
                        onClick={handlePrint}
                        className="btn btn-primary flex-1 flex items-center justify-center gap-2"
                    >
                        <Printer className="h-4 w-4" />
                        Print Barcode
                    </button>
                    <button
                        onClick={onClose}
                        className="btn btn-outline flex-1"
                    >
                        Close
                    </button>
                </div>

                <p className="text-xs text-gray-500 mt-4 text-center">
                    💡 Tip: Print on adhesive label paper for best results
                </p>
            </div>
        </div>
    );
};

export default BarcodePrintModal;
