import React, { useEffect, useState } from 'react';

const OrderHistory: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/orders/my', {
      headers: { Authorization: `Bearer ${localStorage.getItem('customerToken')}` }
    })
      .then(res => res.json())
      .then(data => setOrders(data));
  }, []);

  return (
    <div className="max-w-2xl mx-auto mt-10 bg-white p-8 rounded shadow">
      <h2 className="text-xl font-bold mb-6 text-center">My Orders</h2>
      {orders.length === 0 ? (
        <div className="text-center text-gray-500">No orders found.</div>
      ) : (
        orders.map(order => (
          <div key={order.id} className="mb-6 border-b pb-4">
            <div className="flex justify-between">
              <div>Order #{order.id}</div>
              <div>Date: {new Date(order.created_at).toLocaleDateString()}</div>
              <div>Status: {order.status}</div>
            </div>
            <div className="mt-2">
              {order.items.map((item: any) => (
                <div key={item.product_id} className="flex justify-between">
                  <div>- {item.name} x{item.quantity}</div>
                  <div>${(item.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}
            </div>
            <div className="text-right font-bold mt-2">Total: ${order.total_amount.toFixed(2)}</div>
            <button className="mt-2 text-primary-600 underline">View Details</button>
          </div>
        ))
      )}
    </div>
  );
};

export default OrderHistory;