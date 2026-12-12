"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface GalleryImage {
  src: string;
  alt: string;
}

// Layout rules (keep in sync with .thought-gallery in globals.css):
//   1 image   -> original single-image style (natural ratio, max-height 400px)
//   2 images  -> 2 columns, 4:3 crop
//   4 images  -> 2x2 grid, square crop, narrower block
//   3, 5-9+   -> 3 columns, square crop
// Every image opens a lightbox with the uncropped original.
function layoutFor(count: number) {
  if (count === 1) return { cls: "thought-gallery-1", wrap: "" };
  if (count === 2) return { cls: "thought-gallery-2", wrap: "grid grid-cols-2 gap-1.5 max-w-xl" };
  if (count === 4) return { cls: "thought-gallery-4", wrap: "grid grid-cols-2 gap-1.5 max-w-sm" };
  return { cls: "thought-gallery-3", wrap: "grid grid-cols-3 gap-1.5 max-w-lg" };
}

export function ThoughtGallery({ images }: { images: string }) {
  let list: GalleryImage[] = [];
  try {
    list = JSON.parse(images) as GalleryImage[];
  } catch {
    list = [];
  }

  const [active, setActive] = useState<number | null>(null);
  const layout = layoutFor(list.length);
  const close = useCallback(() => setActive(null), []);

  if (list.length === 0) return null;

  return (
    <>
      <div className={`thought-gallery ${layout.cls} ${layout.wrap} my-6`}>
        {list.map((img, i) => (
          <button
            key={`${img.src}-${i}`}
            type="button"
            onClick={() => setActive(i)}
            aria-label={img.alt ? `${img.alt}` : `Image ${i + 1}`}
            className="thought-gallery-item block cursor-zoom-in text-left"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.src} alt={img.alt} loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
      {active !== null && (
        <Lightbox images={list} index={active} onIndex={setActive} onClose={close} />
      )}
    </>
  );
}

function Lightbox({
  images,
  index,
  onIndex,
  onClose,
}: {
  images: GalleryImage[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const count = images.length;
  const touchX = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const prev = useCallback(() => onIndex((index - 1 + count) % count), [index, count, onIndex]);
  const next = useCallback(() => onIndex((index + 1) % count), [index, count, onIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft" && count > 1) prev();
      else if (e.key === "ArrowRight" && count > 1) next();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [count, prev, next, onClose]);

  const img = images[index];
  const btn =
    "absolute flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white/80 text-neutral-700 transition hover:bg-white dark:border-neutral-700 dark:bg-neutral-900/80 dark:text-neutral-200 dark:hover:bg-neutral-900";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={img.alt || "Image viewer"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-50/95 dark:bg-neutral-950/95"
      onClick={onClose}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null || count < 2) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) (dx > 0 ? prev : next)();
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={img.src}
        alt={img.alt}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[88vh] max-w-[92vw] rounded-lg object-contain shadow-sm"
      />
      <button
        ref={closeRef}
        type="button"
        aria-label="Close"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className={`${btn} right-4 top-4`}
      >
        ✕
      </button>
      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous"
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            className={`${btn} left-3 top-1/2 -translate-y-1/2`}
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            className={`${btn} right-3 top-1/2 -translate-y-1/2`}
          >
            ›
          </button>
          <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
            {index + 1} / {count}
          </p>
        </>
      )}
    </div>,
    document.body
  );
}
