import { Metadata } from 'next';
import Link from 'next/link';
import { PortableText } from '@portabletext/react';
import { client } from '@/lib/sanity/client';
import { faqsQuery, faqCategoriesQuery } from '@/lib/sanity/queries';
import { Accordion } from '@/components/ui/Accordion';
import type { FAQ, FAQCategory } from '@/types';
import { faqCategoryAnchor, groupByCategory, placeholderFAQs } from '@/lib/faqs';

export const metadata: Metadata = {
  title: 'FAQ | Iloomi',
  description: 'Frequently asked questions about Iloomi — The Collaborative Biographer.',
};

async function getFAQs() {
  try {
    const [faqs, categories] = await Promise.all([
      client.fetch(faqsQuery),
      client.fetch(faqCategoriesQuery),
    ]);

    if (faqs?.length > 0) {
      return { faqs, categories };
    }
    return null;
  } catch {
    return null;
  }
}

export default async function FAQPage() {
  const data = await getFAQs();
  const groupedFAQs = groupByCategory(placeholderFAQs);
  const categories = Object.keys(groupedFAQs);

  return (
    <div className="min-h-screen bg-off-white pt-24">
      <div className="mx-auto max-w-4xl px-6 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-dark-green mb-6">
            Frequently Asked <span className="text-marine-teal">Questions</span>
          </h1>
          <p className="text-xl text-dark-green/60 max-w-2xl mx-auto">
            Find answers to common questions about Iloomi — The Collaborative Biographer.
          </p>
        </div>

        {/* Quick Links */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map((category) => (
            <a
              key={category}
              href={`#${faqCategoryAnchor(category)}`}
              className="px-4 py-2 bg-white rounded-full text-dark-green hover:bg-purple hover:text-white transition-colors shadow-sm"
            >
              {category}
            </a>
          ))}
        </div>

        {/* FAQ Categories */}
        <div className="space-y-12">
          {categories.map((category) => (
            <section
              key={category}
              id={faqCategoryAnchor(category)}
              className="scroll-mt-32"
            >
              <h2 className="text-2xl font-bold text-dark-green mb-6">{category}</h2>
              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm">
                <Accordion
                  items={groupedFAQs[category].map((faq) => ({
                    id: faq.id,
                    title: faq.question,
                    content: faq.answer,
                  }))}
                />
              </div>
            </section>
          ))}
        </div>

        {/* Contact CTA */}
        <div className="mt-16 text-center bg-white rounded-2xl p-8 md:p-12 shadow-sm">
          <h3 className="text-2xl font-bold text-dark-green mb-4">
            Still have questions?
          </h3>
          <p className="text-dark-green/60 mb-6">
            Can&apos;t find the answer you&apos;re looking for? We&apos;re here to help.
          </p>
          <Link
            href="/support"
            className="inline-flex items-center gap-2 bg-purple text-white px-6 py-3 rounded-full font-medium hover:bg-purple/90 transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
