import React, { useState, useEffect } from 'react';
import { User } from 'lucide-react';

const CustomerProfile: React.FC = () => {
  const [profile, setProfile] = useState({ first_name: '', last_name: '', email: '' });
  const [edit, setEdit] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');

  useEffect(() => {
    // Fetch profile from backend
    fetch('/api/customers/me', {
      headers: { Authorization: `Bearer ${localStorage.getItem('customerToken')}` }
    })
      .then(res => res.json())
      .then(data => setProfile(data));
  }, []);

  const handleSave = async () => {
    setError('');
    setSuccess('');
    try {
      const res = await fetch('/api/customers/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('customerToken')}`
        },
        body: JSON.stringify(profile)
      });
      if (res.ok) {
        setSuccess('Profile updated!');
        setEdit(false);
      } else {
        const data = await res.json();
        setError(data.error || 'Update failed');
      }
    } catch {
      setError('Server error');
    }
  };

  const handleChangePassword = async () => {
    setPwError('');
    setPwSuccess('');
    if (newPassword !== confirmPassword) {
      setPwError('Passwords do not match');
      return;
    }
    try {
      const res = await fetch('/api/customers/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('customerToken')}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      if (res.ok) {
        setPwSuccess('Password changed!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        const data = await res.json();
        setPwError(data.error || 'Change failed');
      }
    } catch {
      setPwError('Server error');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-8 rounded shadow">
      <div className="text-center py-12">
        <User className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Profile Settings</h3>
        <p className="mt-1 text-sm text-gray-500">
          This page will allow customers to update their profile information and change password.
        </p>
      </div>
      <div className="space-y-4">
        <input
          type="text"
          className="w-full border rounded px-3 py-2"
          value={profile.first_name}
          disabled={!edit}
          onChange={e => setProfile({ ...profile, first_name: e.target.value })}
          placeholder="First Name"
        />
        <input
          type="text"
          className="w-full border rounded px-3 py-2"
          value={profile.last_name}
          disabled={!edit}
          onChange={e => setProfile({ ...profile, last_name: e.target.value })}
          placeholder="Last Name"
        />
        <input
          type="email"
          className="w-full border rounded px-3 py-2"
          value={profile.email}
          disabled
          placeholder="Email"
        />
        {edit ? (
          <button
            className="w-full bg-primary-600 text-white py-2 rounded font-semibold"
            onClick={handleSave}
          >
            Save Changes
          </button>
        ) : (
          <button
            className="w-full bg-gray-200 text-gray-700 py-2 rounded font-semibold"
            onClick={() => setEdit(true)}
          >
            Edit Profile
          </button>
        )}
        {error && <div className="text-red-500 text-center">{error}</div>}
        {success && <div className="text-green-500 text-center">{success}</div>}
      </div>
      <hr className="my-6" />
      <h3 className="text-lg font-semibold mb-2">Change Password</h3>
      <div className="space-y-3">
        <input
          type="password"
          className="w-full border rounded px-3 py-2"
          value={currentPassword}
          onChange={e => setCurrentPassword(e.target.value)}
          placeholder="Current Password"
        />
        <input
          type="password"
          className="w-full border rounded px-3 py-2"
          value={newPassword}
          onChange={e => setNewPassword(e.target.value)}
          placeholder="New Password"
        />
        <input
          type="password"
          className="w-full border rounded px-3 py-2"
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          placeholder="Confirm New Password"
        />
        <button
          className="w-full bg-primary-600 text-white py-2 rounded font-semibold"
          onClick={handleChangePassword}
        >
          Change Password
        </button>
        {pwError && <div className="text-red-500 text-center">{pwError}</div>}
        {pwSuccess && <div className="text-green-500 text-center">{pwSuccess}</div>}
      </div>
    </div>
  );
};

export default CustomerProfile;