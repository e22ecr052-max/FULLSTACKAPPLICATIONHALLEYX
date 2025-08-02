import React, { useState } from 'react';
import CustomerCheckout from './Checkout';

const CustomerCheckoutRoute: React.FC = () => {
  const [cart, setCart] = useState<any[]>([]);
  const onPlaceOrder = (address: any) => { /* ... */ };

  return <CustomerCheckout cart={cart} onPlaceOrder={onPlaceOrder} />;
};

export default CustomerCheckoutRoute;