import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import zxcvbn from 'zxcvbn';
import './Login.css';
import './Register.css';

const CONSENT_TEXT = `DÉCLARATION DE CONSENTEMENT ET D'AUTORISATION — PSCI RGPD Audit

En créant un compte sur la plateforme PSCI, vous acceptez les conditions suivantes :

1. TRAITEMENT DES DONNÉES PERSONNELLES
   Vos données personnelles (nom, prénom, adresse e-mail, adresse IP) sont collectées
   et traitées conformément au Règlement Général sur la Protection des Données (RGPD —
   Règlement UE 2016/679). La base légale du traitement est votre consentement explicite
   (Art. 6.1.a du RGPD).

2. AUTORISATION DE SCRAPING
   En lançant un audit depuis votre compte, vous déclarez sur l'honneur être le
   propriétaire légitime ou l'administrateur autorisé du site internet soumis à l'analyse.
   Vous autorisez PSCI à effectuer une analyse automatisée (scraping) dudit site à des
   fins exclusives d'audit de conformité RGPD.

3. RESPONSABILITÉ EN CAS DE FAUSSE DÉCLARATION
   Toute déclaration mensongère quant à la propriété ou aux droits d'administration
   du site audité engage votre responsabilité civile et pénale. PSCI se réserve le droit
   de transmettre les informations nécessaires aux autorités compétentes en cas d'usage
   frauduleux de la plateforme.

4. CONSERVATION DES DONNÉES
   Vos données sont conservées pendant la durée de votre abonnement et supprimées
   dans un délai de 30 jours suivant la clôture de votre compte, sauf obligation légale
   contraire.

5. VOS DROITS
   Conformément au RGPD, vous disposez d'un droit d'accès, de rectification, d'effacement,
   de portabilité et d'opposition à vos données. Vous pouvez exercer ces droits en nous
   contactant à : privacy@psci-audit.fr

En cochant la case ci-dessous, vous confirmez avoir lu, compris et accepté l'intégralité
des présentes conditions.`;

const SCORE_LABELS = ['Très faible', 'Faible', 'Moyen', 'Fort', 'Très fort'];
const SCORE_COLORS = ['#e53e3e', '#dd6b20', '#d69e2e', '#38a169', '#2b6cb0'];

const Register = () => {
  const [firstName, setFirstName] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(null);

  const [consentGiven, setConsentGiven] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handlePasswordChange = (e) => {
    const val = e.target.value;
    setPassword(val);
    setPasswordStrength(val.length > 0 ? zxcvbn(val) : null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!consentGiven) {
      setError('Vous devez accepter les conditions pour créer un compte.');
      return;
    }

    if (!passwordStrength || passwordStrength.score < 2) {
      setError('Le mot de passe est trop faible. Choisissez un mot de passe plus sécurisé.');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/users/register', {
        first_name: firstName,
        name,
        email,
        password,
        consent_given: true,
        consent_text: CONSENT_TEXT,
      });

      console.log('Registration successful:', response.data);
      alert('Inscription réussie ! Vous pouvez maintenant vous connecter.');
      navigate('/login');
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Erreur lors de l'inscription"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container" style={{ maxWidth: '560px' }}>
        <div className="login-card">
          <h1 className="login-title">
            Créer un compte <span className="text-gradient">PSCI</span>
          </h1>
          <p className="login-subtitle">
            Rejoignez PSCI pour gérer vos audits RGPD.
          </p>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit} className="login-form">

            {/* Prénom */}
            <div className="form-group">
              <label htmlFor="firstName">Prénom</label>
              <input
                type="text"
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Votre prénom"
                required
              />
            </div>

            {/* Nom */}
            <div className="form-group">
              <label htmlFor="name">Nom</label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Votre nom de famille"
                required
              />
            </div>

            {/* Email */}
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="votre@email.com"
                required
              />
            </div>

            {/* Mot de passe + zxcvbn */}
            <div className="form-group">
              <label htmlFor="password">Mot de passe</label>
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                value={password}
                onChange={handlePasswordChange}
                placeholder="Minimum 12 caractères"
                required
                minLength="12"
              />
              <label style={{ fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input type="checkbox" onChange={() => setShowPassword(!showPassword)} />
                Afficher le mot de passe
              </label>

              {/* Barre de force */}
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
                          : 'rgba(255,255,255,0.15)',
                        transition: 'background-color 0.3s'
                      }} />
                    ))}
                  </div>
                  <p style={{ fontSize: '0.8rem', color: SCORE_COLORS[passwordStrength.score], margin: 0 }}>
                    Force : <strong>{SCORE_LABELS[passwordStrength.score]}</strong>
                    {passwordStrength.feedback.suggestions.length > 0 && (
                      <span style={{ color: 'rgba(255,255,255,0.5)' }}>
                        {' — '}{passwordStrength.feedback.suggestions[0]}
                      </span>
                    )}
                  </p>
                </div>
              )}
            </div>

            {/* Contrat RGPD */}
            <div className="form-group consent-group">
              <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                Contrat de consentement RGPD
              </label>
              <div className="consent-contract" style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: '8px',
                padding: '12px 16px',
                maxHeight: '200px',
                overflowY: 'auto',
                fontSize: '0.78rem',
                lineHeight: '1.6',
                whiteSpace: 'pre-wrap',
                color: 'rgba(255,255,255,0.75)',
                marginBottom: '12px',
                fontFamily: 'monospace',
              }}>
                {CONSENT_TEXT}
              </div>
              <label className="consent-label" style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="consent-checkbox"
                  style={{ marginTop: '2px', flexShrink: 0 }}
                />
                <span className="consent-text" style={{ fontSize: '0.85rem' }}>
                  J'ai lu et j'accepte l'intégralité des conditions ci-dessus, incluant la
                  déclaration de propriété des sites que j'auditerai et les conséquences
                  en cas de fausse déclaration.
                </span>
              </label>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading || !consentGiven}
            >
              {loading ? 'Création en cours...' : "Créer mon compte"}
            </button>
          </form>

          <p className="login-footer">
            Déjà un compte ?{' '}
            <a href="/login" className="login-link">Se connecter</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
