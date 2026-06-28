import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getFriendlyAuthError, useAuth } from '../auth/AuthContext';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingState } from '../components/LoadingState';

type LoginLocationState = {
  from?: string;
};

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, isInitializing } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const redirectPath = useMemo(() => {
    const state = location.state as LoginLocationState | null;
    return state?.from && state.from.startsWith('/') ? state.from : '/tickets';
  }, [location.state]);

  useEffect(() => {
    if (!isInitializing && isAuthenticated) {
      navigate(redirectPath, { replace: true });
    }
  }, [isInitializing, isAuthenticated, navigate, redirectPath]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const normalizedEmail = email.trim();
    if (!normalizedEmail || !password.trim()) {
      setErrorMessage('Uzupelnij e-mail i haslo.');
      return;
    }

    setIsSubmitting(true);

    try {
      await login({ email: normalizedEmail, password });
      navigate(redirectPath, { replace: true });
    } catch (error: unknown) {
      setErrorMessage(
        getFriendlyAuthError(
          error,
          'Nie udalo sie zalogowac. Sprawdz dane i sprobuj ponownie.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isInitializing) {
    return (
      <section className="page auth-page">
        <LoadingState message="Sprawdzanie sesji..." />
      </section>
    );
  }

  return (
    <section className="page auth-page">
      <h1>Logowanie</h1>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <label className="form-field" htmlFor="login-email">
          E-mail
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>

        <label className="form-field" htmlFor="login-password">
          Haslo
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>

        {errorMessage ? <ErrorMessage message={errorMessage} /> : null}

        <button type="submit" className="primary-button" disabled={isSubmitting}>
          {isSubmitting ? 'Logowanie...' : 'Zaloguj'}
        </button>
      </form>

      <p className="page-note">
        Nie masz konta? <Link to="/register">Przejdz do rejestracji</Link>.
      </p>
    </section>
  );
}
