import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const Login = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const togglePassword = () => setShowPassword(!showPassword);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password,
      });

      console.log('Réponse API:', response.data); // Debug

      // 🔥 CHANGEMENT: Adaptation aux champs exacts de ton API
      // Ton backend retourne: { message, user_id, name, email }
      const token = response.data.access_token;

      const payload = JSON.parse(atob(token.split('.')[1]));
      const userId = payload.sub;
      const isAdmin = payload.is_admin;

      // Stocke dans localStorage pour persistance
      localStorage.setItem('auth_token', token);
      localStorage.setItem('user_id', userId);
      localStorage.setItem('user_name', email.split('@')[0]);
      localStorage.setItem('user_email', email);
      localStorage.setItem('is_admin', isAdmin);
      
      console.log('Login enregistré dans localStorage :', {
        user_id: userId,
        user_email: email,
        is_admin: isAdmin,
        token,
      }); // Debug

      // Appelle la fonction callback si fournie
      if (onLoginSuccess) {
        onLoginSuccess({ id: userId, email, token});
      }

      navigate('/dashboard');
    } catch (err) {
      console.error('Connection error:', err);
      
      //  CHANGEMENT: Gestion d'erreur adaptée à ton API
      // Ton backend retourne { error: 'Invalid credentials' }
      setError(
        err.response?.data?.error || 
        err.response?.data?.message || 
        'Incorrect email or password'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <h1 className="login-title">
            Connect to <span className="text-gradient">PSCI</span>
          </h1>
          <p className="login-subtitle">
            Acces to your dashboard and manage your audits easily.
          </p>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />

                <button 
                  type="button" 
                  onClick={togglePassword} 
                  className="toggle-password-btn"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Connecting...' : 'Sign In'}
            </button>
          </form>

          <p className="login-footer">
              Don't have an account yet ?{' '}
            <a href="/register" className="login-link">Register</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;

