'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import Image from 'next/image';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const response = await api.post('token/', { username, password });
      await login(response.data.access, response.data.refresh);
    } catch (err: unknown) {
      const errorData = err as { response?: { data?: { detail?: string } } };
      setError(errorData.response?.data?.detail || 'Invalid credentials');
    }
  };

  return (
    <div className="flex min-h-screen flex-1 flex-col pt-10 px-6 lg:px-8 bg-white">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm text-center">
        <div className="flex justify-center mb-4">
          <Image src="/v-logo.png" alt="Velocity Logo" width={200} height={70} className="object-contain" priority />
        </div>
        <h2 className="mt-2 text-center text-3xl font-extrabold tracking-tight text-gray-900">
          Sign in to HRMS
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Enter your credentials to access your portal
        </p>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="username" className="block text-sm font-semibold leading-6 text-gray-700">
              Username
            </label>
            <div className="mt-2">
              <input
                id="username"
                name="username"
                type="text"
                required
                placeholder="Enter your username"
                className="block w-full rounded-lg border-gray-300 border-2 py-3 text-gray-900 shadow-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600 sm:text-sm sm:leading-6 px-4 transition-all"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold leading-6 text-gray-700">
              Password
            </label>
            <div className="mt-2">
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="••••••••"
                className="block w-full rounded-lg border-gray-300 border-2 py-3 text-gray-900 shadow-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600 sm:text-sm sm:leading-6 px-4 transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-red-50 border border-red-200">
              <p className="text-red-600 text-sm font-medium">{error}</p>
            </div>
          )}

          <div>
            <button
              type="submit"
              className="flex w-full justify-center rounded-lg bg-blue-600 px-3 py-3 text-sm font-bold leading-6 text-white shadow-md hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-all active:scale-[0.98]"
            >
              Sign in
            </button>
          </div>
        </form>
        
        <p className="mt-8 text-center text-xs text-gray-400">
          &copy; 2026 HRMS Portal. All rights reserved.
        </p>
      </div>
    </div>
  );
}
