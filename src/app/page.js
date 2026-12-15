import Link from 'next/link';

const features = [
  { icon: '🩸', title: 'Log up to 4 readings a day', text: 'Morning, after breakfast, after lunch and after dinner. Quick to add, easy to edit.' },
  { icon: '📊', title: 'Daily and monthly reports', text: 'See your highest, lowest and average glucose for the day, the month so far and last month.' },
  { icon: '🔒', title: 'Private and secure', text: 'Passwords are hashed and you only ever see your own data.' },
];

const steps = [
  ['1', 'Create an account', 'Sign up with your name, email and a password.'],
  ['2', 'Add your readings', 'Pick a date and time slot, then enter your mg/dl value.'],
  ['3', 'Read your reports', 'Check daily, month-to-date and monthly summaries.'],
];

const sample = [
  ['Morning (fasting)', 98],
  ['After breakfast', 142],
  ['After lunch', 126],
  ['After dinner', 135],
];

const faqs = [
  ['Is Sweety free?', 'Yes, this demo version is completely free.'],
  ['How many readings can I add per day?', 'Up to 4, one for each time slot.'],
  ['Is my data private?', 'Yes. Each account only sees its own readings.'],
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div>
            <span className="badge">Blood glucose tracker</span>
            <h1>Track your blood sugar, <span>stay in control.</span></h1>
            <p>Sweety helps you record daily glucose readings and understand your numbers with simple reports.</p>
            <div className="hero-actions">
              <Link href="/register" className="btn btn-primary btn-lg">Get started free</Link>
              <Link href="/login" className="btn btn-outline btn-lg">Log in</Link>
            </div>
          </div>

          <div className="preview">
            <div className="preview-head"><strong>Today&apos;s readings</strong><span className="muted">mg/dl</span></div>
            {sample.map(([slot, value]) => (
              <div className="preview-row" key={slot}><span>{slot}</span><strong>{value}</strong></div>
            ))}
            <div className="preview-foot">Average <strong>125.3</strong></div>
          </div>
        </div>
      </section>

      <section id="features" className="container section">
        <h2>Everything you need, nothing you don&apos;t</h2>
        <div className="grid-3">
          {features.map((f) => (
            <div className="card-box" key={f.title}>
              <div className="icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p className="muted">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="how">
        <div className="container section">
          <h2>How it works</h2>
          <div className="grid-3">
            {steps.map(([n, t, d]) => (
              <div className="card-box" key={n}>
                <div className="step-num">{n}</div>
                <h3>{t}</h3>
                <p className="muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="container section faq">
        <h2>Frequently asked questions</h2>
        {faqs.map(([q, a]) => (
          <div className="faq-item" key={q}><strong>{q}</strong><p className="muted">{a}</p></div>
        ))}
      </section>

      <section className="cta">
        <h2>Ready to start tracking?</h2>
        <Link href="/register" className="btn btn-lg cta-btn">Create your free account</Link>
      </section>
    </>
  );
}