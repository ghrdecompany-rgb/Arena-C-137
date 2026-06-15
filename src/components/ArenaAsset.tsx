import { cn } from "@/lib/utils";

interface ArenaAssetProps {
  src: string;
  alt: string;
  className?: string;
  /** SVG puramente decorativo — aria-hidden e alt vazio */
  decorative?: boolean;
  /** Fundo suave para SVGs escuros no tema dark */
  framed?: boolean;
}

export function ArenaAsset({
  src,
  alt,
  className,
  decorative = false,
  framed = false,
}: ArenaAssetProps) {
  const img = (
    <img
      src={src}
      alt={decorative ? "" : alt}
      aria-hidden={decorative || undefined}
      className={cn("object-contain select-none pointer-events-none arena-asset", className)}
      loading="lazy"
      decoding="async"
    />
  );

  if (!framed) return img;

  return (
    <div className="rounded-xl bg-gradient-to-br from-portal/15 to-neon/10 p-2 ring-1 ring-portal/20 flex items-center justify-center">
      {img}
    </div>
  );
}
