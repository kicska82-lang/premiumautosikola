export const siteUrl = "https://www.premiumautosiskola.hu";
export const homeTitle = "Autósiskola Nyíregyháza – jogosítvány | Prémium Autósiskola";
export const homeDescription = "Szerezz jogosítványt Nyíregyházán a Prémium Autósiskolánál! B és motoros képzések, egyéni ütemezés, online KRESZ, részletfizetés és átlátható képzési díjak.";
export const publicPages = ["/", "/kreta-ejogsi", "/ajandekutalvany", "/kepzesi-mutatok", "/forgalmi-helyzetek", "/dokumentumok/kresz-gyorssegedlet", "/dokumentumok/irasbeli-tajekoztato"];
export const localBusiness = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": siteUrl + "/#autoskola",
  name: "Prémium Autósiskola",
  legalName: "Prémium Oktatás Kft.",
  url: siteUrl,
  description: homeDescription,
  telephone: "+36203137137",
  email: "info@premiumautosiskola.hu",
  address: { "@type": "PostalAddress", streetAddress: "Széchenyi utca 17. fszt. 2U.", addressLocality: "Nyíregyháza", postalCode: "4400", addressCountry: "HU" },
  areaServed: { "@type": "City", name: "Nyíregyháza" },
  openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Tuesday", "Thursday"], opens: "12:00", closes: "16:00" }],
  image: siteUrl + "/images/logoo.png"
};
export function courseSeo(title: string, slug: string) {
 const label = slug === "b-kategoria" ? "B kategóriás jogosítvány" :
   slug === "b-kategoria-automata" ? "Automata váltós B kategóriás jogosítvány" :
   slug === "b-gyors" ? "Intenzív B kategóriás jogosítvány" : title + " jogosítványképzés";
 const description = slug === "b-kategoria-automata"
   ? "Automata váltós B kategóriás képzés Nyíregyházán, a tervezett oktatóautó forgalomba állítása után. Képzési díjak, feltételek és előzetes érdeklődés."
   : label + " Nyíregyházán: részletes képzési díjak, jelentkezési feltételek és oktatójárművek a Prémium Autósiskolánál.";
 return { title: label + " Nyíregyháza", description, alternates:{canonical:siteUrl+"/kepzesek/"+slug}, openGraph:{title:label+" Nyíregyháza | Prémium Autósiskola",description,url:siteUrl+"/kepzesek/"+slug,locale:"hu_HU",type:"website" as const} };
}
