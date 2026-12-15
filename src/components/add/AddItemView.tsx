import React, { useState } from 'react';
import {
  ScanBarcode,
  LayoutGrid,
  PenLine,
  Loader2,
  AlertTriangle,
  Plus,
  ArrowRight,
  PackageCheck,
  CheckCircle2,
} from 'lucide-react';
import { PantryItem, Zone } from '../../types';
import { BarcodeScanner } from './BarcodeScanner';
import { QuickPickGrid, QuickPickSelection } from './QuickPickGrid';
import { ItemForm, ItemFormData } from './ItemForm';
import { lookupBarcodeOpenFoodFacts } from '../../utils/openFoodFacts';
import { getCategoryById } from '../../db/categories';
import { addDaysToDate, getTodayIso } from '../../utils/dateUtils';

type AddTab = 'scan' | 'quick' | 'manual';

interface AddItemViewProps {
  existingItems: PantryItem[];
  onAddItem: (data: ItemFormData) => Promise<string>;
  onUpdateQuantity: (id: string, currentQty: number) => Promise<void>;
  onComplete: () => void;
}

export const AddItemView: React.FC<AddItemViewProps> = ({
  existingItems,
  onAddItem,
  onUpdateQuantity,
  onComplete,
}) => {
  const [activeTab, setActiveTab] = useState<AddTab>('scan');
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupMessage, setLookupMessage] = useState<string | null>(null);

  // Form state
  const [prefilledData, setPrefilledData] = useState<Partial<ItemFormData> | null>(null);

  // Duplicate item prompt state
  const [duplicateItem, setDuplicateItem] = useState<{
    existing: PantryItem;
    scannedBarcode: string;
  } | null>(null);

  // Handle scanned barcode
  const handleBarcodeDetected = async (barcode: string) => {
    // Check if barcode already exists in active items
    const existing = existingItems.find(
      (item) => item.barcode === barcode && item.status === 'active'
    );

    if (existing) {
      setDuplicateItem({
        existing,
        scannedBarcode: barcode,
      });
      return;
    }

    proceedWithBarcodeLookup(barcode);
  };

  const proceedWithBarcodeLookup = async (barcode: string) => {
    setIsLookingUp(true);
    setLookupMessage('Looking up product details from Open Food Facts...');

    try {
      const result = await lookupBarcodeOpenFoodFacts(barcode);

      if (result.success && result.product) {
        const cat = getCategoryById(result.product.category);
        setPrefilledData({
          name: result.product.name,
          brand: result.product.brand,
          barcode: result.product.barcode,
          imageUrl: result.product.imageUrl,
          category: result.product.category,
          zone: cat.recommendedZone,
          quantity: 1,
          unit: 'pcs',
          expiryDate: addDaysToDate(getTodayIso(), cat.defaultShelfLifeDays),
        });
        setLookupMessage(null);
        setActiveTab('manual');
      } else {
        // Fallback: keep barcode and let user fill name/details
        setPrefilledData({
          name: '',
          barcode: barcode,
          category: 'milk',
          zone: 'Fridge',
          quantity: 1,
          unit: 'pcs',
          expiryDate: addDaysToDate(getTodayIso(), 7),
        });
        setLookupMessage(
          result.error || 'Product not found in database. Please enter item details.'
        );
        setActiveTab('manual');
      }
    } catch {
      setPrefilledData({
        barcode: barcode,
        category: 'milk',
        zone: 'Fridge',
        quantity: 1,
        unit: 'pcs',
        expiryDate: addDaysToDate(getTodayIso(), 7),
      });
      setActiveTab('manual');
    } finally {
      setIsLookingUp(false);
    }
  };

  // Quick pick selection
  const handleQuickPickSelect = (selection: QuickPickSelection) => {
    const cat = getCategoryById(selection.category);
    setPrefilledData({
      name: selection.name,
      category: selection.category,
      zone: selection.zone,
      quantity: selection.quantity,
      unit: selection.unit,
      expiryDate: addDaysToDate(getTodayIso(), cat.defaultShelfLifeDays),
    });
    setActiveTab('manual');
  };

  // Save item handler
  const handleSaveItem = async (data: ItemFormData) => {
    await onAddItem(data);
    onComplete();
  };

  return (
    <div className="px-4 py-4 max-w-md mx-auto pb-28">
      {/* Tab Switcher */}
      <div className="flex rounded-2xl bg-slate-200/80 p-1 mb-4 shadow-2xs">
        <button
          onClick={() => {
            setActiveTab('scan');
            setLookupMessage(null);
          }}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            activeTab === 'scan'
              ? 'bg-white text-emerald-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ScanBarcode className="w-4 h-4" />
          <span>Barcode</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('quick');
            setLookupMessage(null);
          }}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            activeTab === 'quick'
              ? 'bg-white text-emerald-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Quick Pick</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('manual');
          }}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            activeTab === 'manual'
              ? 'bg-white text-emerald-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <PenLine className="w-4 h-4" />
          <span>Manual Form</span>
        </button>
      </div>

      {/* Lookup Loading Banner */}
      {isLookingUp && (
        <div className="p-4 mb-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-3 animate-pulse">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-600 shrink-0" />
          <p className="text-xs font-semibold">{lookupMessage}</p>
        </div>
      )}

      {/* Info/Warning Banner after lookup if product wasn't found */}
      {lookupMessage && !isLookingUp && (
        <div className="p-3 mb-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between gap-2">
          <span>{lookupMessage}</span>
          <button
            onClick={() => setLookupMessage(null)}
            className="text-amber-900 font-bold shrink-0 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TAB CONTENT */}
      {activeTab === 'scan' && (
        <div className="space-y-4">
          <BarcodeScanner
            onBarcodeDetected={handleBarcodeDetected}
            onManualEntryClick={() => setActiveTab('manual')}
          />
        </div>
      )}

      {activeTab === 'quick' && (
        <div className="space-y-3">
          <p className="text-xs text-slate-500">
            Tap any fresh grocery item to quickly auto-populate shelf life and recommended storage zone:
          </p>
          <QuickPickGrid onSelect={handleQuickPickSelect} />
        </div>
      )}

      {activeTab === 'manual' && (
        <div className="bg-white rounded-3xl p-4.5 border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">
              {prefilledData?.name ? 'Confirm Item Details' : 'Add New Pantry Item'}
            </h3>
            {prefilledData && (
              <button
                type="button"
                onClick={() => setPrefilledData(null)}
                className="text-xs text-slate-500 hover:text-slate-700 underline"
              >
                Clear
              </button>
            )}
          </div>
          <ItemForm
            initialData={prefilledData || undefined}
            onSave={handleSaveItem}
            onCancel={onComplete}
          />
        </div>
      )}

      {/* Duplicate Barcode Dialog Modal */}
      {duplicateItem && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl border border-slate-100 animate-in slide-in-from-bottom-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 mx-auto flex items-center justify-center mb-3">
              <PackageCheck className="w-6 h-6" />
            </div>

            <h3 className="text-base font-bold text-slate-900 text-center">
              Item Already in Pantry
            </h3>
            <p className="text-xs text-slate-600 text-center mt-1 leading-relaxed">
              You already have <strong className="text-slate-900">{duplicateItem.existing.name}</strong> ({duplicateItem.existing.quantity} {duplicateItem.existing.unit}) in your {duplicateItem.existing.zone}.
            </p>

            <div className="mt-4 space-y-2">
              <button
                onClick={async () => {
                  const currentQty = duplicateItem.existing.quantity;
                  await onUpdateQuantity(duplicateItem.existing.id, currentQty + 1);
                  setDuplicateItem(null);
                  onComplete();
                }}
                className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 active:scale-95 transition flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Increase Quantity (+1)</span>
              </button>

              <button
                onClick={() => {
                  const barcode = duplicateItem.scannedBarcode;
                  setDuplicateItem(null);
                  proceedWithBarcodeLookup(barcode);
                }}
                className="w-full py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition"
              >
                Add as Separate Item (different expiry)
              </button>

              <button
                onClick={() => setDuplicateItem(null)}
                className="w-full py-2 text-slate-400 font-medium text-xs hover:text-slate-600"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
