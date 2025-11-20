'use client';

import { useState, FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import ReCaptchaProvider from '@/components/recaptcha-provider';
import PageIllustration from '@/components/page-illustration';
import FooterSeparator from '@/components/footer-separator';

function ContactForm() {
  const t = useTranslations('Contact');
  const { executeRecaptcha } = useGoogleReCaptcha();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    topic: 'default',
    subject: '',
    description: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: 'success' | 'error' | null;
    text: string;
  }>({ type: null, text: '' });
  const intro = t.raw('intro') as string[];
  const fields = t.raw('form.fields') as {
    name: { label: string; placeholder: string };
    email: { label: string; placeholder: string };
    topic: { label: string; placeholder: string };
    subject: { label: string; placeholder: string };
    description: { label: string; placeholder: string };
  };
  const topicOptions = t.raw('form.topic.options') as {
    value: string;
    label: string;
  }[];

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ type: null, text: '' });

    try {
      // Validation des champs
      if (
        !formData.name ||
        !formData.email ||
        formData.topic === 'default' ||
        !formData.subject ||
        !formData.description
      ) {
        setMessage({
          type: 'error',
          text: t('errors.missingFields'),
        });
        setIsLoading(false);
        return;
      }

      // Exécuter reCAPTCHA v3
      if (!executeRecaptcha) {
        setMessage({
          type: 'error',
          text: t('errors.recaptchaNotReady'),
        });
        setIsLoading(false);
        return;
      }

      const recaptchaToken = await executeRecaptcha('contact_form');

      // Envoyer les données au backend
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          recaptchaToken,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({
          type: 'success',
          text: t('success'),
        });
        // Réinitialiser le formulaire
        setFormData({
          name: '',
          email: '',
          topic: 'default',
          subject: '',
          description: '',
        });
      } else {
        setMessage({
          type: 'error',
          text: data.error || t('errors.generic'),
        });
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      setMessage({
        type: 'error',
        text: t('errors.generic'),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <PageIllustration multiple />
      <section>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="py-12 md:py-20">
            {/* Section header */}
            <div className="pb-12 text-center">
              <h1 className="animate-title pb-5 font-nacelle text-4xl font-semibold text-transparent md:text-5xl">
                {t('title')}
              </h1>
              <div className="mx-auto max-w-3xl">
                <p className="text-xl text-indigo-200/65">
                  <a href="mailto:sand.qva@gmail.com">sand.qva [@] gmail.com</a>
                </p>
              </div>
            </div>

            {/* Contact form */}
          </div>
        </div>
      </section>
      <FooterSeparator />
    </>
  );
}

export default function Contact() {
  return <ContactForm />;
}
