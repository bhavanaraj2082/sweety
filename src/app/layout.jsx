import './globals.css';
import { AuthProvider } from '@/components/AuthProvider';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Sweety – Blood Glucose Tracker',
  description: 'Record daily glucose readings and view simple reports.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <div className="app-shell">
            <Header />
            <div className="app-content">{children}</div>
            <Footer />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}