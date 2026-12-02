// Alle Inhalte des Portfolios (Quelle: Lebenslauf). Hier bearbeiten – die Komponenten bleiben unverändert.
import portrait from './assets/arnold-portrait.jpg';
import lounge from './assets/arnold-lounge.jpg';

export const PROFILE = {
  name: 'Arnold Dogmo',
  role: 'Wirtschaftsinformatik-Student · Ziel: ML/AI Engineer',
  location: 'Worms, Deutschland',
  email: 'teudogmo@gmail.com',
  github: 'https://github.com/mrtaff23',
  linkedin: 'https://www.linkedin.com/in/arnolddogmo',
  portrait,
  lounge,
  summary:
    'Analytisch denkender Wirtschaftsinformatik-Student am Ende meines Bachelorstudiums, auf der Suche nach einem zukunftsstarken Praxispartner für meine Abschlussarbeit. Ich verbinde fundiertes Wissen in Künstlicher Intelligenz (LLMs, Agentic AI) und Softwareentwicklung mit starkem Business-Verständnis (Prozessoptimierung und Automatisierung bei John Deere).',
  goal:
    'Mein Ziel ist es, meine selbstständige Arbeitsweise und Praxis-Skills einzubringen, um technologische Lösungen zu entwickeln, die echten wirtschaftlichen Mehrwert bieten.',
};

export const EXPERIENCE = [
  {
    period: 'Okt 2026 – heute',
    title: 'IT & Automation Intern – Facility Engineering',
    org: 'John Deere, Mannheim',
    points: [
      'Entwicklung maßgeschneiderter Applikationen und automatisierter Workflows (Power Apps, Power Automate) zur gezielten Digitalisierung der Abteilung.',
      'Konzeption und Implementierung wirtschaftlicher KI-Use-Cases zur Prozessoptimierung, Kostenreduktion und Maximierung des Business Values.',
    ],
  },
  {
    period: 'März 2026 – August 2026',
    title: 'IT Business Analyst Intern – HR Digitalization',
    org: 'John Deere, Mannheim',
    points: [
      'Internationales Projektumfeld: aktive Begleitung der Einführung eines neuen Workforce-Management-/Zeitwirtschaftssystems (UKG Pro) durch Requirements Engineering und System-Testing.',
      'Schnittstellenarbeit: zentrales Bindeglied zwischen Fachbereichen und IT zur Übersetzung funktionaler Anforderungen.',
      'Sicherstellung des reibungslosen Betriebs durch Datenvalidierung, Key-User-Support und Schulung von Mitarbeitern.',
    ],
  },
  {
    period: 'Aktuell',
    title: 'Wissenschaftliche Hilfskraft – Startup-Center',
    org: 'Hochschule Worms',
    points: [
      'Technischer Support und Datenmanagement im hochschulinternen CRM.',
      'Unterstützung bei der Erstellung und Visualisierung von Business Model Canvas für studentische Startups.',
    ],
  },
];

export const VOLUNTEERING = [
  {
    title: 'Event-Koordinator',
    org: 'Hult Prize Foundation',
    points: [
      'Organisation und Begleitung von Workshops zu digitaler Bildung und interkultureller Zusammenarbeit.',
      'Tech-Events: Förderung von Diversity und Innovation in der Community.',
      'Aktive Rolle in Diskussionen und Gruppenarbeiten zu „AI for Business“, UX, agilen Methoden und Prozessmodellierung/-automatisierung.',
    ],
  },
  {
    title: 'Tutor für Programmierung',
    org: 'Verein Afrikanischer Studenten Worms e.V.',
    points: ['Tutor für Programmierung, Algorithmen & Datenstrukturen.'],
  },
];

export const EDUCATION = [
  {
    period: '2024 – heute',
    degree: 'B.Sc. Wirtschaftsinformatik',
    school: 'Hochschule Worms',
    courses: ['Machine Learning', 'ERP-Systeme', 'Datenbanken', 'Geschäftsprozessmanagement', 'Analysis & Algebra', 'Algorithmen & Datenstrukturen', 'Controlling', 'Statistik', 'Software Engineering'],
  },
  {
    period: '2021 – 2023',
    degree: 'B.Sc. Informatik',
    school: 'Universität Jaunde I',
    courses: ['Algorithmik', 'Elektrostatik', 'Datenstrukturen', 'Betriebssysteme', 'Rechnernetze', 'Programmierung', 'Kryptographie'],
  },
  {
    period: '2014 – 2021',
    degree: 'Abitur (GCE Advanced & Ordinary Level)',
    school: 'Government Bilingual High School Bertoua',
    courses: ['Mathematik mit Statistik', 'Information & Communication Technology', 'Volkswirtschaftslehre'],
  },
];

export const PROJECTS = [
  {
    title: 'AI Underwriting Assistant',
    type: 'Eigenes Projekt',
    category: 'KI & ML',
    tags: ['Python', 'Scikit-Learn', 'FastAPI', 'Plotly Dash', 'Pandas', 'Docker', 'Git'],
    description: 'Vollständige ML-Pipeline für automatisierte Risikoprüfung in der Versicherungsbranche.',
    contributions: [
      'Skalierbare REST-API (FastAPI) für Echtzeit-Vorhersagen und Batch-Verarbeitung',
      'Interaktives Dashboard (Plotly/Dash) zur Überwachung der Modell-Performance',
      'Produktions-Features: Datenvalidierung, Logging, Fehlerbehandlung',
    ],
    link: { label: 'In Google Colab öffnen', url: 'https://colab.research.google.com/drive/1smfzqL0YhDXZ1n7mIBfLPJWqZbKh59gj?usp=sharing' },
  },
  {
    title: 'AI Agent mit MongoDB',
    type: 'MongoDB University Training',
    category: 'KI & ML',
    tags: ['Python', 'LangChain', 'MongoDB Atlas', 'Vector Search', 'OpenAI', 'Web Scraping'],
    description: 'Intelligenter Agent mit MongoDB als Speicher für Langzeit- und Kurzzeitkontext, der per Vector Search Informationen abruft und Inhalte aus Webseiten zusammenfasst.',
    contributions: [
      'Kontextverwaltung mit LangChain & MongoDB',
      'Embeddings und Tool-Orchestrierung für flexible Aufgabenbearbeitung',
      'Demonstration selbstständiger Entscheidungsfindung durch den Agenten',
    ],
    badge: 'Offizielles Badge: AI Agents with MongoDB',
  },
  {
    title: 'Investigating Netflix Movies',
    type: 'DataCamp-Projekt',
    category: 'Data Science',
    tags: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'Jupyter'],
    description: 'Explorative Datenanalyse von Netflix-Filmdaten zur Untersuchung von Trends und Mustern im Content-Angebot.',
    contributions: [
      'Datenbereinigung und Feature Engineering mit Python & Pandas',
      'Visualisierung von Trends nach Jahrzehnten und Genres mit Matplotlib',
      'Ableitung von Business Insights für Content-Strategien',
    ],
  },
  {
    title: 'Exotic Market',
    type: 'Uni-Projekt',
    category: 'Mobile App',
    tags: ['Flutter', 'Dart', 'Firebase Auth', 'Firestore', 'Cloud Functions', 'Git'],
    description: 'Mobile Plattform für den Kauf und Verkauf exotischer Produkte – für Privatpersonen und Händler – mit Nutzer-Authentifizierung, Datenverwaltung und Echtzeit-Synchronisation.',
    contributions: [
      'Aufbau der App-Architektur in Flutter',
      'Implementierung von Firebase-Authentifizierung und Firestore-Anbindung',
      'Lokale Datenspeicherung mit SharedPreferences, Versionsverwaltung mit Git',
    ],
  },
  {
    title: 'Mini-CRM-System',
    type: 'Eigenes Projekt',
    category: 'Mobile App',
    tags: ['Flutter', 'Dart', 'Firebase', 'Firestore', 'Git'],
    description: 'Schlankes CRM als mobile App für kleine Unternehmen und studentische Initiativen: Kundenkontakte, Interaktionen, Segmentierung, Follow-ups und einfache Marketingaktionen.',
    contributions: [
      'Konzeption der App-Architektur mit Fokus auf Benutzerfreundlichkeit und Skalierbarkeit',
      'Firebase-Authentifizierung und Firestore-Datenstruktur',
      'Kundensegmentierung und Interaktionshistorie',
      'Dashboard zur Visualisierung von Kundenaktivität',
    ],
  },
  {
    title: 'Lagerverwaltungs-Tool',
    type: 'Eigenes Projekt',
    category: 'Web',
    tags: ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL', 'REST-API'],
    description: 'Webanwendung zur Verwaltung von Lagerbeständen mit Fokus auf Prognose und Kostenoptimierung.',
    contributions: [
      'Entwicklung mit PHP, MySQL und REST-API',
      'Zeitreihenanalyse zur Bestandsprognose',
      'Automatisierte Bestellvorschläge durch einfache Agentic-Logik',
      'KPI-Reports zur Effizienzsteigerung',
    ],
  },
];

export const SKILLS = [
  { group: 'Programmierung & KI', items: ['Machine Learning', 'TensorFlow', 'PyTorch', 'Scikit-Learn', 'Keras', 'AI Agents', 'LangChain', 'Python', 'Dart', 'JavaScript', 'TypeScript', 'C#', 'C++', 'PHP', 'CSS'] },
  { group: 'Frameworks & Tools', items: ['Docker', 'Node.js', 'React', 'Flutter', 'PyQt5', 'FastAPI', 'Dask', 'Firebase (Auth, Firestore, Cloud Functions)', 'Copilot Studio', 'Power Automate', 'Power Apps', 'UKG Pro', 'Lucidchart', 'Git', 'VS Code'] },
  { group: 'Datenbanken & Analyse', items: ['MySQL', 'PostgreSQL', 'SQLite', 'MongoDB (Atlas & Vector Search)', 'Pandas', 'Matplotlib', 'Power BI'] },
  { group: 'UX & Design', items: ['Figma', 'Canva', 'Responsive Design', 'Mobile First'] },
  { group: 'Softwarequalität', items: ['Unit-Testing', 'REST-APIs', 'Single Page Applications'] },
];

export const LANGUAGES = [
  { name: 'Deutsch', level: 'C1' },
  { name: 'Englisch', level: 'C1' },
  { name: 'Französisch', level: 'C1' },
];

export const INTERESTS = [
  'Programmieren und Tüfteln an Web- & App-Projekten',
  'Datenvisualisierung und Analyse (z. B. mit Pandas)',
  'UX-Design und Prototyping mit Figma',
  'Tech-Events, Workshops und Community-Projekte',
  'Basketball (10 Jahre im Team), Fußball & Fitness',
  'Reisen und neue Kulturen entdecken',
];
