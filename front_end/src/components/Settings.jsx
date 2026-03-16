import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import zxcvbn from 'zxcvbn';
import './Settings.css';

const SCORE_LABELS = ['Très faible', 'Faible', 'Moyen', 'Fort', 'Très fort'];
const SCORE_COLORS = ['#e53e3e', '#dd6b20', '#d69e2e', '#38a169', '#2b6cb0'];

const Settings = () => {
  const [activeTab, setActiveTab] = useState('profile'); // profile, password, audits
  const [user, setUser] = useState(null);
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  // Form states
  const [profileData, setProfileData] = useState({ name: '', email: '' });
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordStrength, setPasswordStrength] = useState(null);

  // Load user data on mount
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const userName = localStorage.getItem('user_name');
    const userEmail = localStorage.getItem('user_email');

    if (!token) {
      navigate('/login');
      return;
    }

    setUser({ name: userName, email: userEmail });
    setProfileData({ name: userName, email: userEmail });

    // Load audits
    const fetchAudits = async () => {
      setLoading(true);
      try {
        const response = await axios.get('http://localhost:5000/api/audit/audits', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAudits(response.data);
      } catch (err) {
        console.error('Error loading audits:', err);
        setAudits([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAudits();
  }, [navigate]);

  // Update profile
  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await axios.put(`http://localhost:5000/api/users/me`, {
        name: profileData.name,
        email: profileData.email,
        consent_given: true
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` }
      });

      localStorage.setItem('user_name', profileData.name);
      localStorage.setItem('user_email', profileData.email);

      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Error updating profile');
    } finally {
      setLoading(false);
    }
  };

  // Update password
  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    const pwdPattern = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[\W_]).{12,}$/;
    if (!pwdPattern.test(passwordData.newPassword)) {
      setError('Le mot de passe doit comporter au moins 12 caractères, dont une lettre, un chiffre et un caractère spécial.');
      return;
    }

    setLoading(true);
    try {
      await axios.put(`http://localhost:5000/api/users/me`, {
        password: passwordData.newPassword
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` }
      });

      setSuccess('Password updated successfully!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Error updating password');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div className="loading-state">Loading...</div>;

  return (
    <div className="settings-page">
      <div className="settings-container">
        <div className="settings-header">
          <h1 className="settings-title">Account Settings</h1>
          <p className="settings-subtitle">Manage your profile and preferences</p>
        </div>

        {/* Tabs Navigation */}
        <div className="settings-tabs">
          <button className={`tab-button ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>Profile</button>
          <button className={`tab-button ${activeTab === 'password' ? 'active' : ''}`} onClick={() => setActiveTab('password')}>Password</button>
          <button className={`tab-button ${activeTab === 'audits' ? 'active' : ''}`} onClick={() => setActiveTab('audits')}>Audit History</button>
        </div>

        {/* Messages */}
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        {/* Tab Content */}
        <div className="settings-content">

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="tab-panel">
              <h2 className="panel-title">Personal Information</h2>
              <form onSubmit={handleProfileUpdate} className="settings-form">
                <div className="form-group">
                  <label htmlFor="name">Name</label>
                  <input type="text" id="name" value={profileData.name} onChange={(e) => setProfileData({ ...profileData, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input type="email" id="email" value={profileData.email} onChange={(e) => setProfileData({ ...profileData, email: e.target.value })} required />
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</button>
                  <button type="button" className="btn btn-ghost" onClick={() => navigate('/dashboard')}>Cancel</button>
                </div>
              </form>
            </div>
          )}

          {/* Password Tab */}
          {activeTab === 'password' && (
            <div className="tab-panel">
              <h2 className="panel-title">Change Password</h2>
              <form onSubmit={handlePasswordUpdate} className="settings-form">
                <div className="form-group">
                  <label htmlFor="currentPassword">Current Password</label>
                  <input type="password" id="currentPassword" value={passwordData.currentPassword} onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })} placeholder="••••••••" required />
                </div>
                <div className="form-group">
                  <label htmlFor="newPassword">New Password</label>
                  <input
                    type="password"
                    id="newPassword"
                    value={passwordData.newPassword}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPasswordData({ ...passwordData, newPassword: val });
                      setPasswordStrength(val.length > 0 ? zxcvbn(val) : null);
                    }}
                    placeholder="••••••••"
                    minLength="12"
                    required
                  />
                  {passwordStrength !== null && (
                    <div style={{ marginTop: '8px' }}>
                      <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                        {[0, 1, 2, 3, 4].map((i) => (
                          <div key={i} style={{
                            flex: 1,
                            height: '6px',
                            borderRadius: '3px',
                            backgroundColor: i <= passwordStrength.score
                              ? SCORE_COLORS[passwordStrength.score]
                              : 'rgba(0,0,0,0.1)',
                            transition: 'background-color 0.3s'
                          }} />
                        ))}
                      </div>
                      <p style={{ fontSize: '0.8rem', color: SCORE_COLORS[passwordStrength.score], margin: 0 }}>
                        Force : <strong>{SCORE_LABELS[passwordStrength.score]}</strong>
                        {passwordStrength.feedback.suggestions.length > 0 && (
                          <span style={{ color: '#666' }}>
                            {' — '}{passwordStrength.feedback.suggestions[0]}
                          </span>
                        )}
                      </p>
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm New Password</label>
                  <input type="password" id="confirmPassword" value={passwordData.confirmPassword} onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} placeholder="••••••••" minLength="12" required />
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Updating...' : 'Update Password'}</button>
                </div>
              </form>
            </div>
          )}

          {/* Audits History Tab */}
          {activeTab === 'audits' && (
            <div className="tab-panel">
              <h2 className="panel-title">Audit History</h2>
              {loading ? (
                <div className="empty-state">Loading audits...</div>
              ) : audits.length === 0 ? (
                <div className="empty-state">No audits yet. Run an audit from your dashboard!</div>
              ) : (
                <div className="audits-list">
                  {audits.map((audit, index) => (
                    <div key={audit.id || index} className="audit-item">
                      <div className="audit-info">
                        <h3 className="audit-url">{audit.site || audit.url}</h3>
                        <p className="audit-date">{new Date(audit.timestamp || audit.date).toLocaleString()}</p>
                      </div>
                      <div className="audit-score">
                        <span className={`score-value ${(audit.score || 0) < 50 ? 'fail' : 'pass'}`}>
                          {audit.score || 0}/100
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Settings;