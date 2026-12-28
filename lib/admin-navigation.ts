export const adminGroups = [
  { title: "Iskolavezető", items: [
    { href: "/admin", icon: "🏠", label: "Áttekintés", description: "Az autósiskola központi vezérlőpultja." },
    { href: "/admin/idopontok", icon: "📅", label: "Központi naptár", description: "Minden oktató és tanuló foglalása, állapotok és időpontok." },
    { href: "/admin/tanulok", icon: "🎓", label: "Tanulók és haladás", description: "Vezetési kartonok, teljesített órák és kilométerek." },
    { href: "/admin/foglalasi-beallitasok", icon: "⏱️", label: "Foglalási szabályok", description: "Normál és intenzív képzés heti keretei." },
    { href: "/admin/mobilapp", icon: "📱", label: "Portálfiókok", description: "Tanulói és oktatói hozzáférések, képzési típus." },
  ]},
  { title: "Ügyintézés", items: [
    { href: "/admin/applications", icon: "📝", label: "Jelentkezések / érdeklődés", description: "Beérkezett jelentkezések és visszahívások." },
    { href: "/admin/szerzodesek", icon: "📄", label: "Szerződéskészítő", description: "Képzési szerződések és dokumentumok." },
    { href: "/admin/ajandekutalvanyok", icon: "🎁", label: "Ajándékutalványok", description: "Utalványigénylések és ügyintézés." },
  ]},
  { title: "Honlap szerkesztése", items: [
    { href: "/admin/statisztika", icon: "📈", label: "Látogatottsági statisztika", description: "Forgalom, népszerű képzések, források és érdeklődési adatok." },
    { href: "/admin/fooldal", icon: "🖥️", label: "Főoldali tartalom", description: "Promóciók, KRÉTA-blokk és főoldali szövegek." },
    { href: "/admin/hero", icon: "✨", label: "Főoldali fejléc és jelentkezés", description: "Főcím, háttérkép és az Educatio-jelentkezés linkje." },
    { href: "/admin/courses", icon: "📚", label: "Képzések és árak", description: "Kategóriák, díjak és képzésjellemzők." },
    { href: "/admin/instructors", icon: "👨‍🏫", label: "Oktatók", description: "Bemutatkozások, képek és heti elérhetőség." },
    { href: "/admin/cars", icon: "🚗", label: "Autók", description: "Oktatójárművek és fényképeik." },
    { href: "/admin/testimonials", icon: "⭐", label: "Vélemények", description: "A honlapon megjelenő értékelések." },
    { href: "/admin/settings", icon: "⚙️", label: "Oldalbeállítások", description: "Az iskola általános megjelenési adatai." },
    { href: "/admin/vizsga-utvonalak", icon: "🗺️", label: "Vizsgaútvonalak", description: "Gyakorló útvonalak és tananyagok." },
  ]},
] as const;
