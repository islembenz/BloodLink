import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, RefreshCw } from 'lucide-react';

const QRScannerModal = ({ isOpen, onClose, onScanSuccess }) => {
  const [error, setError] = useState(null);
  const scannerRef = useRef(null);
  const cameraId = "reader";

  useEffect(() => {
    if (!isOpen) return;

    const html5QrCode = new Html5Qrcode(cameraId);
    scannerRef.current = html5QrCode;

    const config = { fps: 10, qrbox: { width: 250, height: 250 } };

    html5QrCode.start(
      { facingMode: "environment" },
      config,
      (decodedText) => {
        onScanSuccess(decodedText);
      },
      (errorMessage) => {
        // ignore errors
      }
    ).catch(err => {
      console.error("Error starting scanner", err);
      setError("Impossible d'accéder à la caméra. Veuillez vérifier les permissions.");
    });

    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(err => console.error("Error stopping scanner", err));
      }
    };
  }, [isOpen, onScanSuccess]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col relative">
        {/* Header */}
        <div className="p-6 flex items-center justify-between border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-600">
              <Camera size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Scanner le QR Code</h2>
              <p className="text-sm text-gray-500">Validation de la présence du donneur</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
          >
            <X size={24} />
          </button>
        </div>

        {/* Scanner Area */}
        <div className="p-8 flex flex-col items-center">
          <div className="relative w-full aspect-square max-w-[320px] bg-black rounded-2xl overflow-hidden shadow-inner border-4 border-white">
            <div id="reader" className="w-full h-full"></div>
            
            {/* Overlay for scanning frame */}
            {!error && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-64 h-64 border-2 border-red-500 rounded-2xl relative shadow-[0_0_0_1000px_rgba(0,0,0,0.5)]">
                  {/* Corner markers */}
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-lg"></div>
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-lg"></div>
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-lg"></div>
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-lg"></div>
                  
                  {/* Scanning line animation */}
                  <div className="absolute left-0 right-0 h-0.5 bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)] animate-[scan_2s_ease-in-out_infinite]"></div>
                </div>
              </div>
            )}

            {error && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gray-900/90 text-white">
                <X size={48} className="text-red-500 mb-4" />
                <p className="font-medium">{error}</p>
                <button 
                  onClick={() => window.location.reload()}
                  className="mt-4 flex items-center gap-2 bg-white text-gray-900 px-4 py-2 rounded-lg font-bold text-sm"
                >
                  <RefreshCw size={14} /> Réessayer
                </button>
              </div>
            )}
          </div>

          <div className="mt-8 text-center space-y-2">
            <div className="flex items-center justify-center gap-2 text-green-600 font-bold">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              Prêt à scanner
            </div>
            <p className="text-sm text-gray-500">
              Veuillez présenter l'attestation de don (version mobile ou papier)
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-center">
          <button 
            onClick={onClose}
            className="w-full max-w-[200px] py-3 bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 rounded-xl font-bold transition shadow-sm"
          >
            Fermer
          </button>
        </div>
      </div>

      <style>{`
        @keyframes scan {
          0%, 100% { top: 0%; }
          50% { top: 100%; }
        }
      `}</style>
    </div>
  );
};

export default QRScannerModal;
