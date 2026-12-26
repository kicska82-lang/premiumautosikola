import { localImageSrc } from "@/lib/images";

const renewedCovers: Record<string, string> = {
  "/images/torok_tibor_auto.jpg": "/images/premium-torok-auto-cover.webp",
  "/images/Kicska_Gabor_auto.jpg": "/images/premium-kicska-auto-cover.webp",
  "/images/moravcsik-gabor-suzuki-vitara-v1.jpg": "/images/premium-moravcsik-auto-cover.webp",
};

export function carCoverSrc(image: string) {
  return renewedCovers[image] ?? localImageSrc(image, "/images/fiesta.jpg");
}

export function isAutomaticTransmission(transmission: string) {
  return transmission.toLocaleLowerCase("hu-HU").includes("automata");
}

export const upcomingEpiq = {
  name: "Škoda Epiq",
  image: "/images/premium-skoda-epiq-illustration.webp",
  details: "Hamarosan érkezik – teljesen elektromos, automata B kategóriás oktatóautó. A gyakorlati képzés a jármű érkezése és oktatójárműként való forgalomba állítása után indul, előzetes egyeztetéssel.",
};
