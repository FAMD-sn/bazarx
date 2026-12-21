import { ShieldCheck } from 'lucide-react';
import { useApp } from '../lib/appContext';
import { t } from '../lib/i18n';

export function LegalPage() {
  const { locale } = useApp();

  const sections = [
    {
      title: '1. Platform Role & 0% Goods Commission (Draft)',
      body: 'BAZARX operates strictly as a catalog, discovery, and communication platform connecting buyers with verified independent stores in Uzbekistan and Tajikistan. BAZARX charges 0% commission on product sales and does not act as a payment intermediary, escrow, or seller of record for goods.',
    },
    {
      title: '2. Terms of Service & Privacy Policy (Draft)',
      body: 'These drafts outline platform rules regarding account credentials, user-generated messages, business verification documents, and data minimization. Final compliance text under Uzbekistan and Tajikistan personal data and e-commerce statutes must be reviewed and approved by qualified local legal counsel prior to commercial launch.',
    },
    {
      title: '3. Seller Agreement & Verification (Draft)',
      body: 'Merchants must provide accurate legal registration information before publishing products. BAZARX reserves the right to suspend or reject stores that misrepresent inventory, pricing, or legal identity.',
    },
    {
      title: '4. Advertising Terms & Labeling (Draft)',
      body: 'All paid promotional placements (VIP Product, Featured Store, Top Search, Category Banner, Homepage Promotion, Regional Promotion, Flash Spotlight, Sponsored Collection) require moderation review prior to launch and carry explicit "Реклама" / "Спонсировано" disclosure.',
    },
    {
      title: '5. Refund Policy — BAZARX Platform Services Only (Draft)',
      body: 'Subscriptions and ad bookings are digital platform services billed strictly for BAZARX visibility tools. Refund eligibility applies solely to unfulfilled BAZARX service periods and never to physical goods exchanged between buyers and sellers.',
    },
  ];

  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-12 space-y-5">
      <div className="mk-card rounded-[16px] p-6 sm:p-8 space-y-2.5">
        <div className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#F0F1F4] px-2.5 py-1 text-[11px] font-semibold text-[#111111]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#0F8A43]" strokeWidth={1.75} />
          DRAFT
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight">
          {t(locale, 'footerLegal')}
        </h1>
      </div>

      <div className="space-y-3">
        {sections.map((s) => (
          <section key={s.title} className="mk-card rounded-[14px] p-5 sm:p-6 space-y-1.5">
            <h2 className="text-[15px] sm:text-[16px] font-semibold text-[#111111]">
              {s.title}
            </h2>
            <p className="text-[14px] text-[#6E737D] leading-relaxed">{s.body}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
