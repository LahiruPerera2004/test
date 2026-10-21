"use client";

import {
  type KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import type { CmsOffer } from "../lib/content";
import ActionIcon from "./ActionIcon";

type OfferCardProps = {
  offer: CmsOffer;
  index: number;
  onSelect: (trigger: HTMLButtonElement) => void;
};

const focusableSelector = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function getFocusableElements(container: HTMLElement) {
  return Array.from(
    container.querySelectorAll<HTMLElement>(focusableSelector),
  ).filter((element) => element.tabIndex >= 0);
}

function OfferCard({ offer, index, onSelect }: OfferCardProps) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? [0, 0] : [-24, 24],
  );

  return (
    <motion.button
      ref={cardRef}
      type="button"
      onClick={(event) => onSelect(event.currentTarget)}
      className="w-full cursor-pointer overflow-hidden rounded-[var(--radius-card)] border border-slate-200 bg-white p-8 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#113268]"
      aria-label={`Open details for ${offer.title}`}
      initial={reduceMotion ? false : { opacity: 0, y: 36, scale: 0.975 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
      whileHover={reduceMotion ? undefined : { y: -7 }}
      viewport={{ once: false, amount: 0.22 }}
      transition={{
        duration: reduceMotion ? 0 : 0.55,
        delay: reduceMotion ? 0 : (index % 3) * 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {offer.image && (
        <div className="h-48 overflow-hidden">
          <motion.img
            className="h-full w-full object-cover"
            style={{ y: imageY, scale: reduceMotion ? 1 : 1.2 }}
            src={offer.image}
            alt={offer.title}
          />
        </div>
      )}
      <p className="section-label mt-5">{offer.partner || "Royalty Plus"}</p>
      <h3 className="text-2xl mt-2">{offer.title}</h3>
    </motion.button>
  );
}

export default function OffersGrid({ offers }: { offers: CmsOffer[] }) {
  const [selectedOffer, setSelectedOffer] = useState<CmsOffer | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openingTriggerRef = useRef<HTMLButtonElement | null>(null);

  const openOffer = (offer: CmsOffer, trigger: HTMLButtonElement) => {
    openingTriggerRef.current = trigger;
    setSelectedOffer(offer);
  };

  const closeOffer = () => setSelectedOffer(null);

  const handleDialogKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key !== "Tab") return;

    const focusableElements = getFocusableElements(event.currentTarget);
    if (!focusableElements.length) {
      event.preventDefault();
      return;
    }

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  };

  useEffect(() => {
    if (!selectedOffer) return;

    const previousBodyOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    const hadModalClass = document.body.classList.contains("has-open-modal");
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeOffer();
    };

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.body.classList.add("has-open-modal");
    document.addEventListener("keydown", closeOnEscape);
    const focusCloseButton = requestAnimationFrame(() =>
      closeButtonRef.current?.focus(),
    );

    return () => {
      cancelAnimationFrame(focusCloseButton);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
      if (!hadModalClass) document.body.classList.remove("has-open-modal");
      document.removeEventListener("keydown", closeOnEscape);
      openingTriggerRef.current?.focus();
    };
  }, [selectedOffer]);

  return (
    <>
      <div className="grid md:grid-cols-3 gap-7 mt-10">
        {offers.map((offer, index) => (
          <OfferCard
            key={offer._id}
            offer={offer}
            index={index}
            onSelect={(trigger) => openOffer(offer, trigger)}
          />
        ))}
      </div>

      {selectedOffer &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#061d3c]/70 p-4 backdrop-blur-sm"
            role="presentation"
            onMouseDown={closeOffer}
          >
            <article
              role="dialog"
              aria-modal="true"
              aria-labelledby="offer-modal-title"
              data-lenis-prevent
              className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-[var(--radius-card)] bg-white shadow-2xl"
              onMouseDown={(event) => event.stopPropagation()}
              onKeyDown={handleDialogKeyDown}
            >
              <button
                type="button"
                className="absolute right-6 top-6 z-10 inline-flex size-10 items-center justify-center rounded-full border border-slate-300 bg-white text-[#113268] transition hover:border-[#113268] md:right-9 md:top-9"
                ref={closeButtonRef}
                onClick={closeOffer}
                aria-label="Close offer details"
              >
                <ActionIcon name="x" className="text-xl" />
              </button>

              <div className={selectedOffer.image ? "grid md:grid-cols-2" : ""}>
                {selectedOffer.image && (
                  <div className="bg-slate-100 p-4 md:flex md:items-center md:p-6">
                    <img
                      className="block h-auto max-h-[28rem] w-full object-contain md:max-h-none"
                      src={selectedOffer.image}
                      alt={selectedOffer.title}
                    />
                  </div>
                )}

                <div className="p-6 pr-16 md:p-9 md:pr-16">
                  <p className="section-label">
                    {selectedOffer.partner || "Royalty Plus"}
                  </p>
                  <h2
                    id="offer-modal-title"
                    className="mt-2 text-3xl md:text-4xl"
                  >
                    {selectedOffer.title}
                  </h2>
                  {selectedOffer.summary && (
                    <p className="mt-5 leading-7 text-slate-600">
                      {selectedOffer.summary}
                    </p>
                  )}
                  {selectedOffer.url && (
                    <a
                      className="btn-primary mt-7"
                      href={selectedOffer.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View offer <ActionIcon name="external-link" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          </div>,
          document.body,
        )}
    </>
  );
}
