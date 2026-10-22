"use client";

import {
  type KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import ActionIcon from "./ActionIcon";

type GalleryImage = {
  image: string;
  alt: string;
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

function galleryImageAlt(image: GalleryImage, projectTitle: string) {
  const alt = image.alt.trim();
  return alt && !/^\d+$/.test(alt)
    ? alt
    : `${projectTitle} project image`;
}

export default function ProjectGallery({
  images,
  projectTitle,
}: {
  images: GalleryImage[];
  projectTitle: string;
}) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [transitionDirection, setTransitionDirection] = useState<
    "previous" | "next"
  >("next");
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openingTriggerRef = useRef<HTMLButtonElement | null>(null);
  const selectedImage =
    selectedIndex === null ? undefined : images[selectedIndex];
  const isOpen = selectedIndex !== null;

  const closeGallery = () => setSelectedIndex(null);

  const openGallery = (index: number, trigger: HTMLButtonElement) => {
    openingTriggerRef.current = trigger;
    setTransitionDirection("next");
    setSelectedIndex(index);
  };

  const moveSelection = (offset: number) => {
    setTransitionDirection(offset < 0 ? "previous" : "next");
    setSelectedIndex((currentIndex) =>
      currentIndex === null || images.length === 0
        ? currentIndex
        : (currentIndex + offset + images.length) % images.length,
    );
  };

  const handleDialogKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveSelection(-1);
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveSelection(1);
      return;
    }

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
    if (!isOpen) return;

    const previousBodyOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    const hadModalClass = document.body.classList.contains("has-open-modal");
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeGallery();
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
  }, [isOpen]);

  useEffect(() => {
    if (selectedIndex === null || images.length < 2) return;

    const previousImage = new window.Image();
    const nextImage = new window.Image();
    previousImage.src =
      images[(selectedIndex - 1 + images.length) % images.length].image;
    nextImage.src = images[(selectedIndex + 1) % images.length].image;
  }, [images, selectedIndex]);

  return (
    <>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((image, index) => (
          <button
            key={image.image}
            type="button"
            className="group w-full cursor-zoom-in overflow-hidden rounded-[var(--radius-card)] bg-slate-200 focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#b58b18]"
            onClick={(event) => openGallery(index, event.currentTarget)}
            aria-label={`Open image: ${galleryImageAlt(image, projectTitle)}`}
          >
            <img
              src={image.image}
              alt={galleryImageAlt(image, projectTitle)}
              loading="lazy"
              className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          </button>
        ))}
      </div>

      {selectedImage &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#031b3d]/90 p-4 backdrop-blur-sm md:p-8"
            onMouseDown={closeGallery}
          >
            <figure
              role="dialog"
              aria-modal="true"
              aria-label={galleryImageAlt(selectedImage, projectTitle)}
              data-lenis-prevent
              className="relative w-fit max-w-full overflow-hidden rounded-[var(--radius-card)] bg-[#031b3d] shadow-2xl"
              onMouseDown={(event) => event.stopPropagation()}
              onKeyDown={handleDialogKeyDown}
            >
              <button
                ref={closeButtonRef}
                type="button"
                className="absolute right-3 top-3 z-10 inline-flex size-11 items-center justify-center rounded-full border border-white/35 bg-[#031b3d]/85 text-white transition hover:border-[#efd77f] hover:text-[#efd77f] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#efd77f] md:right-5 md:top-5"
                onClick={closeGallery}
                aria-label="Close project image"
              >
                <ActionIcon name="x" className="size-5" />
              </button>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    className="absolute left-3 top-1/2 z-10 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/35 bg-[#031b3d]/85 text-white backdrop-blur-sm transition hover:border-[#efd77f] hover:text-[#efd77f] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#efd77f] md:left-5"
                    onClick={() => moveSelection(-1)}
                    aria-label="Previous project image"
                  >
                    <ActionIcon name="arrow-left" className="size-5" />
                  </button>
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 z-10 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/35 bg-[#031b3d]/85 text-white backdrop-blur-sm transition hover:border-[#efd77f] hover:text-[#efd77f] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#efd77f] md:right-5"
                    onClick={() => moveSelection(1)}
                    aria-label="Next project image"
                  >
                    <ActionIcon name="arrow-right" className="size-5" />
                  </button>
                </>
              )}

              <img
                key={`${selectedIndex}-${selectedImage.image}`}
                src={selectedImage.image}
                alt={galleryImageAlt(selectedImage, projectTitle)}
                className={`project-gallery-modal-image project-gallery-modal-image--${transitionDirection} block h-auto max-h-[84vh] w-[min(92vw,64rem)] max-w-full object-contain`}
              />
              {selectedIndex !== null && (
                <span className="sr-only" aria-live="polite">
                  Image {selectedIndex + 1} of {images.length}
                </span>
              )}
            </figure>
          </div>,
          document.body,
        )}
    </>
  );
}
