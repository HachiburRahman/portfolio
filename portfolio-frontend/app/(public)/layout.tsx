import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';
import { WhatsAppFab } from '@/components/shared/whatsapp-fab';

/**
 * Public route group — Section 04/05.
 *
 * Navbar and footer wrap every visitor-facing page. Neither contains a link to
 * the admin area, by design.
 *
 * The WhatsApp launcher lives here rather than in the root layout so it stays
 * off the dashboard, where a floating "message me" button aimed at the owner
 * would be nonsense.
 */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <Navbar />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
}
