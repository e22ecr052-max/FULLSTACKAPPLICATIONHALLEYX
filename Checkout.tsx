import React, { useState } from 'react';
import { CreditCard } from 'lucide-react';

interface CartItem {
  id: number;
  name: string;
  price: number;
  qty: number;
}

interface Address {
  line1: string;
  line2: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
}

interface Props {
  cart: CartItem[];
  onPlaceOrder: (address: Address) => void;
}

const CustomerCheckout: React.FC<Props> = ({ cart, onPlaceOrder }) => {
  const [address, setAddress] = useState<Address>({
    line1: '', line2: '', city: '', state: '', zip: '', country: '', phone: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <div className="text-center py-12">
      <CreditCard className="mx-auto h-12 w-12 text-gray-400" />
      <h3 className="mt-2 text-sm font-medium text-gray-900">Checkout Page</h3>
      <p className="mt-1 text-sm text-gray-500">
        This page will handle the checkout process and order placement.
      </p>
      <div className="max-w-lg mx-auto mt-10 bg-white p-8 rounded shadow">
        <h2 className="text-xl font-bold mb-6 text-center">Checkout</h2>
        <div className="mb-4">
          <label>Shipping Address:</label>
          <input name="line1" placeholder="Address Line 1" className="w-full border rounded px-3 py-2 mb-2" value={address.line1} onChange={handleChange} />
          <input name="line2" placeholder="Address Line 2" className="w-full border rounded px-3 py-2 mb-2" value={address.line2} onChange={handleChange} />
          <input name="city" placeholder="City" className="w-full border rounded px-3 py-2 mb-2" value={address.city} onChange={handleChange} />
          <input name="state" placeholder="State" className="w-full border rounded px-3 py-2 mb-2" value={address.state} onChange={handleChange} />
          <input name="zip" placeholder="ZIP" className="w-full border rounded px-3 py-2 mb-2" value={address.zip} onChange={handleChange} />
          <input name="country" placeholder="Country" className="w-full border rounded px-3 py-2 mb-2" value={address.country} onChange={handleChange} />
          <input name="phone" placeholder="Phone" className="w-full border rounded px-3 py-2 mb-2" value={address.phone} onChange={handleChange} />
        </div>
        <div className="mb-4">
          <h3 className="font-semibold mb-2">Order Summary:</h3>
          {cart.map(item => (
            <div key={item.id} className="flex justify-between mb-1">
              <div>{item.name} x{item.qty}</div>
              <div>${(item.price * item.qty).toFixed(2)}</div>
            </div>
          ))}
          <div className="text-right font-bold mt-2">Total: ${total.toFixed(2)}</div>
        </div>
        <button
          className="w-full bg-primary-600 text-white py-2 rounded font-semibold"
          onClick={() => onPlaceOrder(address)}
        >
          Place Order
        </button>
      </div>
    </div>
  );
};

export default CustomerCheckout;