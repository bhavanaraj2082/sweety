'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from './AuthProvider';

export default function Header() {
  const { user, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.push('/');
  }

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link href="/" className="brand">🩸 Sweety</Link>

        <nav className="nav-links">
          <Link href="/" className="nav-link">Home</Link>
          <Link href="/#features" className="nav-link">Features</Link>
          <Link href="/#how" className="nav-link">How it works</Link>
          {user && <Link href="/dashboard" className="nav-link">Dashboard</Link>}
        </nav>

        <div className="nav-right">
          {user ? (
            <>
              <div className="user-chip">
                <span className="avatar">{user.name.charAt(0).toUpperCase()}</span>
                <span className="user-name">{user.name}</span>
              </div>
              <button className="btn btn-outline" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-outline">Log in</Link>
              <Link href="/register" className="btn btn-primary">Register</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}