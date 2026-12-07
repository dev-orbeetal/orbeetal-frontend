"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Loader2, X } from "lucide-react";
import { useGetPublishedAlbumsQuery } from "@/redux/features/cms/albumsApi";
import SectionHeading from "@/components/ui/SectionHeading";
import ShowcaseCarousel from "@/components/ui/ShowcaseCarousel";
import SectionShell from "@/components/layouts/SectionShell";

function AlbumDialog({ album, onClose }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-sage/80 backdrop-blur-sm"
        aria-label="Close album"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="album-dialog-title"
        className="card relative z-[1] max-h-[min(86vh,48rem)] w-full max-w-3xl overflow-y-auto p-5 sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          className="icon-btn absolute right-4 top-4 h-10 w-10"
          aria-label="Close"
        >
          <X size={18} />
        </button>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Album</p>
        <h3 id="album-dialog-title" className="mt-2 pr-10 text-2xl font-extrabold tracking-tight text-ink-900">
          {album.name}
        </h3>
        {album.description ? (
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-600">{album.description}</p>
        ) : null}
        <div className="album-dialog-grid mt-5">
          {(album.photos || []).map((src) => (
            <img key={src} src={src} alt="" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function BeyondCode({ surface = "bg-cream" }) {
  const { data: albums = [], isLoading, isError, refetch } = useGetPublishedAlbumsQuery();
  const [openAlbum, setOpenAlbum] = useState(null);
  const slides = albums.filter((album) => album.cover);

  return (
    <section className={`section showcase-section ${surface}`}>
      <SectionShell>
        <SectionHeading
          eyebrow="Life at Orbeetal"
          title={
            <>
              Beyond the <span className="text-gradient">Code</span>
            </>
          }
          subtitle="The people, moments, and connections behind our innovations."
        />

        {isLoading && (
          <p className="section-stack flex items-center justify-center gap-2 text-sm font-semibold text-ink-500">
            <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden />
            Loading albums…
          </p>
        )}

        {isError && (
          <div className="card section-stack mx-auto max-w-lg p-8 text-center">
            <p className="font-semibold text-ink-900">Could not load albums.</p>
            <button type="button" className="btn btn-ghost btn-sm mt-4" onClick={() => refetch()}>
              Retry
            </button>
          </div>
        )}

        {!isLoading && !isError && slides.length === 0 && (
          <p className="section-stack text-center text-sm font-semibold text-ink-500">
            Albums will appear here once they are published.
          </p>
        )}

        {slides.length > 0 && (
          <ShowcaseCarousel
            className="section-stack"
            items={slides}
            getKey={(item) => item.id}
            label="albums"
            renderItem={(album) => (
              <button type="button" className="album-card" onClick={() => setOpenAlbum(album)}>
                <span className="album-card-media">
                  <Image src={album.cover} alt="" fill sizes="(max-width: 768px) 90vw, 24rem" />
                </span>
                <span className="album-card-shade" aria-hidden />
                <span className="album-card-copy">
                  <span className="album-card-kicker">
                    {(album.photos || []).length} {(album.photos || []).length === 1 ? "photo" : "photos"}
                  </span>
                  <span className="album-card-title">{album.name}</span>
                </span>
              </button>
            )}
          />
        )}

        {openAlbum ? <AlbumDialog album={openAlbum} onClose={() => setOpenAlbum(null)} /> : null}
      </SectionShell>
    </section>
  );
}
