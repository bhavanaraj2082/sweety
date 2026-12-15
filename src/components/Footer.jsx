import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="brand">🩸 Sweety</div>
          <p className="muted">A simple blood glucose tracker to help you understand your numbers.</p>
        </div>
        <div>
          <h4>Product</h4>
          <Link href="/#features">Features</Link>
          <Link href="/#how">How it works</Link>
          <Link href="/#faq">FAQ</Link>
        </div>
        <div>
          <h4>Account</h4>
          <Link href="/login">Log in</Link>
          <Link href="/register">Register</Link>
        </div>
        <div>
          <h4>Contact</h4>
          <span>support@sweety.example</span>
          <span>Bengaluru, India</span>
        </div>
      </div>
      <div className="footer-bottom">
        © {new Date().getFullYear()} Sweety. Not a substitute for medical advice.
      </div>
    </footer>
  );
}