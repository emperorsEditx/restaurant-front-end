// components/product/StickyCart.tsx
'use client';

import { useState } from 'react';
import { MenuItem } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import QuantitySelector from './QuantitySelector';
import { ShoppingBag } from 'iconoir-react';

export default function StickyCart({ item }: { item: MenuItem }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const total = item.price * quantity;

  const handleAdd = () => {
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
    try {
      // Delegate to ProductActions so the current customization (extras /
      // removed ingredients) is included instead of a plain item.
      window.dispatchEvent(new CustomEvent('product-add-to-cart', { detail: { quantity } }));
    } catch (e) {
      console.error('Add to cart failed', e);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-xl border-t border-white/10 p-4 lg:hidden"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="text-xl font-black text-primary">{total.toFixed(2)}€</span>
            <QuantitySelector value={quantity} onChange={setQuantity} />
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleAdd}
            className="px-6 py-3 bg-primary text-black font-bold rounded-xl flex items-center gap-2"
          >
            {added ? (
              <>Added ✓</>
            ) : (
              <>
                <ShoppingBag className="w-5 h-5" /> Add to Cart
              </>
            )}
          </motion.button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
