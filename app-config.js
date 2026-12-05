// Einstellungen der App „AyDiosMio“ (gleicher Programmcode wie die Karate-App, siehe app.js)
window.APP_CONFIG = {
  gruppe: 'aydiosmio', schema: 'aydiosmio', name: 'AyDiosMio', kurz: 'AyDiosMio', logo: '📅',
  prae: false,                                   // keine PRAE, Trainerklassen und Verwendungszwecke
  rollen: ['trainer', 'planer', 'admin'],
  fnMail: 'aydiosmio-mail', fnKalender: 'aydiosmio-kalender', fnReset: 'aydiosmio-reset-pin',
  abZeit: true,                                  // statt „kann bis 17:00 kommen“: Trainer:in trägt „kann erst ab …“ selbst ein
  platzhalter: {                                 // Beispieltexte in Eingabefeldern (Tanzverein statt Karate)
    notiz: 'z. B. Choreografie wiederholen, Musik mitnehmen …',
    ort: 'Name des Ortes, z. B. Tanzstudio, großer Saal',
    gruppe: 'Name der Gruppe, z. B. Salsa Anfänger',
  },
  version: '0.3.0',
};
