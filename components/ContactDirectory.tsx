'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

type Contact = {
  title: string;
  details?: string;
  telephone?: string;
  email?: string;
};

export default function ContactDirectory({ contacts, initialOpenIndex }: { contacts: Contact[]; initialOpenIndex: number }) {
  const [openIndex, setOpenIndex] = useState(initialOpenIndex);
  const reduceMotion = useReducedMotion();

  return (
    <div className="contact-directory mt-8">
      <p className="section-label">Contact directory</p>
      <div className="contact-directory-list mt-3">
        {contacts.map((contact, index) => {
          const isOpen = index === openIndex;
          const contentId = `contact-directory-${index}`;

          return (
            <div className="contact-directory-item" key={[contact.title, contact.details, contact.telephone, contact.email].filter(Boolean).join('-')}>
              <button
                type="button"
                className="contact-directory-toggle"
                aria-expanded={isOpen}
                aria-controls={contentId}
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
              >
                <span>{contact.title}</span>
                <ChevronDown className={`contact-directory-toggle-icon${isOpen ? ' is-open' : ''}`} aria-hidden="true" strokeWidth={2.25} />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && <motion.div id={contentId} className="contact-directory-content" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.24, ease: 'easeOut' }}>
                  <div>{contact.details && <p className="whitespace-pre-line">{contact.details}</p>}{contact.telephone && <a href={'tel:' + contact.telephone.replace(/\s/g, '')}>{contact.telephone}</a>}{contact.email && <a href={'mailto:' + contact.email}>{contact.email}</a>}</div>
                </motion.div>}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
