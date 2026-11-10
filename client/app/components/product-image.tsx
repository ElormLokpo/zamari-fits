import { imageUrl } from "../lib/utils";

export function ProductImage({
  src,
  alt,
  label,
  width = 600,
  className = "",
  priority = false,
}: {
  src: string | null | undefined;
  alt: string;
  label?: string; // shown when there is no photo yet
  width?: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div className={`bg-tile relative aspect-square overflow-hidden ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          // src={imageUrl(src, width)}
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center p-4 text-center">
          <span className="font-display text-4xl leading-none font-bold text-neutral-300 uppercase">
            {label ?? alt}
          </span>
        </div>
      )}
    </div>
  );
}
