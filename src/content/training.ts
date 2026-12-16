import type { Training } from "@/types/content";

/* Source: the approved one-page portfolio. */
const ftii = "Film and Television Institute of India (FTII), Pune";

export const training: readonly Training[] = [
  { title: "Basic Course in Writing Scenes and Dialogues", institution: ftii, endYear: 2026 },
  { title: "Basic Course in Smartphone Film Making", institution: ftii, endYear: 2023 },
  { title: "Basic Film Orientation Course for Children", institution: ftii, endYear: 2021 },
  {
    title: "Online Special Workshop for Children",
    institution: "National School of Drama (NSD), New Delhi",
    endYear: 2021,
    description: "Organized by Sanskaar Rang Toli, Theatre in Education Company.",
  },
];
