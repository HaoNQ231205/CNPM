import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { Building2, ArrowRight, Loader2 } from 'lucide-react';

const DEMO = [
  { role: 'Landlord', email: 'admin@example.com',   pw: 'password123' },
  { role: 'Tenant',   email: 'tenant1@example.com', pw: 'password123' },
];

const Login = () => {
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate(res.data.user.role === 'landlord' ? '/landlord/overview' : '/tenant/overview');
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid email or password.');
    } finally { setLoading(false); }
  };

  const fillDemo = (email, pw) => { setEmail(email); setPassword(pw); setError(''); };

  return (
    <div className="min-h-screen flex" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Left — Brand Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-slate-900 flex-col justify-between p-12 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 blur-[100px] rounded-full"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/20 blur-[100px] rounded-full"></div>
        </div>

        <div className="relative z-10 flex items-center gap-3 animate-fade-in">
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <span className="text-white font-bold text-2xl tracking-tight">RentOS</span>
        </div>

        <div className="relative z-10 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <blockquote className="text-4xl font-extrabold text-white leading-tight mb-6 tracking-tight">
            Managing rentals<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
              should be effortless.
            </span>
          </blockquote>
          <p className="text-slate-300 text-lg max-w-md leading-relaxed">
            One platform for landlords to manage properties and for tenants to track payments securely.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-4 animate-fade-in" style={{ animationDelay: '0.2s' }}>
          {[
            { n: '100%', label: 'Digital invoices' },
            { n: '2 min', label: 'Setup time' },
            { n: '0', label: 'Spreadsheets needed' },
            { n: '24/7', label: 'Access anywhere' },
          ].map(item => (
            <div key={item.label} className="bg-white/5 backdrop-blur-md rounded-2xl p-5 border border-white/10 hover:bg-white/10 transition-colors">
              <p className="text-3xl font-bold text-white mb-1">{item.n}</p>
              <p className="text-slate-400 text-sm font-medium">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right — Form Panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-900 text-lg">RentOS</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-1">Welcome back</h2>
          <p className="text-slate-500 text-sm mb-8">Sign in to your workspace</p>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <input
                type="email" required
                value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-base"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
              <input
                type="password" required
                value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-base"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
              {loading
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</>
                : <><span>Sign in</span><ArrowRight className="w-4 h-4" /></>
              }
            </button>
          </form>

          <div className="flex items-center justify-between mt-5">
            <Link to="/forgot-password" className="text-sm text-slate-500 hover:text-blue-600 font-medium transition-colors">Forgot password?</Link>
            <Link to="/register" className="text-sm text-blue-600 font-semibold hover:text-blue-700 transition-colors">Create account →</Link>
          </div>

          {/* Demo Accounts */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              Demo accounts
            </p>
            <div className="space-y-2">
              {DEMO.map(d => (
                <button
                  key={d.role}
                  type="button"
                  onClick={() => fillDemo(d.email, d.pw)}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all text-left group"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{d.role}</p>
                    <p className="text-xs text-slate-400">{d.email}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
