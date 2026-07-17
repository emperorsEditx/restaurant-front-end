"use client"

import React, { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { MenuItem } from "@/types"
import QuantitySelector from "./QuantitySelector"
import CustomizationPanel from "./CustomizationPanel"
import { ShoppingBag } from "iconoir-react"
import { useCart } from "@/components/cart/CartProvider"

export default function ProductActions({ item }: { item: MenuItem }) {
  const [quantity, setQuantity] = useState(1)
  const [optionsState, setOptionsState] = useState<{ selectedExtras: string[]; removedItems: string[] }>({ selectedExtras: [], removedItems: [] })
  const [justAdded, setJustAdded] = useState(false)
  const { addItem } = useCart()
  const router = useRouter()
  const extras = item.customizationOptions?.extras || []

  const selectedOptions = extras.filter(e => optionsState.selectedExtras.includes(e.name)).map(e => ({ name: e.name, price: e.price }))

  const unitPrice = item.price + selectedOptions.reduce((s, o) => s + o.price, 0)

  const addToCart = useCallback((overrideQty?: number) => {
    addItem({
      productSlug: item.slug,
      name: item.name,
      image: item.image,
      category: item.category,
      basePrice: item.price,
      quantity: overrideQty ?? quantity,
      selectedOptions,
      notes: optionsState.removedItems.join(', '),
    })
  }, [addItem, item, quantity, selectedOptions, optionsState])

  // Reset the "already added" guard whenever the configuration changes,
  // so a fresh selection can be added again.
  useEffect(() => {
    setJustAdded(false)
  }, [quantity, optionsState])

  // The mobile sticky bar has no customization UI of its own, so it asks this
  // component (which owns the real selection state) to perform the add.
  useEffect(() => {
    const onExternalAdd = (e: Event) => {
      const detail = (e as CustomEvent).detail
      addToCart(detail?.quantity)
      setJustAdded(true)
      try { window.dispatchEvent(new CustomEvent('open-cart')) } catch (err) {}
    }
    window.addEventListener('product-add-to-cart', onExternalAdd as EventListener)
    return () => window.removeEventListener('product-add-to-cart', onExternalAdd as EventListener)
  }, [addToCart])

  const handleAddClick = useCallback(() => {
    addToCart()
    setJustAdded(true)
    try { window.dispatchEvent(new CustomEvent('open-cart')) } catch (e) {}
  }, [addToCart])

  const handleCheckout = useCallback(() => {
    // Avoid re-adding if this exact selection was just added to the cart.
    if (!justAdded) addToCart()
    router.push('/checkout')
  }, [addToCart, router, justAdded])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <QuantitySelector value={quantity} onChange={setQuantity} />
        <div className="text-2xl font-black text-primary">{(unitPrice * quantity).toFixed(2)}€</div>
      </div>

      <CustomizationPanel options={item.customizationOptions} onChange={(s) => setOptionsState(s)} />

      <div className="flex gap-3 flex-col sm:flex-row">
        <button onClick={handleAddClick} className="flex-1 bg-primary text-black py-3 rounded-xl font-bold flex items-center justify-center gap-2">
          <ShoppingBag className="w-5 h-5" /> Add to Cart
        </button>
        <button onClick={handleCheckout} className="w-full sm:w-40 bg-white/5 text-white py-3 rounded-xl font-semibold">Proceed to Checkout</button>
      </div>
    </div>
  )
}
