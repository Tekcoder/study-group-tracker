import './globals.css';
import Link from 'next/link';
import { getSessionUser } from '@/lib/auth';
import LogoutButton from '@/components/LogoutButton';

export const metadata = {
  title: 'Study Group Tracker',
  description: 'Organize study sessions with other students.',
};

export default async function RootLayout({ children }) {
  const user = await getSessionUser();
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&display=swap"
        />
      </head>
      <body suppressHydrationWarning>
        <a className="skip-link" href="#main">Skip to content</a>
        <header className="topbar">
          <div className="topbar-inner">
            <Link href="/" className="wordmark">Study Group Tracker</Link>
            {user && (
              <nav aria-label="Main">
                <Link className="nav-link" href="/groups">Sessions</Link>
                <Link className="nav-link" href="/calendar">Calendar</Link>
                <Link className="nav-link" href="/profile">Profile</Link>
                <LogoutButton />
              </nav>
            )}
          </div>
        </header>
        <main id="main" className="page">{children}</main>
        <footer className="site-footer">
          <p>Study Group Tracker is a volunteer project for students at our local tech non-profit.</p>
        </footer>
      </body>
    </html>
  );
}
