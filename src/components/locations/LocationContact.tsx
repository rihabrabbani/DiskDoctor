'use client';

import { motion } from 'framer-motion';
import { LocationData } from '@/data/locations';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import HubspotContactForm from '@/components/contact/HubspotContactForm';
import { telHref } from '@/lib/site';

interface LocationContactProps {
  location: LocationData;
  /** Set on pages with the inline form (SEO v7): this card links to it instead of a second form. */
  formHref?: string;
}

export default function LocationContact({ location, formHref }: LocationContactProps) {
  return (
    <section id="contact" data-track-position="form_intro" className="py-20 bg-[var(--color-background)]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-[var(--color-text-primary)] mb-6">
            Contact Our {location.city} Data Recovery Team
          </h2>
          <p className="text-xl text-[var(--color-text-secondary)] max-w-3xl mx-auto leading-relaxed">
            Get immediate help from our {location.fullName} data recovery specialists. 
            We're here to help you recover your valuable data quickly and securely.
          </p>
        </motion.div>

        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Information */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <h3 className="text-2xl font-bold text-[var(--color-text-primary)] mb-8">
                Get in Touch
              </h3>

              {/* Phone */}
              <motion.div
                className="bg-[var(--color-surface-100)] rounded-xl p-6 mb-6"
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-center">
                  <div className="h-12 w-12 bg-[var(--color-primary)] rounded-lg flex items-center justify-center mr-4">
                    <Phone className="h-6 w-6 text-[var(--color-text-inverse)]" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-[var(--color-text-primary)] mb-1">
                      Call for Immediate Help
                    </h4>
                    <a
                      href={telHref(location.phone)}
                      className="text-2xl font-bold text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] transition-colors"
                    >
                      {location.phone}
                    </a>
                    <p className="text-sm text-[var(--color-text-secondary)] mt-1">
                      24/7 Emergency Service Available
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Email */}
              <motion.div
                className="bg-[var(--color-surface-100)] rounded-xl p-6 mb-6"
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-center">
                  <div className="h-12 w-12 bg-[var(--color-primary)] rounded-lg flex items-center justify-center mr-4">
                    <Mail className="h-6 w-6 text-[var(--color-text-inverse)]" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-[var(--color-text-primary)] mb-1">
                      Email Us
                    </h4>
                    <a
                      href="mailto:shah4268@msn.com"
                      className="text-lg font-semibold text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] transition-colors"
                    >
                      shah4268@msn.com
                    </a>
                    <p className="text-sm text-[var(--color-text-secondary)] mt-1">
                      We reply within one business day
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Address */}
              <motion.div
                className="bg-[var(--color-surface-100)] rounded-xl p-6 mb-6"
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-start">
                  <div className="h-12 w-12 bg-[var(--color-primary)] rounded-lg flex items-center justify-center mr-4 mt-1">
                    <MapPin className="h-6 w-6 text-[var(--color-text-inverse)]" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-[var(--color-text-primary)] mb-2">
                      {location.isHeadOffice
                        ? 'Head Office Location'
                        : location.address.startsWith('Serving')
                        ? 'Service Area'
                        : 'Office Location'}
                    </h4>
                    <p className="text-[var(--color-text-secondary)] leading-relaxed">
                      {location.address}
                    </p>
                    {location.officePhone && (
                      <p className="text-[var(--color-text-secondary)] mt-2">
                        Office:{' '}
                        <a href={telHref(location.officePhone)} className="font-semibold text-[var(--color-accent)] hover:underline">
                          {location.officePhone}
                        </a>
                      </p>
                    )}
                    {location.isTysonsOffice && (
                      <p className="text-sm text-[var(--color-text-secondary)] font-semibold mt-2">
                        Walk-ins welcome
                      </p>
                    )}
                    {location.isHeadOffice && (
                      <p className="text-sm text-[var(--color-text-secondary)] mt-2">
                        Serving {location.city} and surrounding areas
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* Hours */}
              <motion.div
                className="bg-[var(--color-surface-100)] rounded-xl p-6"
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-start">
                  <div className="h-12 w-12 bg-[var(--color-primary)] rounded-lg flex items-center justify-center mr-4">
                    <Clock className="h-6 w-6 text-[var(--color-text-inverse)]" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-[var(--color-text-primary)] mb-3">
                      Business Hours
                    </h4>
                    <div className="space-y-2 text-[var(--color-text-secondary)]">
                      <div className="flex justify-between">
                        <span>Monday - Friday:</span>
                        <span className="font-medium">
                          {location.isTysonsOffice ? '9:00 AM - 5:00 PM' : '8:30 AM - 5:00 PM'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Emergency Service:</span>
                        <a href={telHref(location.phone)} className="font-medium text-[var(--color-accent)] hover:underline">24/7: {location.phone}</a>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <div className="bg-[var(--color-surface-100)] border border-[var(--color-border)] rounded-2xl p-6 sm:p-8 shadow-[var(--shadow-md)]">
                <h3 className="text-2xl font-bold text-[var(--color-text-primary)] mb-6">
                  Get Your Free Evaluation
                </h3>

                {formHref ? (
                  <>
                    <p className="text-[var(--color-text-secondary)] leading-relaxed mb-6">
                      Tell us what failed in two quick steps. We reply within one business day.
                    </p>
                    <a
                      href={formHref}
                      className="inline-flex items-center px-8 py-4 bg-[var(--color-accent)] text-[var(--color-text-inverse)] font-semibold rounded-lg hover:bg-[var(--color-accent-hover)] transition-colors"
                    >
                      Start your free evaluation
                    </a>
                    <p className="text-sm text-[var(--color-text-secondary)] mt-4">Emergencies: call our 24/7 line.</p>
                  </>
                ) : (
                  <>
                    <HubspotContactForm />

                    <p className="text-sm text-[var(--color-text-secondary)] mt-4 text-center">
                      We reply within one business day. Emergencies: call our 24/7 line.
                    </p>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Emergency CTA */}
        <motion.div
          data-track-position="cta_band"
          className="mt-16 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl p-8 text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h3 className="text-3xl font-bold text-[var(--color-text-inverse)] mb-4">
            Emergency Data Recovery in {location.city}?
          </h3>
          <p className="text-[var(--color-text-inverse)]/90 text-lg mb-6 max-w-2xl mx-auto">
            Don't wait! The sooner you contact us, the better your chances of successful data recovery.
          </p>
          <motion.a
            href={telHref(location.phone)}
            className="inline-flex items-center px-8 py-4 bg-[var(--color-surface-100)] text-[var(--color-primary)] font-bold rounded-lg hover:bg-[var(--color-surface-200)] transition-all duration-300 shadow-lg hover:shadow-xl text-xl"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Phone className="h-6 w-6 mr-3" />
            Call Emergency Line: {location.phone}
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}
