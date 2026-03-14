import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy | Lio\'s Motion Finder',
  description: 'Our privacy policy - we collect no personal data.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">✈️</span>
            <span className="font-bold">Lio&apos;s Motion Finder</span>
          </Link>
        </div>
      </header>
      
      <main className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">Privacy Policy</h1>
        
        <div className="prose prose-invert max-w-none space-y-6">
          <p className="text-lg text-muted">
            Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
          
          <section className="bg-success/10 border border-success/30 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-success mb-2">🔒 The Short Version</h2>
            <p className="text-foreground">
              <strong>We do not collect, store, or process any personal data.</strong> No cookies, no tracking, no analytics. Your privacy is fully protected.
            </p>
          </section>
          
          <section>
            <h2 className="text-xl font-semibold mb-3">What We Don&apos;t Do</h2>
            <ul className="list-disc pl-6 space-y-2 text-muted">
              <li>We do <strong>NOT</strong> use cookies</li>
              <li>We do <strong>NOT</strong> use tracking pixels or analytics</li>
              <li>We do <strong>NOT</strong> collect your IP address</li>
              <li>We do <strong>NOT</strong> store your search history</li>
              <li>We do <strong>NOT</strong> require account creation or login</li>
              <li>We do <strong>NOT</strong> share any data with third parties</li>
              <li>We do <strong>NOT</strong> use any advertising networks</li>
            </ul>
          </section>
          
          <section>
            <h2 className="text-xl font-semibold mb-3">How This Site Works</h2>
            <p className="text-muted mb-4">
              Lio&apos;s Motion Finder is a simple flight search comparison tool that:
            </p>
            <ol className="list-decimal pl-6 space-y-2 text-muted">
              <li>Takes your search criteria (origin, destination, dates)</li>
              <li>Generates links to booking sites (Google Flights, Skyscanner, Kayak, airlines)</li>
              <li>Redirects you to those third-party sites when you click &quot;Book&quot;</li>
            </ol>
            <p className="text-muted mt-4">
              All processing happens in your browser. Nothing is sent to or stored on any server.
            </p>
          </section>
          
          <section>
            <h2 className="text-xl font-semibold mb-3">Third-Party Sites</h2>
            <p className="text-muted">
              When you click on booking links, you are redirected to third-party websites (Google Flights, Skyscanner, Kayak, Momondo, airline websites). These sites have their own privacy policies which we encourage you to review. We have no control over their data practices.
            </p>
          </section>
          
          <section>
            <h2 className="text-xl font-semibold mb-3">Affiliate Disclosure</h2>
            <p className="text-muted">
              Some booking links may be affiliate links. This means we may receive a small commission if you complete a booking through our links, at no extra cost to you. This helps keep the service free and does not affect the prices you see.
            </p>
          </section>
          
          <section>
            <h2 className="text-xl font-semibold mb-3">GDPR Compliance</h2>
            <p className="text-muted">
              Since we do not collect any personal data, there is nothing to delete, correct, or export. You have complete control over your data because we don&apos;t have any of it.
            </p>
          </section>
          
          <section>
            <h2 className="text-xl font-semibold mb-3">Children&apos;s Privacy</h2>
            <p className="text-muted">
              Our service does not collect any personal information from anyone, including children under 13 years of age.
            </p>
          </section>
          
          <section>
            <h2 className="text-xl font-semibold mb-3">Changes to This Policy</h2>
            <p className="text-muted">
              If we ever change our privacy practices (which we don&apos;t anticipate), we will update this page. Since we don&apos;t collect contact information, we cannot notify you directly.
            </p>
          </section>
          
          <section>
            <h2 className="text-xl font-semibold mb-3">Contact</h2>
            <p className="text-muted">
              If you have questions about this privacy policy, please reach out through GitHub where this project is hosted.
            </p>
          </section>
        </div>
        
        <div className="mt-12 pt-8 border-t border-border">
          <Link href="/" className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl inline-flex items-center gap-2">
            ← Back to Search
          </Link>
        </div>
      </main>
      
      <footer className="border-t border-border py-6 text-center text-sm text-muted">
        <p>© {new Date().getFullYear()} Lio&apos;s Motion Finder</p>
      </footer>
    </div>
  );
}
