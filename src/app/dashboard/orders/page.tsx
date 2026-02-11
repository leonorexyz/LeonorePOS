'use client';

import { useState, useEffect, useCallback } from 'react';
import { ClipboardList, ChevronDown, ChevronUp, Loader2, Calendar, Hash, DollarSign } from 'lucide-react';

interface Order {
  id: number;
  orderNumber: string;
  totalAmount: number;
  status: string;
  notes: string | null;
  userId: string;
  createdAt: string;
}

interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null);
  const [orderItems, setOrderItems] = useState<Record<number, OrderItem[]>>({});
  const [loadingItems, setLoadingItems] = useState<number | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const toggleOrder = async (orderId: number) => {
    if (expandedOrder === orderId) {
      setExpandedOrder(null);
      return;
    }

    setExpandedOrder(orderId);

    if (!orderItems[orderId]) {
      setLoadingItems(orderId);
      try {
        const res = await fetch(`/api/orders/${orderId}`);
        const items = await res.json();
        setOrderItems((prev) => ({ ...prev, [orderId]: items }));
      } catch (error) {
        console.error('Error fetching order items:', error);
      } finally {
        setLoadingItems(null);
      }
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div>
      <div className='mb-6'>
        <h1 className='text-2xl font-bold mb-1'>Order History</h1>
        <p className='text-muted'>View all past orders and their details</p>
      </div>

      {loading ? (
        <div className='flex items-center justify-center py-20'>
          <Loader2 className='w-8 h-8 animate-spin text-primary' />
        </div>
      ) : orders.length === 0 ? (
        <div className='flex flex-col items-center justify-center py-20 text-muted'>
          <ClipboardList className='w-16 h-16 mb-4 opacity-40' />
          <p className='text-xl font-medium mb-1'>No orders yet</p>
          <p className='text-sm'>Orders will appear here once you place them from the POS terminal</p>
        </div>
      ) : (
        <div className='space-y-3'>
          {orders.map((ord) => (
            <div key={ord.id} className='glass rounded-2xl border border-border overflow-hidden'>
              {/* Order header - clickable */}
              <button onClick={() => toggleOrder(ord.id)} className='w-full px-5 py-4 flex items-center justify-between hover:bg-surface-hover/30 text-left'>
                <div className='flex items-center gap-6'>
                  <div className='flex items-center gap-2'>
                    <Hash className='w-4 h-4 text-primary' />
                    <span className='font-mono font-bold text-primary'>{ord.orderNumber}</span>
                  </div>
                  <div className='flex items-center gap-2 text-muted'>
                    <Calendar className='w-4 h-4' />
                    <span className='text-sm'>{formatDate(ord.createdAt)}</span>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${ord.status === 'completed' ? 'bg-success/15 text-success' : 'bg-primary/15 text-primary'}`}>{ord.status}</span>
                </div>
                <div className='flex items-center gap-4'>
                  <div className='flex items-center gap-1'>
                    <DollarSign className='w-4 h-4 text-primary' />
                    <span className='text-lg font-bold'>{ord.totalAmount.toFixed(2)}</span>
                  </div>
                  {expandedOrder === ord.id ? <ChevronUp className='w-5 h-5 text-muted' /> : <ChevronDown className='w-5 h-5 text-muted' />}
                </div>
              </button>

              {/* Expanded details */}
              {expandedOrder === ord.id && (
                <div className='px-5 pb-5 border-t border-border pt-4'>
                  {loadingItems === ord.id ? (
                    <div className='flex items-center justify-center py-4'>
                      <Loader2 className='w-5 h-5 animate-spin text-primary' />
                    </div>
                  ) : orderItems[ord.id]?.length > 0 ? (
                    <div>
                      <table className='w-full'>
                        <thead>
                          <tr className='text-sm text-muted border-b border-border'>
                            <th className='text-left pb-2 font-medium'>Item</th>
                            <th className='text-center pb-2 font-medium'>Qty</th>
                            <th className='text-right pb-2 font-medium'>Price</th>
                            <th className='text-right pb-2 font-medium'>Subtotal</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orderItems[ord.id].map((item) => (
                            <tr key={item.id} className='border-b border-border/50 last:border-0'>
                              <td className='py-2.5 font-medium'>{item.productName}</td>
                              <td className='py-2.5 text-center text-muted'>{item.quantity}</td>
                              <td className='py-2.5 text-right text-muted'>${item.unitPrice.toFixed(2)}</td>
                              <td className='py-2.5 text-right font-medium'>${item.subtotal.toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {ord.notes && (
                        <div className='mt-3 px-3 py-2 rounded-lg bg-surface border border-border'>
                          <p className='text-xs text-muted mb-1'>Notes:</p>
                          <p className='text-sm'>{ord.notes}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className='text-muted text-sm'>No items found for this order.</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
