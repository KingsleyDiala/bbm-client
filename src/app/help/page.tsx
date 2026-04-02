'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PiCaretDownBold, PiArrowLeft, PiEnvelope, PiPhone } from 'react-icons/pi';
import { routes } from '@/config/routes';
import Logo from '@/components/logo';
import { useCommonTranslation } from '@/hooks/use-translation';
import LanguageSwitcher from '@/components/language-switcher';
import ThemeButtonSwitcher from '@/components/settings/theme-button-switcher';

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-gray-0 dark:border-gray-200">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium text-gray-900 transition-colors hover:bg-gray-50 dark:hover:bg-gray-100"
      >
        <span>{question}</span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.25, ease: 'easeInOut' }}
        >
          <PiCaretDownBold className="h-4 w-4 shrink-0 text-gray-500" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
          >
            <div className="border-t border-gray-200 px-5 py-4 text-sm leading-relaxed text-gray-600 dark:border-gray-200">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FAQSection({
  title,
  items,
}: {
  title: string;
  items: { question: string; answer: string }[];
}) {
  return (
    <div className="mb-8">
      <h2 className="mb-4 text-xl font-semibold text-gray-1000">{title}</h2>
      <div className="space-y-3">
        {items.map((item, index) => (
          <FAQItem key={index} question={item.question} answer={item.answer} />
        ))}
      </div>
    </div>
  );
}

function ContactForm({ t }: { t: (key: string) => string }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mailtoLink = `mailto:service@ba-fahrschule.de?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${t('helpPage.contact.form.nameLabel')}: ${name}\n${t('helpPage.contact.form.emailLabel')}: ${email}\n\n${message}`)}`;
    window.location.href = mailtoLink;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="name"
            className="mb-1.5 block text-sm font-medium text-gray-900"
          >
            {t('helpPage.contact.form.nameLabel')}
          </label>
          <input
            id="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('helpPage.contact.form.namePlaceholder')}
            className="w-full rounded-lg border border-gray-300 bg-gray-0 px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary dark:border-gray-200"
          />
        </div>
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-medium text-gray-900"
          >
            {t('helpPage.contact.form.emailLabel')}
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('helpPage.contact.form.emailPlaceholder')}
            className="w-full rounded-lg border border-gray-300 bg-gray-0 px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary dark:border-gray-200"
          />
        </div>
      </div>
      <div>
        <label
          htmlFor="subject"
          className="mb-1.5 block text-sm font-medium text-gray-900"
        >
          {t('helpPage.contact.form.subjectLabel')}
        </label>
        <input
          id="subject"
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder={t('helpPage.contact.form.subjectPlaceholder')}
          className="w-full rounded-lg border border-gray-300 bg-gray-0 px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary dark:border-gray-200"
        />
      </div>
      <div>
        <label
          htmlFor="message"
          className="mb-1.5 block text-sm font-medium text-gray-900"
        >
          {t('helpPage.contact.form.messageLabel')}
        </label>
        <textarea
          id="message"
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t('helpPage.contact.form.messagePlaceholder')}
          className="w-full rounded-lg border border-gray-300 bg-gray-0 px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary dark:border-gray-200"
        />
      </div>
      <button
        type="submit"
        className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-gray-0 transition-colors hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
      >
        {t('helpPage.contact.form.submitButton')}
      </button>
    </form>
  );
}

export default function HelpPage() {
  const { t } = useCommonTranslation();

  const faqSections = [
    {
      title: t('helpPage.faq.accountLogin.title'),
      items: [
        {
          question: t('helpPage.faq.accountLogin.q1'),
          answer: t('helpPage.faq.accountLogin.a1'),
        },
        {
          question: t('helpPage.faq.accountLogin.q2'),
          answer: t('helpPage.faq.accountLogin.a2'),
        },
        {
          question: t('helpPage.faq.accountLogin.q3'),
          answer: t('helpPage.faq.accountLogin.a3'),
        },
        {
          question: t('helpPage.faq.accountLogin.q4'),
          answer: t('helpPage.faq.accountLogin.a4'),
        },
      ],
    },
    {
      title: t('helpPage.faq.bookingAppointments.title'),
      items: [
        {
          question: t('helpPage.faq.bookingAppointments.q1'),
          answer: t('helpPage.faq.bookingAppointments.a1'),
        },
        {
          question: t('helpPage.faq.bookingAppointments.q2'),
          answer: t('helpPage.faq.bookingAppointments.a2'),
        },
        {
          question: t('helpPage.faq.bookingAppointments.q3'),
          answer: t('helpPage.faq.bookingAppointments.a3'),
        },
      ],
    },
    {
      title: t('helpPage.faq.paymentsInvoices.title'),
      items: [
        {
          question: t('helpPage.faq.paymentsInvoices.q1'),
          answer: t('helpPage.faq.paymentsInvoices.a1'),
        },
        {
          question: t('helpPage.faq.paymentsInvoices.q2'),
          answer: t('helpPage.faq.paymentsInvoices.a2'),
        },
        {
          question: t('helpPage.faq.paymentsInvoices.q3'),
          answer: t('helpPage.faq.paymentsInvoices.a3'),
        },
      ],
    },
    {
      title: t('helpPage.faq.drivingSchool.title'),
      items: [
        {
          question: t('helpPage.faq.drivingSchool.q1'),
          answer: t('helpPage.faq.drivingSchool.a1'),
        },
        {
          question: t('helpPage.faq.drivingSchool.q2'),
          answer: t('helpPage.faq.drivingSchool.a2'),
        },
        {
          question: t('helpPage.faq.drivingSchool.q3'),
          answer: t('helpPage.faq.drivingSchool.a3'),
        },
      ],
    },
    {
      title: t('helpPage.faq.technical.title'),
      items: [
        {
          question: t('helpPage.faq.technical.q1'),
          answer: t('helpPage.faq.technical.a1'),
        },
        {
          question: t('helpPage.faq.technical.q2'),
          answer: t('helpPage.faq.technical.a2'),
        },
        {
          question: t('helpPage.faq.technical.q3'),
          answer: t('helpPage.faq.technical.a3'),
        },
      ],
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-50 flex items-center justify-between border-b border-gray-200 bg-gray-0/80 px-4 py-2.5 backdrop-blur-md lg:px-16 lg:py-3 dark:border-gray-200">
        <Link href={routes.auth.signIn}>
          <Logo className="max-w-40" />
        </Link>
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <ThemeButtonSwitcher />
          <Link
            href={routes.auth.signIn}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700 transition-colors hover:text-primary"
          >
            <PiArrowLeft className="h-4 w-4" />
            {t('helpPage.backToLogin')}
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 lg:px-0 lg:py-16">
        <div className="mb-10 text-center">
          <h1 className="mb-3 text-3xl font-bold text-gray-1000 lg:text-4xl">
            {t('helpPage.title')}
          </h1>
          <p className="text-base text-gray-600">{t('helpPage.subtitle')}</p>
        </div>

        {/* FAQ Sections */}
        <div className="mb-16">
          {faqSections.map((section, index) => (
            <FAQSection
              key={index}
              title={section.title}
              items={section.items}
            />
          ))}
        </div>

        {/* Contact Section */}
        <div className="rounded-xl border border-gray-200 bg-gray-0 p-6 lg:p-10 dark:border-gray-200">
          <h2 className="mb-2 text-2xl font-bold text-gray-1000">
            {t('helpPage.contact.title')}
          </h2>
          <p className="mb-8 text-sm text-gray-600">
            {t('helpPage.contact.subtitle')}
          </p>

          <div className="mb-8 grid gap-4 sm:grid-cols-2">
            <a
              href="mailto:service@ba-fahrschule.de"
              className="flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 transition-colors hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/30 dark:hover:bg-blue-950/50"
            >
              <PiEnvelope className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <div>
                <p className="text-xs font-medium text-blue-800 dark:text-blue-200">
                  {t('helpPage.contact.emailLabel')}
                </p>
                <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                  service@ba-fahrschule.de
                </p>
              </div>
            </a>
            <a
              href="tel:+493617101460"
              className="flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 transition-colors hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/30 dark:hover:bg-blue-950/50"
            >
              <PiPhone className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <div>
                <p className="text-xs font-medium text-blue-800 dark:text-blue-200">
                  {t('helpPage.contact.phoneLabel')}
                </p>
                <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                  +49 361 7101 4601
                </p>
              </div>
            </a>
          </div>

          <div>
            <h3 className="mb-4 text-lg font-semibold text-gray-1000">
              {t('helpPage.contact.formTitle')}
            </h3>
            <ContactForm t={t} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 px-4 py-6 text-center text-sm text-gray-500 dark:border-gray-200">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href={routes.privacy}
            className="transition-colors hover:text-primary"
          >
            {t('privacy')}
          </Link>
          <span className="text-gray-300">|</span>
          <Link
            href={routes.terms}
            className="transition-colors hover:text-primary"
          >
            {t('terms')}
          </Link>
        </div>
        <p className="mt-3">
          &copy; {new Date().getFullYear()} BA Bildungsakademie GmbH.{' '}
          {t('allRightsReserved')}.
        </p>
      </footer>
    </div>
  );
}
