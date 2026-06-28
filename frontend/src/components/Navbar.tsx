import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

type NavbarProps = {
  userLabel?: string;
};

export function Navbar({ userLabel }: NavbarProps) {
  const navigate = useNavigate();
  const { currentUser, role, logout } = useAuth();

  const isAuthenticated = Boolean(currentUser);
  const resolvedUserLabel =
    userLabel ??
    (currentUser
      ? `${currentUser.firstName} ${currentUser.lastName} (${currentUser.email})`
      : 'Zalogowany uzytkownik');

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="navbar">
      <div className="navbar-brand">Cloud HelpDesk</div>

      <nav className="navbar-links" aria-label="Nawigacja glowna">
        <NavLink
          to="/tickets"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          Zgloszenia
        </NavLink>
        <NavLink
          to="/tickets/new"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          Dodaj zgloszenie
        </NavLink>
      </nav>

      <div className="navbar-user">
        <span className="user-label">
          {resolvedUserLabel}
          {role ? ` (${role})` : ''}
        </span>
        {isAuthenticated ? (
          <button type="button" className="secondary-button" onClick={handleLogout}>
            Wyloguj
          </button>
        ) : (
          <button
            type="button"
            className="secondary-button"
            onClick={() => navigate('/login')}
          >
            Zaloguj
          </button>
        )}
      </div>
    </header>
  );
}
