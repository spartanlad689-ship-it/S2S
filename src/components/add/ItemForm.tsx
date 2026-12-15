import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Sparkles, Check, ArrowLeft, Image as ImageIcon } from 'lucide-react';
import { PantryItem, Zone } from '../../types';
import { FOOD_CATEGORIES, getCategoryById } from '../../db/categories';
import { addDaysToDate, getTodayIso, formatDateDisplay } from '../../utils/dateUtils';
import { useSettings } from '../../hooks/useSettings';

export interface ItemFormData {
  name: string;
  brand?: string;
  barcode?: string;
  imageUrl?: string;
  category: string;
  zone: Zone;
  quantity: number;
  unit: string;
  price?: number;
  expiryDate: string;
  notes?: string;
}

interface ItemFormProps {
  initialData?: Partial<ItemFormData>;
  onSave: (data: ItemFormData) => void;
  onCancel?: () => void;
}

const ZONES: Zone[] = ['Fridge', 'Freezer', 'Pantry', 'Spice Rack', 'Countertop'];

export const ItemForm: React.FC<ItemFormProps> = ({
  initialData,
  onSave,
  onCancel,
}) => {
  const { settings } = useSettings();

  const [name, setName] = useState(initialData?.name || '');
  const [brand, setBrand] = useState(initialData?.brand || '');
  const [barcode, setBarcode] = useState(initialData?.barcode || '');
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || '');
  const [category, setCategory] = useState(initialData?.category || 'milk');
  const [zone, setZone] = useState<Zone>(
    initialData?.zone || getCategoryById(initialData?.category || 'milk').recommendedZone
  );
  const [quantity, setQuantity] = useState<number>(initialData?.quantity || 1);
  const [unit, setUnit] = useState(initialData?.unit || 'pcs');
  const [price, setPrice] = useState(
    initialData?.price !== undefined ? String(initialData.price) : ''
  );

  // Default expiry date: either from initialData or calculated from default category shelf life
  const [expiryDate, setExpiryDate] = useState<string>(() => {
    if (initialData?.expiryDate) return initialData.expiryDate;
    const cat = getCategoryById(initialData?.category || 'milk');
    return addDaysToDate(getTodayIso(), cat.defaultShelfLifeDays);
  });

  const [notes, setNotes] = useState(initialData?.notes || '');

  // When category changes, if user didn't explicitly override zone, adjust recommended zone
  const handleCategoryChange = (newCatId: string) => {
    setCategory(newCatId);
    const cat = getCategoryById(newCatId);
    setZone(cat.recommendedZone);
  };

  const handleApplyDefaultShelfLife = () => {
    const cat = getCategoryById(category);
    setExpiryDate(addDaysToDate(getTodayIso(), cat.defaultShelfLifeDays));
  };

  const handleQuickAddDays = (days: number) => {
    setExpiryDate(addDaysToDate(getTodayIso(), days));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !expiryDate) return;

    onSave({
      name: name.trim(),
      brand: brand.trim() || undefined,
      barcode: barcode.trim() || undefined,
      imageUrl: imageUrl.trim() || undefined,
      category,
      zone,
      quantity: Number(quantity) || 1,
      unit: unit.trim() || 'pcs',
      price: price.trim() !== '' ? parseFloat(price) : undefined,
      expiryDate,
      notes: notes.trim() || undefined,
    });
  };

  const currentCat = getCategoryById(category);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Product Image preview if available from barcode */}
      {imageUrl && (
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-100 border border-slate-200">
          <img
            src={imageUrl}
            alt={name}
            className="w-14 h-14 rounded-xl object-cover bg-white border border-slate-200"
            referrerPolicy="no-referrer"
          />
          <div className="min-w-0">
            <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
              Product Matched
            </span>
            <p className="text-xs font-semibold text-slate-800 truncate mt-1">{name}</p>
            {barcode && <p className="text-[10px] text-slate-500 font-mono">Barcode: {barcode}</p>}
          </div>
        </div>
      )}

      {/* Item Name */}
      <div>
        <label htmlFor="item-name-input" className="block text-xs font-bold text-slate-700 mb-1">
          Item Name *
        </label>
        <input
          id="item-name-input"
          type="text"
          required
          placeholder="e.g. Greek Yogurt, Whole Milk, Sourdough"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
        />
      </div>

      {/* Brand & Barcode */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="brand-name-input" className="block text-xs font-bold text-slate-700 mb-1">
            Brand (optional)
          </label>
          <input
            id="brand-name-input"
            type="text"
            placeholder="e.g. Amul, Chobani"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="barcode-num-input" className="block text-xs font-bold text-slate-700 mb-1">
            Barcode (optional)
          </label>
          <input
            id="barcode-num-input"
            type="text"
            placeholder="Barcode digits"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Category & Storage Zone */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="category-select" className="block text-xs font-bold text-slate-700 mb-1">
            Category
          </label>
          <select
            id="category-select"
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
          >
            {FOOD_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="zone-select" className="block text-xs font-bold text-slate-700 mb-1">
            Storage Zone
          </label>
          <select
            id="zone-select"
            value={zone}
            onChange={(e) => setZone(e.target.value as Zone)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
          >
            {ZONES.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quantity, Unit & Price */}
      <div className="grid grid-cols-3 gap-2.5">
        <div>
          <label htmlFor="item-qty-input" className="block text-xs font-bold text-slate-700 mb-1">
            Quantity
          </label>
          <input
            id="item-qty-input"
            type="number"
            min="0.1"
            step="any"
            value={quantity}
            onChange={(e) => setQuantity(parseFloat(e.target.value) || 1)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="item-unit-input" className="block text-xs font-bold text-slate-700 mb-1">
            Unit
          </label>
          <input
            id="item-unit-input"
            type="text"
            placeholder="pcs, g, L"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="item-price-input" className="block text-xs font-bold text-slate-700 mb-1">
            Price ({settings.currency})
          </label>
          <input
            id="item-price-input"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Expiry Date Section */}
      <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-2.5">
        <div className="flex items-center justify-between">
          <label htmlFor="item-expiry-date-input" className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-emerald-700" />
            <span>Expiry Date *</span>
          </label>
          <span className="text-[11px] font-bold text-emerald-800">
            {formatDateDisplay(expiryDate, settings.dateFormat)}
          </span>
        </div>

        {/* Date picker input */}
        <input
          id="item-expiry-date-input"
          type="date"
          required
          value={expiryDate}
          onChange={(e) => setExpiryDate(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-300 bg-white text-xs font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
        />

        {/* Quick Expiry Buttons: +3d, +1w, +2w, +1m */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] font-bold text-emerald-800 mr-1">Quick:</span>
          {[
            { label: '+3d', days: 3 },
            { label: '+1w', days: 7 },
            { label: '+2w', days: 14 },
            { label: '+1m', days: 30 },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={() => handleQuickAddDays(btn.days)}
              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white text-emerald-800 border border-emerald-300 hover:bg-emerald-100 active:scale-95 transition"
            >
              {btn.label}
            </button>
          ))}

          {/* "Use default shelf life" button */}
          <button
            type="button"
            onClick={handleApplyDefaultShelfLife}
            className="ml-auto px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-700 text-white hover:bg-emerald-800 active:scale-95 transition flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3" />
            <span>Default ({currentCat.defaultShelfLifeDays}d)</span>
          </button>
        </div>
      </div>

      {/* Form Action Buttons */}
      <div className="flex items-center gap-2 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="py-3 px-4 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 active:scale-95 transition flex items-center justify-center gap-1.5"
        >
          <Check className="w-4 h-4 stroke-[3]" />
          <span>Save to Pantry</span>
        </button>
      </div>
    </form>
  );
};
