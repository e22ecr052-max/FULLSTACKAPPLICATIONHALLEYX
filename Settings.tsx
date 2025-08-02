import React from 'react';
import { Settings } from 'lucide-react';

const AdminSettings: React.FC = () => {
  return (
    <div className="text-center py-12">
      <Settings className="mx-auto h-12 w-12 text-gray-400" />
      <h3 className="mt-2 text-sm font-medium text-gray-900">Portal Settings</h3>
      <p className="mt-1 text-sm text-gray-500">
        This page will allow admins to customize portal branding and settings.
      </p>
    </div>
  );
};

export default AdminSettings; 