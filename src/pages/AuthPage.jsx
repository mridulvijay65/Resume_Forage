import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, FileText, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/useAuthStore';
import { useResumeStore } from '../store/useResumeStore';

export default function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});

  const { login, register, isLoading } = useAuthStore();
  const { createResume } = useResumeStore();

  const validate = () => {
    const e = {};
    if (mode === 'register' && !form.name.trim()) e.name = 'Name is required.';
    if (!form.email.trim()) e.email = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email.';
    if (!form.password) e.password = 'Password is required.';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (mode === 'login') {
      const result = await login(form.email, form.password);
      if (result.success) {
        toast.success('Welcome back! 👋');
        navigate('/');
      } else {
        toast.error(result.message);
      }
    } else {
      const result = await register(form.name, form.email, form.password);
      if (result.success) {
        toast.success('Account created! Welcome to ResumeForge 🎉');
        navigate('/');
      } else {
        toast.error(result.message);
      }
    }
  };

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const features = [
    'Create unlimited professional resumes',
    'ATS score checker & optimization tips',
    '3 premium templates + color themes',
    'Share your resume via public link',
    'Version history & auto-save',
  ];

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--color-bg-primary)' }}>
      {/* Left Panel — Branding */}
      <div
        className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d6a9f 50%, #1a5276 100%)' }}
      >
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-10" style={{ background: 'white' }} />
          <div className="absolute -bottom-32 -left-16 w-80 h-80 rounded-full opacity-10" style={{ background: 'white' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full opacity-5" style={{ background: 'white' }} />
        </div>

        {/* Logo */}
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-3">
            <div className="p-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)' }}>
              <FileText size={24} color="white" />
            </div>
            <span className="text-white text-xl font-bold">ResumeForge</span>
          </Link>
        </div>

        {/* Hero text */}
        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Sparkles size={18} color="#fbbf24" />
              <span className="text-yellow-300 text-sm font-medium">Free forever — no credit card needed</span>
            </div>
            <h1 className="text-4xl font-bold text-white leading-tight mb-4">
              Build a resume that<br />
              <span style={{ color: '#93c5fd' }}>gets you hired.</span>
            </h1>
            <p className="text-blue-100 text-lg leading-relaxed mb-10">
              Professional templates, ATS optimization, and real-time preview — everything you need to land your dream job.
            </p>

            <div className="space-y-3">
              {features.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * i + 0.4 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(255,255,255,0.2)' }}>
                    <div className="w-2 h-2 rounded-full bg-white" />
                  </div>
                  <span className="text-blue-100 text-sm">{f}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Footer */}
        <div className="relative z-10">
          <p className="text-blue-200 text-xs">
            Trusted by 10,000+ job seekers worldwide
          </p>
        </div>
      </div>

      {/* Right Panel — Auth Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <FileText size={20} style={{ color: 'var(--color-primary)' }} />
            <span className="font-bold text-lg" style={{ color: 'var(--color-text-primary)' }}>ResumeForge</span>
          </div>

          {/* Tab toggle */}
          <div className="flex rounded-xl p-1 mb-8" style={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)' }}>
            {['login', 'register'].map((tab) => (
              <button
                key={tab}
                onClick={() => { setMode(tab); setErrors({}); }}
                className="flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-200"
                style={{
                  background: mode === tab ? 'var(--color-primary)' : 'transparent',
                  color: mode === tab ? 'white' : 'var(--color-text-secondary)',
                }}
              >
                {tab === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          {/* Heading */}
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="mb-8"
            >
              <h2 className="text-2xl font-bold mb-1" style={{ color: 'var(--color-text-primary)' }}>
                {mode === 'login' ? 'Welcome back' : 'Create your account'}
              </h2>
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                {mode === 'login'
                  ? 'Sign in to access your resumes'
                  : 'Join thousands of professionals building great resumes'}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence>
              {mode === 'register' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <InputField
                    icon={<User size={16} />}
                    label="Full Name"
                    type="text"
                    placeholder="Full Name"
                    value={form.name}
                    onChange={handleChange('name')}
                    error={errors.name}
                    autoComplete="name"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <InputField
              icon={<Mail size={16} />}
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange('email')}
              error={errors.email}
              autoComplete="email"
            />

            <InputField
              icon={<Lock size={16} />}
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder={mode === 'register' ? 'Min. 6 characters' : 'Your password'}
              value={form.password}
              onChange={handleChange('password')}
              error={errors.password}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              suffix={
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="p-1 rounded transition-colors"
                  style={{ color: 'var(--color-text-secondary)' }}>
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              }
            />

            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3 px-4 rounded-xl font-semibold text-white flex items-center justify-center gap-2 mt-6 transition-all"
              style={{
                background: isLoading ? 'var(--color-text-muted)' : 'var(--color-primary)',
                cursor: isLoading ? 'not-allowed' : 'pointer',
              }}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                </span>
              ) : (
                <>
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                  <ArrowRight size={16} />
                </>
              )}
            </motion.button>
          </form>

          {/* Guest mode link */}
          <div className="mt-6 text-center">
            <Link to="/" className="text-sm transition-colors" style={{ color: 'var(--color-text-secondary)' }}>
              Continue as guest →{' '}
              <span style={{ color: 'var(--color-primary)' }}>no sign-up needed</span>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function InputField({ icon, label, type, placeholder, value, onChange, error, autoComplete, suffix }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-text-primary)' }}>
        {label}
      </label>
      <div
        className="flex items-center gap-2 rounded-xl px-3 transition-all"
        style={{
          border: `1.5px solid ${error ? '#ef4444' : 'var(--color-border)'}`,
          background: 'var(--color-bg-elevated)',
        }}
      >
        <span style={{ color: 'var(--color-text-tertiary)', flexShrink: 0 }}>{icon}</span>
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          className="flex-1 py-3 bg-transparent text-sm outline-none"
          style={{ color: 'var(--color-text-primary)' }}
        />
        {suffix}
      </div>
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs mt-1"
          style={{ color: '#ef4444' }}
        >
          {error}
        </motion.p>
      )}
    </div>
  );
}
