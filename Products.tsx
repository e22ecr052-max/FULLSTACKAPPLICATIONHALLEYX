import React from 'react';
import { Package } from 'lucide-react';

const AdminProducts: React.FC = () => {
  return (
    <div className="text-center py-12">
      <Package className="mx-auto h-12 w-12 text-gray-400" />
      <h3 className="mt-2 text-sm font-medium text-gray-900">Product Management</h3>
      <p className="mt-1 text-sm text-gray-500">
        This page will allow admins to manage products with full CRUD operations.
      </p>
    </div>
  );
};

export default AdminProducts;