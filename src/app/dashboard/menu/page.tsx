'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, X, Loader2, UtensilsCrossed, Search, Tag, Coffee } from 'lucide-react';

interface Category {
  id: number;
  name: string;
  createdAt: string;
}

interface Product {
  id: number;
  name: string;
  price: number;
  description: string | null;
  image: string | null;
  categoryId: number;
  isAvailable: boolean;
  createdAt: string;
}

type Tab = 'categories' | 'products';

export default function MenuPage() {
  const [activeTab, setActiveTab] = useState<Tab>('products');
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'category' | 'product'>('category');
  const [editingItem, setEditingItem] = useState<Category | Product | null>(null);
  const [saving, setSaving] = useState(false);

  // Form fields
  const [formName, setFormName] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCategoryId, setFormCategoryId] = useState('');
  const [formAvailable, setFormAvailable] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, prodRes] = await Promise.all([fetch('/api/categories'), fetch('/api/products')]);
      const cats = await catRes.json();
      const prods = await prodRes.json();
      setCategories(cats);
      setProducts(prods);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreateModal = (type: 'category' | 'product') => {
    setModalType(type);
    setEditingItem(null);
    setFormName('');
    setFormPrice('');
    setFormDescription('');
    setFormCategoryId(categories[0]?.id?.toString() || '');
    setFormAvailable(true);
    setShowModal(true);
  };

  const openEditModal = (type: 'category' | 'product', item: Category | Product) => {
    setModalType(type);
    setEditingItem(item);
    setFormName(item.name);
    if (type === 'product') {
      const p = item as Product;
      setFormPrice(p.price.toString());
      setFormDescription(p.description || '');
      setFormCategoryId(p.categoryId.toString());
      setFormAvailable(p.isAvailable);
    }
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modalType === 'category') {
        const url = editingItem ? `/api/categories/${editingItem.id}` : '/api/categories';
        const method = editingItem ? 'PUT' : 'POST';
        await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: formName }),
        });
      } else {
        const url = editingItem ? `/api/products/${editingItem.id}` : '/api/products';
        const method = editingItem ? 'PUT' : 'POST';
        await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formName,
            price: formPrice,
            description: formDescription,
            categoryId: formCategoryId,
            isAvailable: formAvailable,
          }),
        });
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      console.error('Error saving:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (type: 'category' | 'product', id: number) => {
    if (!confirm(`Delete this ${type}?`)) return;
    try {
      await fetch(`/api/${type === 'category' ? 'categories' : 'products'}/${id}`, {
        method: 'DELETE',
      });
      fetchData();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const getCategoryName = (catId: number) => {
    return categories.find((c) => c.id === catId)?.name || 'Unknown';
  };

  const filteredProducts = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) || getCategoryName(p.categoryId).toLowerCase().includes(search.toLowerCase()));

  const filteredCategories = categories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      {/* Header */}
      <div className='flex items-center justify-between mb-6'>
        <div>
          <h1 className='text-2xl font-bold mb-1'>Menu Management</h1>
          <p className='text-muted'>Manage your categories and products</p>
        </div>
        <button
          onClick={() => openCreateModal(activeTab === 'categories' ? 'category' : 'product')}
          className='flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-secondary font-semibold hover:bg-primary-hover hover:scale-[1.02] active:scale-[0.98]'>
          <Plus className='w-4 h-4' />
          Add {activeTab === 'categories' ? 'Category' : 'Product'}
        </button>
      </div>

      {/* Tabs & Search */}
      <div className='flex items-center gap-4 mb-6'>
        <div className='flex rounded-xl bg-surface border border-border overflow-hidden'>
          <button onClick={() => setActiveTab('products')} className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium ${activeTab === 'products' ? 'bg-primary/15 text-primary' : 'text-muted hover:text-foreground'}`}>
            <Coffee className='w-4 h-4' />
            Products ({products.length})
          </button>
          <button onClick={() => setActiveTab('categories')} className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium ${activeTab === 'categories' ? 'bg-primary/15 text-primary' : 'text-muted hover:text-foreground'}`}>
            <Tag className='w-4 h-4' />
            Categories ({categories.length})
          </button>
        </div>

        <div className='flex-1 relative'>
          <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted' />
          <input
            type='text'
            placeholder='Search...'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className='w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface border border-border text-foreground placeholder-muted/50 focus:border-primary'
          />
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className='flex items-center justify-center py-20'>
          <Loader2 className='w-8 h-8 animate-spin text-primary' />
        </div>
      ) : activeTab === 'products' ? (
        /* Products Grid */
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'>
          {filteredProducts.length === 0 ? (
            <div className='col-span-full flex flex-col items-center justify-center py-16 text-muted'>
              <UtensilsCrossed className='w-12 h-12 mb-3 opacity-50' />
              <p className='text-lg font-medium'>No products yet</p>
              <p className='text-sm'>Add your first product to get started</p>
            </div>
          ) : (
            filteredProducts.map((prod) => (
              <div key={prod.id} className='glass rounded-2xl p-5 border border-border hover:border-primary/30 hover:scale-[1.02] group'>
                <div className='flex items-start justify-between mb-3'>
                  <div className='w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center'>
                    <Coffee className='w-6 h-6 text-primary' />
                  </div>
                  <div className='flex gap-1 opacity-0 group-hover:opacity-100'>
                    <button onClick={() => openEditModal('product', prod)} className='p-2 rounded-lg hover:bg-surface-hover text-muted hover:text-foreground'>
                      <Pencil className='w-4 h-4' />
                    </button>
                    <button onClick={() => handleDelete('product', prod.id)} className='p-2 rounded-lg hover:bg-danger/10 text-muted hover:text-danger'>
                      <Trash2 className='w-4 h-4' />
                    </button>
                  </div>
                </div>
                <h3 className='font-semibold text-lg mb-1'>{prod.name}</h3>
                <p className='text-xs text-muted mb-2'>{getCategoryName(prod.categoryId)}</p>
                {prod.description && <p className='text-sm text-muted/70 mb-3 line-clamp-2'>{prod.description}</p>}
                <div className='flex items-center justify-between'>
                  <span className='text-xl font-bold text-primary'>${prod.price.toFixed(2)}</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${prod.isAvailable ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'}`}>{prod.isAvailable ? 'Available' : 'Unavailable'}</span>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* Categories List */
        <div className='space-y-2'>
          {filteredCategories.length === 0 ? (
            <div className='flex flex-col items-center justify-center py-16 text-muted'>
              <Tag className='w-12 h-12 mb-3 opacity-50' />
              <p className='text-lg font-medium'>No categories yet</p>
              <p className='text-sm'>Add your first category to get started</p>
            </div>
          ) : (
            filteredCategories.map((cat) => (
              <div key={cat.id} className='glass rounded-xl px-5 py-4 border border-border flex items-center justify-between hover:border-primary/30 group'>
                <div className='flex items-center gap-3'>
                  <div className='w-10 h-10 rounded-lg bg-accent/15 flex items-center justify-center'>
                    <Tag className='w-5 h-5 text-accent' />
                  </div>
                  <div>
                    <h3 className='font-semibold'>{cat.name}</h3>
                    <p className='text-xs text-muted'>{products.filter((p) => p.categoryId === cat.id).length} products</p>
                  </div>
                </div>
                <div className='flex gap-1 opacity-0 group-hover:opacity-100'>
                  <button onClick={() => openEditModal('category', cat)} className='p-2 rounded-lg hover:bg-surface-hover text-muted hover:text-foreground'>
                    <Pencil className='w-4 h-4' />
                  </button>
                  <button onClick={() => handleDelete('category', cat.id)} className='p-2 rounded-lg hover:bg-danger/10 text-muted hover:text-danger'>
                    <Trash2 className='w-4 h-4' />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center'>
          <div className='absolute inset-0 bg-black/60 backdrop-blur-sm' onClick={() => setShowModal(false)} />
          <div className='relative glass rounded-2xl p-6 w-full max-w-md border border-border shadow-2xl'>
            <div className='flex items-center justify-between mb-6'>
              <h3 className='text-lg font-semibold'>
                {editingItem ? 'Edit' : 'Add'} {modalType === 'category' ? 'Category' : 'Product'}
              </h3>
              <button onClick={() => setShowModal(false)} className='p-2 rounded-lg hover:bg-surface-hover text-muted hover:text-foreground'>
                <X className='w-5 h-5' />
              </button>
            </div>

            <div className='space-y-4'>
              <div className='space-y-2'>
                <label className='text-sm font-medium text-muted'>Name</label>
                <input
                  type='text'
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder={modalType === 'category' ? 'Category name' : 'Product name'}
                  className='w-full px-4 py-3 rounded-xl bg-surface border border-border text-foreground placeholder-muted/50 focus:border-primary'
                />
              </div>

              {modalType === 'product' && (
                <>
                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-muted'>Price ($)</label>
                    <input
                      type='number'
                      step='0.01'
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      placeholder='0.00'
                      className='w-full px-4 py-3 rounded-xl bg-surface border border-border text-foreground placeholder-muted/50 focus:border-primary'
                    />
                  </div>

                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-muted'>Category</label>
                    <select value={formCategoryId} onChange={(e) => setFormCategoryId(e.target.value)} className='w-full px-4 py-3 rounded-xl bg-surface border border-border text-foreground focus:border-primary'>
                      <option value=''>Select category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-muted'>Description</label>
                    <textarea
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      placeholder='Optional description'
                      rows={2}
                      className='w-full px-4 py-3 rounded-xl bg-surface border border-border text-foreground placeholder-muted/50 focus:border-primary resize-none'
                    />
                  </div>

                  <div className='flex items-center gap-3'>
                    <button type='button' onClick={() => setFormAvailable(!formAvailable)} className={`relative w-11 h-6 rounded-full transition-colors ${formAvailable ? 'bg-success' : 'bg-border'}`}>
                      <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${formAvailable ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                    <span className='text-sm text-muted'>Available</span>
                  </div>
                </>
              )}
            </div>

            <div className='flex gap-3 mt-6'>
              <button onClick={() => setShowModal(false)} className='flex-1 py-3 rounded-xl border border-border text-muted hover:bg-surface-hover font-medium'>
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !formName.trim()}
                className='flex-1 py-3 rounded-xl bg-primary text-secondary font-semibold hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2'>
                {saving ? <Loader2 className='w-4 h-4 animate-spin' /> : <>{editingItem ? 'Update' : 'Create'}</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
