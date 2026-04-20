import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Package } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setLoading(true);
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      console.error("Login error:", err);
      setError(`Failed to sign in. Check your credentials.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-muted/30">
      <div className="flex items-center gap-3 mb-8">
        <img src="/StockGuard-Picsart.png" alt="StockGuard Logo" className="w-12 h-12 rounded-lg object-contain shadow-sm bg-white" />
        <h1 className="text-3xl font-bold tracking-tight">StockGuard</h1>
      </div>
      
      <div className="saas-card w-full max-w-md">
        <h2 className="text-xl font-semibold mb-6 text-center">Welcome back</h2>
        
        {error && (
          <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm p-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="saas-label">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="saas-input" 
              placeholder="you@company.com"
              required 
            />
          </div>

          <div>
            <label className="saas-label">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="saas-input" 
              placeholder="••••••••"
              required 
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="saas-button w-full mt-2"
          >
            {loading ? 'Signing in...' : 'Sign into account'}
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-muted-foreground">
          Don't have an account? <Link to="/signup" className="text-primary hover:underline font-medium">Get started</Link>
        </div>
      </div>
    </div>
  );
}
