import type { Film } from "@/types/content";

/* Source: the approved one-page portfolio. Listed in its order. */
export const films: readonly Film[] = [
  {
    slug: "the-man-who-believed",
    title: "The Man Who Believed",
    published: true,
    poster: {
      src: "/assets/films/the-man-who-believed/poster.png",
      alt: "Poster for The Man Who Believed: a hooded figure seated behind an open book",
      width: 901,
      height: 1600,
    },
    watch: { label: "Watch on Instagram", href: "https://www.instagram.com/reel/DeEpPsyBGWK/" },
  },
  {
    slug: "kuch-kehna-tha",
    title: "Kuch Kehna Tha",
    published: true,
    poster: {
      src: "/assets/films/kuch-kehna-tha/poster.png",
      alt: "Still from Kuch Kehna Tha: two people seated among shelves of books and files",
      width: 2400,
      height: 1600,
    },
    watch: { label: "Watch on Instagram", href: "https://www.instagram.com/reel/DUbEfnhDEzJ/" },
  },
  {
    slug: "alone",
    title: "ALONE",
    published: true,
    poster: {
      src: "/assets/films/alone/poster.png",
      alt: "Image for ALONE: a close-up of an eye beside lines of green text",
      width: 1672,
      height: 941,
    },
    watch: { label: "Watch on Instagram", href: "https://www.instagram.com/reel/DYpTi36MPr7/" },
  },
  {
    slug: "junoon-the-psycho-killer",
    title: "Junoon: The Psycho Killer",
    published: true,
    poster: {
      src: "/assets/films/junoon-the-psycho-killer/poster.png",
      alt: "Still from Junoon: a man staring into a mirror",
      width: 1807,
      height: 1015,
    },
    watch: { label: "Watch on Instagram", href: "https://www.instagram.com/reel/DThqe9ej6yy/" },
  },
  {
    slug: "chai-ki-tapri",
    title: "Chai Ki Tapri",
    published: true,
    poster: {
      src: "/assets/films/chai-ki-tapri/poster.png",
      alt: "Title card for Chai Ki Tapri over two glasses of tea",
      width: 1808,
      height: 982,
    },
    watch: { label: "Watch on Google Drive", href: "https://drive.google.com/file/d/1-H_qk-tWpYctV9yYeWGj0rxyod0oTNbr/view?usp=sharing" },
  },
];
