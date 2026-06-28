import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getFriendlyAuthError, useAuth } from '../auth/AuthContext';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingState } from '../components/LoadingState';

export function RegisterPage() {
  const navigate = useNavigate();
  const { register, isAuthenticated, isInitializing } = useAuth();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const normalizedFirstName = firstName.trim();
    const normalizedLastName = lastName.trim();
    const normalizedEmail = email.trim();

    if (!normalizedFirstName || !normalizedLastName || !normalizedEmail || !password) {
      setErrorMessage('Uzupelnij wszystkie wymagane pola.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Haslo musi miec co najmniej 6 znakow.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Hasla musza byc takie same.');
      return;
    }

    setIsSubmitting(true);

    try {
      await register({
        email: normalizedEmail,
        password,
        firstName: normalizedFirstName,
        lastName: normalizedLastName,
      });
      navigate('/tickets', { replace: true });
    } catch (error: unknown) {
      setErrorMessage(
        getFriendlyAuthError(error, 'Nie udalo sie zarejestrowac konta. Sprobuj ponownie.'),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!isInitializing && isAuthenticated) {
      navigate('/tickets', { replace: true });
    }
  }, [isAuthenticated, isInitializing, navigate]);

  if (isInitializing) {
    return (
      <section className="page auth-page">
        <LoadingState message="Sprawdzanie sesji..." />
      </section>
    );
  }

  return (
    <section className="page auth-page">
      <h1>Rejestracja</h1>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <label className="form-field" htmlFor="register-first-name">
          Imie
          <input
            id="register-first-name"
            type="text"
            autoComplete="given-name"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
          />
        </label>

        <label className="form-field" htmlFor="register-last-name">
          Nazwisko
          <input
            id="register-last-name"
            type="text"
            autoComplete="family-name"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
          />
        </label>

        <label className="form-field" htmlFor="register-email">
          E-mail
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>

        <label className="form-field" htmlFor="register-password">
          Haslo
          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>

        <label className="form-field" htmlFor="register-confirm-password">
          Potwierdzenie hasla
          <input
            id="register-confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </label>

        {errorMessage ? <ErrorMessage message={errorMessage} /> : null}

        <button type="submit" className="primary-button" disabled={isSubmitting}>
          {isSubmitting ? 'Rejestracja...' : 'Zarejestruj'}
        </button>
      </form>

      <p className="page-note">
        Masz juz konto? <Link to="/login">Przejdz do logowania</Link>.
      </p>
    </section>
  );
}
