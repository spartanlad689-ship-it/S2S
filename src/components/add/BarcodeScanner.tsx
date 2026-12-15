import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Flashlight,
  FlashlightOff,
  SwitchCamera,
  AlertCircle,
  Loader2,
  RefreshCw,
  Search,
} from 'lucide-react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { playScanSound } from '../../utils/sound';

interface BarcodeScannerProps {
  onBarcodeDetected: (barcode: string) => void;
  onManualEntryClick: () => void;
}

export const BarcodeScanner: React.FC<BarcodeScannerProps> = ({
  onBarcodeDetected,
  onManualEntryClick,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const zxingReaderRef = useRef<BrowserMultiFormatReader | null>(null);
  const isScanningRef = useRef<boolean>(true);
  const animationFrameRef = useRef<number | null>(null);

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [torchAvailable, setTorchAvailable] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [manualCodeInput, setManualCodeInput] = useState('');

  // Start Camera Stream & Scanner
  useEffect(() => {
    isScanningRef.current = true;
    let active = true;

    async function initCamera() {
      setIsInitializing(true);
      setErrorMessage('');

      // Stop any existing tracks
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      try {
        const constraints: MediaStreamConstraints = {
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        setHasPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();

          // Check torch capability
          const track = stream.getVideoTracks()[0];
          const capabilities = (track.getCapabilities?.() as { torch?: boolean }) || {};
          setTorchAvailable(Boolean(capabilities.torch));

          // Start scanning loop
          startDetectionLoop();
        }
      } catch (err: unknown) {
        console.error('Camera initialization error:', err);
        if (!active) return;
        setHasPermission(false);
        const name = (err as Error)?.name;
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setErrorMessage(
            'Camera permission was denied. Please allow camera access in your browser settings to scan barcodes.'
          );
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setErrorMessage('No camera found on this device.');
        } else {
          setErrorMessage('Unable to access camera. Please enter barcode manually.');
        }
      } finally {
        if (active) setIsInitializing(false);
      }
    }

    initCamera();

    return () => {
      active = false;
      isScanningRef.current = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (zxingReaderRef.current) {
        // ZXing cleanup
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [facingMode]);

  // Barcode Detection Loop: Native BarcodeDetector or fallback ZXing
  const startDetectionLoop = async () => {
    // Check if BarcodeDetector API is supported natively
    const hasNativeDetector =
      'BarcodeDetector' in window &&
      typeof (window as unknown as { BarcodeDetector: unknown }).BarcodeDetector === 'function';

    if (hasNativeDetector) {
      try {
        const BarcodeDetectorClass = (window as unknown as {
          BarcodeDetector: new (options?: { formats: string[] }) => {
            detect: (image: ImageBitmapSource) => Promise<Array<{ rawValue: string }>>;
          };
        }).BarcodeDetector;

        const detector = new BarcodeDetectorClass({
          formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'qr_code', 'code_128', 'code_39'],
        });

        const scanFrame = async () => {
          if (!isScanningRef.current) return;
          if (videoRef.current && videoRef.current.readyState >= 2) {
            try {
              const barcodes = await detector.detect(videoRef.current);
              if (barcodes.length > 0 && barcodes[0].rawValue) {
                const code = barcodes[0].rawValue.trim();
                if (code && isScanningRef.current) {
                  isScanningRef.current = false;
                  playScanSound();
                  onBarcodeDetected(code);
                  return;
                }
              }
            } catch {
              // Frame dropped or unreadable, continue
            }
          }
          if (isScanningRef.current) {
            animationFrameRef.current = requestAnimationFrame(scanFrame);
          }
        };

        animationFrameRef.current = requestAnimationFrame(scanFrame);
        return;
      } catch (e) {
        console.warn('Native BarcodeDetector failed, falling back to ZXing', e);
      }
    }

    // ZXing fallback
    try {
      const codeReader = new BrowserMultiFormatReader();
      zxingReaderRef.current = codeReader;

      if (videoRef.current) {
        codeReader.decodeFromVideoElement(videoRef.current, (result, err) => {
          if (!isScanningRef.current) return;
          if (result && result.getText()) {
            const code = result.getText().trim();
            if (code && isScanningRef.current) {
              isScanningRef.current = false;
              playScanSound();
              onBarcodeDetected(code);
            }
          }
        });
      }
    } catch (e) {
      console.error('ZXing fallback initialization error:', e);
    }
  };

  // Toggle Torch
  const toggleTorch = async () => {
    if (!streamRef.current || !torchAvailable) return;
    const track = streamRef.current.getVideoTracks()[0];
    try {
      const nextTorch = !torchOn;
      // @ts-expect-error torch is non-standard but supported in Chromium Android
      await track.applyConstraints({ advanced: [{ torch: nextTorch }] });
      setTorchOn(nextTorch);
    } catch (e) {
      console.warn('Torch toggle failed:', e);
    }
  };

  // Switch Camera
  const toggleCamera = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCodeInput.trim()) {
      playScanSound();
      onBarcodeDetected(manualCodeInput.trim());
    }
  };

  return (
    <div className="flex flex-col items-center">
      {/* Scanner Viewport */}
      <div className="relative w-full aspect-square max-w-sm rounded-3xl overflow-hidden bg-black shadow-2xl border-4 border-slate-900">
        {/* Live Video Feed */}
        <video
          ref={videoRef}
          playsInline
          muted
          className="w-full h-full object-cover"
        />

        {/* Loading overlay */}
        {isInitializing && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-900/90 text-white p-4">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mb-2" />
            <p className="text-xs font-semibold">Starting camera...</p>
          </div>
        )}

        {/* Permission Denied / Error State */}
        {hasPermission === false && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900/95 text-white p-6 text-center">
            <div className="p-3 rounded-2xl bg-rose-500/20 text-rose-400 mb-3">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h4 className="text-sm font-bold mb-1">Camera Access Needed</h4>
            <p className="text-xs text-slate-300 mb-4 leading-relaxed max-w-xs">
              {errorMessage || 'Allow camera permission in browser to scan barcodes.'}
            </p>
            <div className="flex flex-col w-full gap-2">
              <button
                type="button"
                onClick={onManualEntryClick}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition"
              >
                Use Manual Entry
              </button>
              <button
                type="button"
                onClick={() => setFacingMode((prev) => prev)}
                className="w-full py-2 rounded-xl bg-slate-800 text-slate-300 font-medium text-xs hover:bg-slate-700"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Viewfinder Overlay Frame */}
        {hasPermission && !isInitializing && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-8">
            {/* Darkened vignette around target */}
            <div className="relative w-64 h-44 rounded-2xl border-2 border-emerald-400/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.55)]">
              {/* Corner brackets */}
              <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
              <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
              <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />

              {/* Animated laser scan line */}
              <div className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#34d399] animate-bounce" />
            </div>
          </div>
        )}

        {/* Scanner controls: Torch & Camera flip */}
        {hasPermission && (
          <div className="absolute bottom-3 left-0 right-0 z-10 flex items-center justify-center gap-4">
            {torchAvailable && (
              <button
                type="button"
                onClick={toggleTorch}
                className={`p-3 rounded-full backdrop-blur-md transition shadow-md ${
                  torchOn
                    ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-300'
                    : 'bg-black/60 text-white hover:bg-black/80'
                }`}
                title="Toggle Torch"
                aria-label="Toggle Torch"
              >
                {torchOn ? <Flashlight className="w-5 h-5" /> : <FlashlightOff className="w-5 h-5" />}
              </button>
            )}

            <button
              type="button"
              onClick={toggleCamera}
              className="p-3 rounded-full bg-black/60 backdrop-blur-md text-white hover:bg-black/80 transition shadow-md"
              title="Flip Camera"
              aria-label="Flip Camera"
            >
              <SwitchCamera className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-500 mt-3 text-center">
        Point your camera at any food product barcode (EAN-13, EAN-8, UPC, QR)
      </p>

      {/* Manual barcode input fallback */}
      <div className="w-full max-w-sm mt-4 pt-3 border-t border-slate-200">
        <form onSubmit={handleManualSubmit} className="flex gap-2">
          <input
            type="text"
            inputMode="numeric"
            placeholder="Or type barcode (e.g. 8901262...)"
            value={manualCodeInput}
            onChange={(e) => setManualCodeInput(e.target.value)}
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!manualCodeInput.trim()}
            className="px-3.5 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 disabled:opacity-40 transition"
          >
            Lookup
          </button>
        </form>
      </div>
    </div>
  );
};
