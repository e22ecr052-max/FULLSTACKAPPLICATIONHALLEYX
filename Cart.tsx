import React from 'react';

const Cart: React.FC<{ cart: any[], onCheckout: () => void, onQtyChange: (id: number, qty: number) => void }> = ({ cart, onCheckout, onQtyChange }) => {
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <div className="max-w-lg mx-auto mt-10 bg-white p-8 rounded shadow">
      <h2 className="text-xl font-bold mb-6 text-center">Your Cart</h2>
      {cart.length === 0 ? (
        <div className="text-center text-gray-500">Your cart is empty.</div>
      ) : (
        <>
          {cart.map(item => (
            <div key={item.id} className="flex items-center justify-between mb-4">
              <div>{item.name}</div>
              <div>${item.price.toFixed(2)}</div>
              <div>
                Qty:
                <input
                  type="number"
                  min={1}
                  max={item.stock_quantity}
                  value={item.qty}
                  onChange={e => onQtyChange(item.id, Number(e.target.value))}
                  className="w-12 ml-2 border rounded px-2 py-1"
                />
              </div>
              <div>Subtotal: ${(item.price * item.qty).toFixed(2)}</div>
            </div>
          ))}
          <hr className="my-4" />
          <div className="text-right font-bold mb-4">Total: ${total.toFixed(2)}</div>
          <button
            className="w-full bg-primary-600 text-white py-2 rounded font-semibold"
            onClick={onCheckout}
          >
            Checkout
          </button>
        </>
      )}
    </div>
  );
};

export default Cart;