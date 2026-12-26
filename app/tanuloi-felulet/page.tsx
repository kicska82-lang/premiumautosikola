import type { Metadata } from "next";
import MobileAppPrototype from "../mobilapp-prototipus/MobileAppPrototype";

export const metadata: Metadata = {
  title: "Tanulói felület – Prémium Autósiskola",
  description: "Jelentkezz be a saját vezetési kartonodhoz, haladásodhoz és gyakorlóanyagaidhoz.",
  robots: { index: false, follow: false },
};

export default function StudentPortalPage() {
  return <MobileAppPrototype initialTab="log" portalMode />;
}
