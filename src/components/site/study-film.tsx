"use client";

import { useRef } from "react";

import { CirclePlay, X } from "lucide-react";

export function StudyFilm() {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  function watch() {
    dialog.current?.showModal();
    // Keep playback inside the user gesture on mobile Safari.
    void video.current?.play().catch(() => {
      // Native controls remain available if playback requires a second tap.
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={watch}
        aria-haspopup="dialog"
        className="site-link inline-flex items-center gap-2 py-2"
      >
        <CirclePlay aria-hidden className="size-5" />
        Watch how it works · 27s
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="film-title"
        className="fixed inset-0 m-auto w-[min(94vw,64rem)] overflow-auto rounded-2xl bg-[#15142e] text-white shadow-2xl backdrop:bg-black/75"
        onClose={() => {
          const player = video.current;
          if (player) {
            player.pause();
            player.currentTime = 0;
          }
        }}
      >
        <div className="flex items-center justify-between px-4 py-1">
          <h2 id="film-title" className="font-bold">
            How Tiggy works
          </h2>
          <button
            type="button"
            aria-label="Close video"
            className="grid size-11 place-items-center rounded-full hover:bg-white/10"
            onClick={() => dialog.current?.close()}
          >
            <X aria-hidden />
          </button>
        </div>
        <video
          ref={video}
          controls
          playsInline
          preload="none"
          aria-label="Tiggy study walkthrough with sample data"
          className="aspect-video max-h-[65dvh] w-full bg-black"
          src="/tiggy-study/walkthrough.mp4?v=2"
        >
          <track
            kind="captions"
            src="/tiggy-study/walkthrough.vtt?v=2"
            srcLang="en"
            label="English"
          />
        </video>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
          <span>Sample marks · Web dashboard</span>
          <a className="font-bold underline" href="/tiggy-study/index.html">
            Study with Tiggy
          </a>
        </div>
      </dialog>
    </>
  );
}
