// components/product/QuantitySelector.tsx
'use client';

import { useState } from 'react';
import { Minus, Plus } from 'iconoir-react';

export default function QuantitySelector({
  initial = 1,
  value,
  onChange,
}: {
  initial?: number;
  value?: number;
  onChange?: (qty: number) => void;
}) {
  const [internal, setInternal] = useState(initial);
  // Controlled when `value` is provided, otherwise falls back to internal state.
  const quantity = value ?? internal;

  const update = (delta: number) => {
    const newQty = Math.max(1, quantity + delta);
    if (value === undefined) setInternal(newQty);
    onChange?.(newQty);
  };

  return (
    <div className="flex items-center gap-2 bg-white/10 rounded-full p-1">
      <button
        onClick={() => update(-1)}
        className="p-2 rounded-full hover:bg-white/20 transition"
        aria-label="Decrease quantity"
      >
        <Minus className="w-4 h-4" />
      </button>
      <span className="w-8 text-center font-bold">{quantity}</span>
      <button
        onClick={() => update(1)}
        className="p-2 rounded-full hover:bg-white/20 transition"
        aria-label="Increase quantity"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}
