import type { Metadata } from 'next';
import Link from 'next/link';
import { Accordion } from '@/components/ui/Accordion';
import { SUPPORT_EMAIL, SupportForm } from '@/components/support/SupportForm';
import { faqCategoryAnchor, groupByCategory, placeholderFAQs } from '@/lib/faqs';

const SITE_URL = 'https://www.iloomi.com';
const title = 'Support | Iloomi';
const description =
  'Get help with Iloomi: answers to common questions, how to update the app, and a way to write to us. We usually reply within a day.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/support` },
  openGraph: { title, description, type: 'website', url: `${SITE_URL}/support`, images: ['/opengraph-image.png'] },
};

/** The questions people ask support most, from the same list /faq shows. */
const TOP_QUESTION_IDS = ['27', '3', '24', '20'];

export default function SupportPage() {
  const topQuestions = TOP_QUESTION_IDS.map((id) => placeholderFAQs.find((faq) => faq.id === id)).filter(
    (faq) => faq !== undefined,
  );
  const categories = Object.keys(groupByCategory(placeholderFAQs));

  return (
    <section className="px-6 pt-28 pb-24 md:pt-30">
      <div className="mx-auto max-w-[720px]">
        <p className="mb-3.5 text-[13px] font-bold uppercase tracking-[0.14em] text-marine-teal">Support</p>
        <h1 className="font-serif text-4xl leading-[1.05] text-ink md:text-[56px]">
          How can we <em className="font-normal text-dark-green">help?</em>
        </h1>
        <p className="mt-5.5 text-lg leading-relaxed text-muted">
          Most answers are a tap away below. If yours isn&rsquo;t, write to us and a real person will reply.
        </p>

        {/* FAQ highlights */}
        <div className="mt-12">
          <h2 className="font-serif text-2xl text-ink md:text-3xl">Common questions</h2>
          <div className="mt-5 rounded-md bg-white px-6 py-2 shadow-sm md:px-8">
            <Accordion
              items={topQuestions.map((faq) => ({ id: faq.id, title: faq.question, content: faq.answer }))}
            />
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            {categories.map((category) => (
              <Link
                key={category}
                href={`/faq#${faqCategoryAnchor(category)}`}
                className="rounded-full border border-[#d8d0c4] bg-white px-4 py-2 text-[15px] text-dark-green transition-colors hover:border-dark-green"
              >
                {category}
              </Link>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3 text-[16px] font-semibold">
            <Link href="/faq" className="text-dark-green underline underline-offset-4 hover:text-purple">
              See all FAQs
            </Link>
            <Link href="/faq/update" className="text-dark-green underline underline-offset-4 hover:text-purple">
              Get the latest version
            </Link>
          </div>
        </div>

        {/* Contact form */}
        <div className="mt-16 border-t border-[#ddd6cb] pt-12">
          <h2 className="font-serif text-2xl text-ink md:text-3xl">Write to us</h2>
          <p className="mt-2 mb-7 text-base leading-relaxed text-muted">
            Tell us what&rsquo;s going on and we&rsquo;ll reply by email.
          </p>
          <SupportForm />
          <p className="mt-8 text-center text-base text-muted">
            Prefer email?{' '}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-dark-green underline underline-offset-4 hover:text-purple">
              {SUPPORT_EMAIL}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
