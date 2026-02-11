'use client';

import { useState, useEffect, useCallback } from 'react';
import { ShoppingCart, Plus, Minus, Trash2, Coffee, Loader2, Check, X, Search } from 'lucide-react';

interface Category {
  id: number;
  name: string;
}

interface Product {
  id: number;
  name: string;
  price: number;
  description: string | null;
  categoryId: number;
  isAvailable: boolean;
}

interface CartItem {
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
}

export default function POSPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, prodRes] = await Promise.all([fetch('/api/categories'), fetch('/api/products')]);
      setCategories(await catRes.json());
      setProducts(await prodRes.json());
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const availableProducts = products.filter((p) => p.isAvailable);

  const filteredProducts = availableProducts.filter((p) => {
    const matchesCategory = selectedCategory === null || p.categoryId === selectedCategory;
    const matchesSearch = search === '' || p.name.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) => (item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item));
      }
      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          unitPrice: product.price,
          quantity: 1,
        },
      ];
    });
  };

  const updateQuantity = (productId: number, delta: number) => {
    setCart((prev) => prev.map((item) => (item.productId === productId ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item)).filter((item) => item.quantity > 0));
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const placeOrder = async () => {
    if (cart.length === 0) return;
    setPlacing(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cart, notes: notes || null }),
      });

      if (res.ok) {
        const data = await res.json();
        setOrderSuccess(data.orderNumber);
        setCart([]);
        setNotes('');
      }
    } catch (error) {
      console.error('Error placing order:', error);
    } finally {
      setPlacing(false);
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center py-20'>
        <Loader2 className='w-8 h-8 animate-spin text-primary' />
      </div>
    );
  }

  return (
    <div className='flex gap-6 h-[calc(100vh-7rem)]'>
      {/* Left: Product grid */}
      <div className='flex-1 flex flex-col min-w-0'>
        <div className='mb-4'>
          <h1 className='text-2xl font-bold mb-1'>POS Terminal</h1>
          <p className='text-muted'>Select items to add to the order</p>
        </div>

        {/* Category filter */}
        <div className='flex gap-2 mb-4 overflow-x-auto pb-2'>
          <button
            onClick={() => setSelectedCategory(null)}
            className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium ${selectedCategory === null ? 'bg-primary/15 text-primary border border-primary/20' : 'bg-surface border border-border text-muted hover:text-foreground'}`}>
            All ({availableProducts.length})
          </button>
          {categories.map((cat) => {
            const count = availableProducts.filter((p) => p.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium ${selectedCategory === cat.id ? 'bg-primary/15 text-primary border border-primary/20' : 'bg-surface border border-border text-muted hover:text-foreground'}`}>
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className='relative mb-4'>
          <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted' />
          <input
            type='text'
            placeholder='Search products...'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className='w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface border border-border text-foreground placeholder-muted/50 focus:border-primary'
          />
        </div>

        {/* Products grid */}
        <div className='flex-1 overflow-y-auto'>
          {filteredProducts.length === 0 ? (
            <div className='flex flex-col items-center justify-center py-16 text-muted'>
              <Coffee className='w-12 h-12 mb-3 opacity-50' />
              <p>No products available</p>
            </div>
          ) : (
            <div className='grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3'>
              {filteredProducts.map((prod) => {
                const inCart = cart.find((c) => c.productId === prod.id);
                return (
                  <button
                    key={prod.id}
                    onClick={() => addToCart(prod)}
                    className={`relative text-left glass rounded-xl p-4 border hover:scale-[1.02] active:scale-[0.98] ${inCart ? 'border-primary/40 bg-primary/5' : 'border-border hover:border-primary/30'}`}>
                    <div className='w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center mb-3'>
                      <Coffee className='w-5 h-5 text-primary' />
                    </div>
                    <h3 className='font-medium text-sm mb-1 truncate'>{prod.name}</h3>
                    <p className='text-lg font-bold text-primary'>${prod.price.toFixed(2)}</p>
                    {inCart && <span className='absolute top-2 right-2 w-6 h-6 rounded-full bg-primary text-secondary text-xs font-bold flex items-center justify-center'>{inCart.quantity}</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right: Cart */}
      <div className='w-80 flex flex-col glass rounded-2xl border border-border shrink-0'>
        {/* Cart header */}
        <div className='px-5 py-4 border-b border-border flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <ShoppingCart className='w-5 h-5 text-primary' />
            <h2 className='font-semibold'>Current Order</h2>
          </div>
          {cartCount > 0 && <span className='text-xs px-2 py-1 rounded-full bg-primary/15 text-primary font-medium'>{cartCount} items</span>}
        </div>

        {/* Cart items */}
        <div className='flex-1 overflow-y-auto p-4 space-y-2'>
          {cart.length === 0 ? (
            <div className='flex flex-col items-center justify-center py-12 text-muted'>
              <ShoppingCart className='w-10 h-10 mb-2 opacity-40' />
              <p className='text-sm'>Cart is empty</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.productId} className='flex items-center gap-3 px-3 py-3 rounded-xl bg-surface border border-border'>
                <div className='flex-1 min-w-0'>
                  <p className='font-medium text-sm truncate'>{item.productName}</p>
                  <p className='text-xs text-muted'>
                    ${item.unitPrice.toFixed(2)} × {item.quantity}
                  </p>
                </div>
                <div className='flex items-center gap-1'>
                  <button onClick={() => updateQuantity(item.productId, -1)} className='w-7 h-7 rounded-lg bg-surface-hover flex items-center justify-center hover:bg-border'>
                    <Minus className='w-3 h-3' />
                  </button>
                  <span className='w-7 text-center text-sm font-medium'>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.productId, 1)} className='w-7 h-7 rounded-lg bg-surface-hover flex items-center justify-center hover:bg-border'>
                    <Plus className='w-3 h-3' />
                  </button>
                  <button onClick={() => removeFromCart(item.productId)} className='w-7 h-7 rounded-lg flex items-center justify-center text-muted hover:text-danger hover:bg-danger/10 ml-1'>
                    <Trash2 className='w-3 h-3' />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Notes */}
        {cart.length > 0 && (
          <div className='px-4 pb-3'>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder='Order notes (optional)...'
              rows={2}
              className='w-full px-3 py-2 rounded-xl bg-surface border border-border text-foreground text-sm placeholder-muted/50 focus:border-primary resize-none'
            />
          </div>
        )}

        {/* Cart footer */}
        <div className='px-4 pb-4'>
          <div className='flex items-center justify-between mb-3 px-1'>
            <span className='text-muted font-medium'>Total</span>
            <span className='text-2xl font-bold text-primary'>${cartTotal.toFixed(2)}</span>
          </div>
          <button
            onClick={placeOrder}
            disabled={cart.length === 0 || placing}
            className='w-full py-3.5 rounded-xl bg-primary text-secondary font-semibold hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]'>
            {placing ? (
              <>
                <Loader2 className='w-5 h-5 animate-spin' />
                Placing Order...
              </>
            ) : (
              <>
                <ShoppingCart className='w-5 h-5' />
                Place Order
              </>
            )}
          </button>
        </div>
      </div>

      {/* Order Success Modal */}
      {orderSuccess && (
        <div className='fixed inset-0 z-50 flex items-center justify-center'>
          <div className='absolute inset-0 bg-black/60 backdrop-blur-sm' />
          <div className='relative glass rounded-2xl p-8 w-full max-w-sm border border-border shadow-2xl text-center'>
            <div className='w-16 h-16 rounded-full bg-success/15 flex items-center justify-center mx-auto mb-4'>
              <Check className='w-8 h-8 text-success' />
            </div>
            <h3 className='text-xl font-bold mb-2'>Order Placed!</h3>
            <p className='text-muted mb-1'>Order number:</p>
            <p className='text-lg font-mono font-bold text-primary mb-6'>{orderSuccess}</p>
            <button onClick={() => setOrderSuccess(null)} className='w-full py-3 rounded-xl bg-primary text-secondary font-semibold hover:bg-primary-hover flex items-center justify-center gap-2'>
              <X className='w-4 h-4' />
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
