import Image from "next/image";

const props = {
  books: { src: "/assets/cinematic/books.webp", width: 900, height: 600 },
  binoculars: { src: "/assets/cinematic/binoculars.webp", width: 800, height: 533 },
  clip: { src: "/assets/cinematic/clip.webp", width: 360, height: 240 },
  camera: { src: "/assets/cinematic/camera.webp", width: 700, height: 620 },
  compass: { src: "/assets/cinematic/compass.webp", width: 800, height: 533 },
  reel: { src: "/assets/cinematic/reel.webp", width: 900, height: 600 },
  sketch: { src: "/assets/cinematic/sketch.webp", width: 900, height: 600 },
  quill: { src: "/assets/cinematic/quill.webp", width: 640, height: 768 },
} as const;

export type PropName = keyof typeof props;

/* A decorative object from the archive: hidden from assistive technology, never interactive. */
export function Prop({
  name,
  className = "",
  sizes,
  priority,
}: {
  name: PropName;
  className?: string;
  /** Rendered width, so that the browser fetches no more than it needs. */
  sizes: string;
  priority?: boolean;
}) {
  const { src, width, height } = props[name];
  return (
    <Image
      src={src}
      alt=""
      aria-hidden="true"
      width={width}
      height={height}
      sizes={sizes}
      priority={priority}
      className={`arc-prop ${className}`}
    />
  );
}
