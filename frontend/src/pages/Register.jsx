import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { UserPlus, Loader2 } from 'lucide-react';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'tenant' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.post('/auth/register', form);
      // Registration successful, redirect to login
      navigate('/', { state: { message: 'Registration successful. Please login.' } });
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-600/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-indigo-600/10 blur-[120px] rounded-full"></div>
      </div>

      <div className="card glass w-full max-w-md p-10 shadow-2xl relative z-10 animate-fade-in">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-tr from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg shadow-blue-500/30">
            <UserPlus className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Create an Account</h1>
          <p className="text-slate-500 mt-2 font-medium">Join RentOS to get started</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3.5 rounded-xl text-sm mb-6 font-semibold border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
            <input required type="text" name="name" value={form.name} onChange={handleChange} className="input-base" placeholder="John Doe" />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
            <input required type="email" name="email" value={form.email} onChange={handleChange} className="input-base" placeholder="name@example.com" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone (Optional)</label>
            <input type="text" name="phone" value={form.phone} onChange={handleChange} className="input-base" placeholder="0123456789" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
            <input required type="password" name="password" value={form.password} onChange={handleChange} className="input-base" placeholder="••••••••" minLength="6" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">I am a</label>
            <div className="grid grid-cols-2 gap-3">
              <label className={`cursor-pointer border p-3 rounded-xl text-center font-medium transition-colors ${form.role === 'tenant' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                <input type="radio" name="role" value="tenant" checked={form.role === 'tenant'} onChange={handleChange} className="sr-only" />
                Tenant
              </label>
              <label className={`cursor-pointer border p-3 rounded-xl text-center font-medium transition-colors ${form.role === 'landlord' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                <input type="radio" name="role" value="landlord" checked={form.role === 'landlord'} onChange={handleChange} className="sr-only" />
                Landlord
              </label>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 mt-2">
            {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Register'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account? <Link to="/" className="text-blue-600 font-semibold hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
