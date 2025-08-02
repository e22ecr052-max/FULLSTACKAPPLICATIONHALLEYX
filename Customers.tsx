import React from 'react';
import { Users } from 'lucide-react';

const AdminCustomers: React.FC = () => {
  return (
    <div className="text-center py-12">
      <Users className="mx-auto h-12 w-12 text-gray-400" />
      <h3 className="mt-2 text-sm font-medium text-gray-900">Customer Management</h3>
      <p className="mt-1 text-sm text-gray-500">
        This page will allow admins to manage customers, including impersonation functionality.
      </p>
    </div>
  );
};

export default AdminCustomers; 