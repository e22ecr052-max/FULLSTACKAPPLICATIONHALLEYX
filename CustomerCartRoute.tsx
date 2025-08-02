import React, { useState } from 'react';
import CustomerCart from './Cart';

const CustomerCartRoute: React.FC = () => {
  const [cart, setCart] = useState<any[]>([]);
  const onCheckout = () => { /* ... */ };
  const onQtyChange = (id: number, qty: number) => { /* ... */ };

  return <CustomerCart cart={cart} onCheckout={onCheckout} onQtyChange={onQtyChange} />;
};

export default CustomerCartRoute;