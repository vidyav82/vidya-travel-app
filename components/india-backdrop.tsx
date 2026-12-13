import Image from "next/image";
import { BACKGROUND_PHOTOS } from "@/lib/photo-credits";

/**
 * The light page background: four photos of well-known places in India, in a
 * 2×2 grid across the top, fading into the cream page colour so text stays easy to
 * read. Decorative only, so it's hidden from screen readers; the photos are
 * credited in the page footer.
 */
export function IndiaBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[75vh] min-h-[32rem]">
      <div className="grid h-full grid-cols-2 grid-rows-2">
        {BACKGROUND_PHOTOS.map((photo) => (
          <div key={photo.place} className="relative h-full overflow-hidden">
            <Image
              src={photo.image}
              alt=""
              fill
              placeholder="blur"
              sizes="50vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>
      {/* Cream overlay: lets the photos show through at the top, solid by the bottom. */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#fdf8ef]/75 via-[#fdf8ef]/85 to-[#fdf8ef]" />
    </div>
  );
}
