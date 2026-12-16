import type { Route } from "next";

export const navigation: readonly { href: Route; label: string; title: string }[] = [
  { href: "/", label: "Home", title: "Home" },
  { href: "/about", label: "About", title: "The Storyteller" },
  { href: "/films", label: "Films", title: "In Frames" },
  { href: "/writings", label: "Writings", title: "In Words" },
  { href: "/creative-lab", label: "Creative Lab", title: "Works in Progress" },
  { href: "/journey", label: "Journey", title: "The Journey" },
  { href: "/contact", label: "Contact", title: "Connect" },
];
