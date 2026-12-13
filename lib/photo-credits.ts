import type { StaticImageData } from "next/image";
import indiaGate from "@/public/backgrounds/india-gate.webp";
import keralaBackwaters from "@/public/backgrounds/kerala-backwaters.webp";
import mysorePalace from "@/public/backgrounds/mysore-palace.webp";
import tajMahal from "@/public/backgrounds/taj-mahal.webp";

/**
 * The background photos, all from Wikimedia Commons, with the credit each
 * licence asks for. Shown in the page background and its "Photo credits"
 * line. Keep in step with public/backgrounds/CREDITS.md.
 */
export type BackgroundPhoto = {
  image: StaticImageData;
  place: string;
  photographer: string;
  licence: string;
  licenceUrl: string;
  sourceUrl: string;
};

export const BACKGROUND_PHOTOS: BackgroundPhoto[] = [
  {
    image: tajMahal,
    place: "Taj Mahal, Agra",
    photographer: "Yann, edited by King of Hearts",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Taj_Mahal,_Agra,_India_edit2.jpg",
  },
  {
    image: mysorePalace,
    place: "Mysore Palace, Mysuru",
    photographer: "Hari R",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Mysore_Palace_(1).jpg",
  },
  {
    image: indiaGate,
    place: "India Gate, New Delhi",
    photographer: "Nikhilb239",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:India_Gate,_New_Delhi_from_West.jpg",
  },
  {
    image: keralaBackwaters,
    place: "Kerala backwaters",
    photographer: "RndmCrs",
    licence: "CC0 (public domain)",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:A_Houseboat_in_Backwaters_of_Kerala.jpg",
  },
];
