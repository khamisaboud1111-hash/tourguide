import Image from "next/image";

export type PostcardPhoto = { src: string; alt: string; caption?: string };

export default function Postcard({ photo, index = 0 }: { photo: PostcardPhoto; index?: number }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white p-2 shadow-card transition-shadow duration-ui hover:shadow-card-hover">
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-stone-100">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-clove-700 backdrop-blur">
          Zanzibar
        </span>
      </div>
      <div className="flex flex-1 items-end justify-between gap-3 px-1 pb-1 pt-3">
        <p className="text-xs leading-relaxed text-stone-600">{photo.caption ?? photo.alt}</p>
        <span className="font-display text-xs text-stone-400">{String(index + 1).padStart(2, "0")}</span>
      </div>
    </article>
  );
}
