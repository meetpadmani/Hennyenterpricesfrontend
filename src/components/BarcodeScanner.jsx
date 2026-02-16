import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { Camera, X, Upload, MonitorOff } from 'lucide-react';

const BarcodeScanner = ({ onScan, onClose }) => {
    const scannerRef = useRef(null);
    const [isScanning, setIsScanning] = useState(false);
    const [cameraError, setCameraError] = useState(null);
    const [isHttps, setIsHttps] = useState(true);

    useEffect(() => {
        // Check if running on localhost or HTTPS (required for camera)
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const secure = window.location.protocol === 'https:' || isLocalhost;
        setIsHttps(secure);

        if (!scannerRef.current) return;

        // Broaden supported formats and enable experimental features
        const config = {
            fps: 10,
            qrbox: (viewfinderWidth, viewfinderHeight) => {
                // Return a dynamic qrbox size (80% of minimum dimension)
                const minDimension = Math.min(viewfinderWidth, viewfinderHeight);
                const size = Math.floor(minDimension * 0.8);
                return { width: size, height: size };
            },
            aspectRatio: 1.0,
            experimentalFeatures: {
                useBarCodeDetectorIfSupported: true,
            },
            formatsToSupport: [
                Html5QrcodeSupportedFormats.QR_CODE,
                Html5QrcodeSupportedFormats.CODE_128,
                Html5QrcodeSupportedFormats.CODE_39,
                Html5QrcodeSupportedFormats.EAN_13,
                Html5QrcodeSupportedFormats.EAN_8,
                Html5QrcodeSupportedFormats.UPC_A,
                Html5QrcodeSupportedFormats.UPC_E,
                Html5QrcodeSupportedFormats.DATA_MATRIX,
                Html5QrcodeSupportedFormats.ITF,
            ],
        };

        const scanner = new Html5QrcodeScanner('barcode-scanner', config, false);

        scanner.render(
            (decodedText) => {
                onScan(decodedText);
                scanner.clear();
                onClose();
            },
            (error) => {
                // Ignore silent scanning errors
            }
        );

        setIsScanning(true);

        return () => {
            if (scanner) {
                scanner.clear().catch((err) => {
                    // Ignore already cleared error
                });
            }
        };
    }, [onScan, onClose]);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 max-w-lg w-full">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <Camera className="h-5 w-5" />
                        Scan Barcode
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {!isHttps && (
                    <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex gap-3 text-amber-800 text-sm">
                        <MonitorOff className="h-5 w-5 flex-shrink-0" />
                        <div>
                            <p className="font-semibold">HTTPS Required for Camera</p>
                            <p>Modern browsers only allow camera access on <b>localhost</b> or <b>HTTPS</b>. Please use localhost to access the app or setup HTTPS.</p>
                        </div>
                    </div>
                )}

                <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-1">
                        📱 Position the barcode in front of your camera
                    </p>
                    <p className="text-xs text-gray-500">
                        If camera doesn't start, try using the <b>"Scan an Image File"</b> tab inside the scanner window.
                    </p>
                </div>

                <div
                    id="barcode-scanner"
                    className="overflow-hidden border-2 border-dashed border-gray-200 rounded-lg min-h-[300px] bg-gray-50"
                ></div>

                <div className="mt-4 flex justify-between items-center">
                    <p className="text-xs text-gray-400">
                        Powered by html5-qrcode
                    </p>
                    <button
                        onClick={onClose}
                        className="btn btn-outline"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BarcodeScanner;
