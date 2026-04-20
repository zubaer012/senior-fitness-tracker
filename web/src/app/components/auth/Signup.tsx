import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { UserPlus, Mail, Lock } from 'lucide-react';
import { useAuth } from '@/app/context/AuthContext';

export function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    const result = await signup(email.trim(), password);
    setIsSubmitting(false);

    if (!result.success) {
      setError(result.error ?? 'Signup failed.');
      return;
    }
    navigate('/onboarding');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-md border-4 border-blue-200">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center bg-green-500 rounded-2xl p-5 mb-4">
            <UserPlus className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900">SeniorFit</h1>
          <p className="text-xl text-gray-600 mt-2">Your Personal Exercise Guide</p>
        </div>

        <h2 className="text-3xl font-bold text-gray-900 mb-8">Create account</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xl font-semibold text-gray-700 mb-2">
              Email address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-14 pr-4 py-4 text-xl border-2 border-gray-300 rounded-xl focus:outline-none focus:border-blue-500 transition-colors"
                autoComplete="email"
              />
            </div>
          </div>

          <div>
            <label className="block text-xl font-semibold text-gray-700 mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full pl-14 pr-4 py-4 text-xl border-2 border-gray-300 rounded-xl focus:outline-none focus:border-blue-500 transition-colors"
                autoComplete="new-password"
              />
            </div>
          </div>

          <div>
            <label className="block text-xl font-semibold text-gray-700 mb-2">
              Confirm password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Repeat your password"
                className="w-full pl-14 pr-4 py-4 text-xl border-2 border-gray-300 rounded-xl focus:outline-none focus:border-blue-500 transition-colors"
                autoComplete="new-password"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border-2 border-red-300 rounded-xl p-4">
              <p className="text-xl text-red-700">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white text-2xl font-bold py-5 rounded-xl transition-colors"
          >
            Create Account
          </button>
        </form>

        <p className="text-center text-xl text-gray-600 mt-8">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 font-bold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
