import type { Metadata } from 'next';
import { ContactForm } from '@/components/ContactForm';
import { SITE } from '@/lib/config';

export const metadata: Metadata = { title: 'Contact', description: 'Questions, feedback or a mistake in the content? Get in touch with Deutsch Master.', alternates: { canonical: '/contact' } };

export default function ContactPage() {
  return (
    <div>
      <h1 className="h1">Contact us</h1>
      <p className="mt-2 muted">Found a mistake in a lesson, have a feature idea or need help with your account? Send us a message, or email <a className="underline" href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.</p>
      <ContactForm />
    </div>
  );
}
