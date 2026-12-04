export interface SdpDocumentAbridged {
  id: string;
  number: string;
  title: string;
  owner: string;
  edition: string;
  complianceNote: string;
  summary: string;
  abridgedHighlights: string[];
  abridgedExcerpt: string;
  fullAccessPolicy: string;
}

export const SDP_HEAD_OFFICE = {
  building: 'Lwande Apartment, Room 52',
  street: 'Along Kakamega–Kisumu Highway (A1)',
  town: 'Kakamega',
  county: 'Kakamega County',
  postalAddress: 'P.O. Box 1559–50100, Kakamega, Kenya',
  landmarks: 'Along the Kakamega–Kisumu Highway corridor near Kakamega CBD & Muliro Gardens',
  lat: 0.268965,
  lng: 34.750483,
  phone: '0725 382 047 / 0724 484 592',
  email: 'sdpkenya@gmail.com',
  ictEmail: 'ict@sdpkenya.co.ke',
  orppRef: 'SDP/C&N/Vol.1/11/06',
  filingDate: '27th November, 2024',
};

export const SDP_CORE_DOCUMENTS: SdpDocumentAbridged[] = [
  {
    id: 'constitution',
    number: '1',
    title: 'SDP Kenya Constitution (Abridged Public Edition)',
    owner: 'Social Democratic Party of Kenya (SDP)',
    edition: '2025 Edition (Adopted 15th February, 2023 & Amended)',
    complianceNote: 'Aligned with the Constitution of Kenya 2010 & Political Parties Act (Cap. 7D / Cap. 70)',
    summary:
      'Supreme governing charter of the Social Democratic Party of Kenya establishing party organs, membership tiers (Article 6), member rights & exit (Articles 7–8), national officials (Article 10), leagues, financial accountability, and internal dispute resolution.',
    abridgedHighlights: [
      'Article 1 — Establishment & Headquarters: Registered office at Lwande Apartment, Room 52, Along Kakamega–Kisumu Highway, P.O. Box 1559–50100, Kakamega.',
      'Articles 2–4 — Vision, Mission & Values: Anchored on Democratic Socialism, social justice, freedom, equality, and national solidarity.',
      'Articles 5–8 — Membership, Categories, Rights & Termination: Ordinary, Bronze, Silver, Gold, Platinum, Founding, Honorary, and Affiliate tiers; statutory rights to vote in primaries and formal resignation procedures.',
      'Articles 9–24 — National Organs & Special Interest Leagues: National Congress, NEC, National Political Bureau, Women League, Youth League, PWD Council, and Minorities & Marginalized Group Council.',
      'Articles 34–42 — Nominations, Audits & Dispute Resolution: Independent Elections & Nomination Board, statutory register inspection, and internal party dispute tribunal.',
    ],
    abridgedExcerpt:
      'PREAMBLE: We the true social democrats and patriots determined to acquire political power through democratic means and thereby provide qualitative and transformative servant leadership at all levels of government for the purpose of cultivating an egalitarian Kenyan society based on the principles of freedom, justice and solidarity... (Abridged public summary. Full 56-Article text is restricted to verified SDP members and approved statutory requests to protect party intellectual property.)',
    fullAccessPolicy:
      'To prevent unauthorized copying or alteration of SDP founding instruments, the full Constitution is available upon formal request or to verified active members.',
  },
  {
    id: 'elections-rules',
    number: '2',
    title: 'SDP Elections & Nomination Rules (Abridged Summary)',
    owner: 'Social Democratic Party of Kenya (SDP)',
    edition: 'Latest 2025 Edition',
    complianceNote: 'Aligned with the Political Parties Act (Cap. 7D / Cap. 70) & IEBC Electoral Code',
    summary:
      'Governing rules of the Social Democratic Party of Kenya for internal party grassroots elections, candidate vetting, universal suffrage / delegates primaries, two-thirds gender rule compliance, and nomination dispute appeals.',
    abridgedHighlights: [
      'Elections & Nomination Board (ENB): Independent party organ overseeing transparent party primaries and delegate elections.',
      'Affirmative Action & SIGs: Mandatory inclusion of Women, Youth (18–35), Persons with Disabilities (NCPWD-verified), and Minorities/Marginalized Groups.',
      'Candidate Eligibility: Active statutory SDP membership, integrity compliance under Chapter Six of the Constitution of Kenya, and non-dual party membership.',
      'Dispute Resolution Timeline: Expedited internal Appeals Tribunal hearing prior to submission of party lists to IEBC/ORPP.',
    ],
    abridgedExcerpt:
      'PART I — CITATION & PRINCIPLES: These Rules belong to the Social Democratic Party of Kenya (SDP) and govern all party primary nominations and internal leadership elections in strict adherence to democratic fairness, secret ballot integrity, and affirmative action quotas... (Abridged public summary. Full procedural schedules available upon verified request.)',
    fullAccessPolicy:
      'Full procedural schedules and nomination forms are provided to registered SDP aspirants, party election officials, and approved requesters.',
  },
  {
    id: 'ideology',
    number: '3',
    title: 'SDP Ideology Statement (Abridged Public Summary)',
    owner: 'Social Democratic Party of Kenya (SDP)',
    edition: 'Presented April 2025',
    complianceNote: 'Anchored on the SDP Constitution, Constitution of Kenya 2010 & Political Parties Act (Cap. 7D)',
    summary:
      'Official ideological charter of the Social Democratic Party of Kenya defining Center-Left Democratic Socialism, equitable wealth redistribution, welfare state priorities, labour rights, devolution, and environmental sustainability.',
    abridgedHighlights: [
      'Core Ideology: Center-left Social Democracy committed to freedom, equality, justice, and solidarity.',
      'Social & Economic Democracy: Universal healthcare, accessible education, fair wages, SME support, and progressive taxation.',
      '20+ Policy Pillars: Covering labour standards, technology & innovation, devolution, land & natural resources, consumer & IP rights, and foreign policy.',
      'Constitutional Adherence: Respects secularism, freedom of worship, judicial independence, and human dignity for every Kenyan.',
    ],
    abridgedExcerpt:
      'STATEMENT OF IDEOLOGY: The ideological foundation of the Social Democratic Party of Kenya (SDP) is and will remain Social Democracy. SDP gathers citizens in joint action to realize a society of freedom, equality, justice and solidarity where every Kenyan lives a decent and dignified life... (Abridged summary. Full 30-section document available upon request.)',
    fullAccessPolicy:
      'Full 30-section Ideology Statement is available to verified SDP members, researchers, and media upon formal access request.',
  },
  {
    id: 'manifesto',
    number: '4',
    title: 'SDP Manifesto & Policy Blueprint (5 Pillars)',
    owner: 'Social Democratic Party of Kenya (SDP)',
    edition: '2025–2027 Strategic Plan',
    complianceNote: 'Published by SDP Kenya National Policy Directorate',
    summary:
      'Actionable national development plan of the Social Democratic Party of Kenya across five core transformation pillars: Economic Justice, Accountable Governance, Universal Healthcare, Future-Ready Education, and Climate Action.',
    abridgedHighlights: [
      'Pillar 1 — Economic Justice & Fair Wages: Living wage benchmark, SME tax relief, and decentralized county enterprise funding.',
      'Pillar 2 — Accountable Governance: Zero tolerance for corruption, open public procurement, and asset declaration transparency.',
      'Pillar 3 — Universal Quality Healthcare: Free emergency, maternal, child, and chronic illness care with centralized medicine procurement.',
      'Pillar 4 — Future-Ready Education & Skills: TVET expansion, digital coding curriculum, and equitable higher-education financing.',
      'Pillar 5 — Agricultural Sovereignty & Climate Action: Smallholder farmer subsidies, water harvesting, and renewable energy transition.',
    ],
    abridgedExcerpt:
      'THE SDP PLAN (CHANGE – MAGEUZI): Committed to policy, not empty promises. Our five strategic pillars align national resources directly with citizen dignity, county devolution, and inclusive prosperity... Read the interactive Manifesto breakdown on our Manifesto & Our Plan pages.',
    fullAccessPolicy:
      'Read the full web policy breakdown on /manifesto and /our-plan, or request the full printed policy dossier from the National Secretariat.',
  },
  {
    id: 'symbol-slogan',
    number: '5',
    title: 'SDP Official Symbol, Slogan, Motto & Brand Identity',
    owner: 'Social Democratic Party of Kenya (SDP)',
    edition: 'Statutory Identity Specification',
    complianceNote: 'Registered Identity of SDP under the Political Parties Act (Cap. 7D / Cap. 70)',
    summary:
      'Official visual and civic identity specification of the Social Democratic Party of Kenya: Symbol (SDP inside a Circle), Slogan ("Change – Mageuzi"), Motto ("Time Has Come – Wakati Umefika"), Salute (Open Hand and Palm Raised), and Colours (Pink, White & Bold Sky-Blue).',
    abridgedHighlights: [
      'Official Symbol: The acronym "SDP" enclosed inside a circular crest.',
      'Official Slogan: "Change – Mageuzi" | Official Motto: "Time Has Come – Wakati Umefika".',
      'Official Salute: Open Hand and Palm Raised — signifying peace, transparency, honesty, and brotherhood.',
      'Official Colours: Pink (social democracy & solidarity), White (freedom, equality, justice, peace), Bold Sky-Blue (progress, sustainability, internationalism).',
    ],
    abridgedExcerpt:
      'PARTY PARTICULARS: Symbol — SDP inside a Circle; Flag — Pink rectangle with SDP acronym in the middle and slogan "Change – Mageuzi" at the bottom; Colours — Pink, White & Bold Sky-Blue.',
    fullAccessPolicy:
      'High-resolution vector brand guidelines are issued exclusively to authorized SDP organs and accredited campaign coordinators upon request.',
  },
];

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  linkLabel?: string;
  linkHref?: string;
}

export const SDP_FAQS: FaqItem[] = [
  {
    id: 'faq-join',
    category: 'Membership',
    question: 'How do I join SDP Kenya and complete Form PPM1?',
    answer:
      'Click "Join Us" in the navigation bar. First, complete the quick Pre-Registration Membership Check using your numeric National ID to verify there is no dual-party conflict. Then fill out your Form PPM1 details (Surname, Other Names, DOB 18+, Sex, County/Constituency/Ward or Diaspora details, Ethnicity, Religion, Disability/NCPWD if applicable, and SIG) to receive your digital membership credential.',
    linkLabel: 'Go to Join SDP Registration',
    linkHref: '/join-us',
  },
  {
    id: 'faq-dual-party',
    category: 'Compliance',
    question: 'How do I check if I am already registered in another political party before applying?',
    answer:
      'Under the Political Parties Act (Cap. 7D / Cap. 70), a Kenyan citizen cannot belong to more than one political party at a time. Before filling out the SDP registration form, use our Step 1 Pre-Registration Check on the Join Us or Membership page, and also confirm your status via the official ORPP / eCitizen portal (or USSD *509# in Kenya).',
    linkLabel: 'Run Pre-Registration Check',
    linkHref: '/join-us',
  },
  {
    id: 'faq-tiers',
    category: 'Membership',
    question: 'What are the SDP membership categories and subscription fees?',
    answer:
      'Under Article 6 of the SDP Constitution, Ordinary Membership has an entrance fee of Ksh 20 and Ksh 10/month subscription. Higher supporting tiers include Bronze (Ksh 20,000), Silver (Ksh 50,000), Gold (Ksh 100,000), Platinum (Ksh 200,000), Founding, Honorary, and Affiliate Organization Membership.',
    linkLabel: 'View Membership Categories',
    linkHref: '/membership',
  },
  {
    id: 'faq-diaspora',
    category: 'Membership',
    question: 'Can Kenyans living in the Diaspora join SDP Kenya?',
    answer:
      'Yes. Our registration form includes a dedicated "Diaspora (Living Abroad)" option where Kenyan citizens abroad can register with their Country and City of Residence, international phone number, and optional Kenyan home county.',
    linkLabel: 'Register as Diaspora Member',
    linkHref: '/join-us',
  },
  {
    id: 'faq-sigs',
    category: 'Inclusion',
    question: 'What Special Interest Groups (SIGs) does SDP Kenya support?',
    answer:
      'SDP Kenya supports Youth (18–35 years), Women, Persons with Disabilities (PWDs, with NCPWD registration number), Minorities & Marginalized Groups, Older Persons, and the Kenyan Diaspora. Our registration system validates SIG consistency (for example, preventing inconsistent Sex/SIG combinations and verifying NCPWD numbers for PWD applicants).',
  },
  {
    id: 'faq-exit',
    category: 'Membership',
    question: 'How do I formally resign or exit from SDP Kenya membership?',
    answer:
      'Because political party registers are statutory records subject to audit under the Political Parties Act and Data Protection Act, administrators do not arbitrarily wipe member records. Instead, members can log in to the Member Portal and use the OTP-verified "Self-Service Resignation / Formal Exit" tool to formally exit the party and log an auditable exit timestamp.',
    linkLabel: 'Open Member Portal',
    linkHref: '/membership',
  },
  {
    id: 'faq-documents',
    category: 'Documents',
    question: 'Why are abridged versions of the Constitution and Rules shown publicly instead of full downloads?',
    answer:
      'To protect SDP Kenya’s intellectual property and prevent unauthorized parties from copying and altering full constitutional drafts, we publish abridged public editions and summaries online. Verified members, researchers, and officials can request full document access through the formal Request Access workflow on our Documents page.',
    linkLabel: 'View SDP Documents & Request Full Access',
    linkHref: '/documents',
  },
  {
    id: 'faq-office',
    category: 'Contact',
    question: 'Where is the SDP Kenya National Head Office located?',
    answer:
      'Our registered National Head Office is at Lwande Apartment, Room 52, Along Kakamega–Kisumu Highway, P.O. Box 1559–50100, Kakamega, Kenya. You can view the exact map pin and directions on our Contact page.',
    linkLabel: 'View Kakamega Head Office Map',
    linkHref: '/contact',
  },
  {
    id: 'faq-privacy',
    category: 'Privacy & Data',
    question: 'What are my data protection rights and how is my consent recorded?',
    answer:
      'Every registration captures a timestamped Consent & Audit Log under the Data Protection Act. You have the right to access your data, rectify inaccuracies (via OTP verification), or request restriction/limitation of processing, subject to statutory record retention obligations under the Political Parties Act.',
    linkLabel: 'Read Privacy Policy',
    linkHref: '/privacy',
  },
];

export interface SearchableItem {
  id: string;
  title: string;
  category: 'Documents' | 'Policies & Manifesto' | 'FAQs' | 'Membership & Registration' | 'Leadership' | 'Contact & Offices' | 'Privacy & Governance';
  description: string;
  href: string;
  keywords: string[];
}

export const SITE_SEARCH_INDEX: SearchableItem[] = [
  ...SDP_CORE_DOCUMENTS.map((doc) => ({
    id: `doc-${doc.id}`,
    title: doc.title,
    category: 'Documents' as const,
    description: `${doc.summary} (${doc.complianceNote})`,
    href: `/documents#${doc.id}`,
    keywords: [doc.title, doc.owner, ...doc.abridgedHighlights, 'abridged', 'request full document', 'constitution', 'nomination', 'ideology'],
  })),
  {
    id: 'page-manifesto',
    title: 'The SDP Plan & Full Manifesto (5 Policy Pillars)',
    category: 'Policies & Manifesto',
    description: 'Actionable policy points for Economic Justice, Accountable Governance, Universal Healthcare, Education & TVET, and Climate Action.',
    href: '/manifesto',
    keywords: ['manifesto', 'policy', 'pillars', 'economic justice', 'healthcare', 'education', 'tvet', 'eacc', 'climate', 'sme'],
  },
  {
    id: 'page-our-plan',
    title: 'Our Plan — Strategic Roadmap & FAQs',
    category: 'Policies & Manifesto',
    description: 'Overview of SDP Kenya’s 5 national development pillars and Frequently Asked Questions.',
    href: '/our-plan',
    keywords: ['our plan', 'roadmap', 'pillars', 'agriculture', 'devolution', 'faq'],
  },
  {
    id: 'page-join-us',
    title: 'Join SDP Kenya — Form PPM1 Registration & Pre-Check',
    category: 'Membership & Registration',
    description: 'Verify no dual-party conflict, then complete Form PPM1 registration (18+, County/Constituency/Ward cascading dropdowns, Diaspora, SIGs, NCPWD).',
    href: '/join-us',
    keywords: ['join', 'register', 'ppm1', 'sign up', 'diaspora', 'sig', 'ncpwd', 'county', 'constituency', 'ward', '18+'],
  },
  {
    id: 'page-membership',
    title: 'Member Portal, IPPMS Verification, OTP Profile Edit & Resignation',
    category: 'Membership & Registration',
    description: 'Log in to access your digital membership card, verify party registration status, update particulars via OTP, or formally resign/exit.',
    href: '/membership',
    keywords: ['login', 'portal', 'ippms', 'resign', 'exit', 'otp', 'membership card', 'article 6', 'fees'],
  },
  {
    id: 'page-leadership',
    title: 'Party National Leadership (Article 10.1)',
    category: 'Leadership',
    description: 'Founding officials (Nyumbah Nyanjong’, Jared Dishon Omwandasi, Mary Wacuka Kinyua) and the 25 statutory national leadership offices.',
    href: '/leadership',
    keywords: ['leadership', 'president', 'secretary general', 'treasurer', 'nyumbah', 'omwandasi', 'wacuka', 'nec'],
  },
  {
    id: 'page-contact',
    title: 'Contact SDP Kenya, ICT Support & Kakamega Head Office Map',
    category: 'Contact & Offices',
    description: 'Lwande Apartment, Room 52, Along Kakamega–Kisumu Highway, P.O. Box 1559–50100 Kakamega. Includes interactive map pin, KML/XML coordinates, and ICT Team contact.',
    href: '/contact',
    keywords: ['contact', 'kakamega', 'lwande apartment', 'map', 'address', 'ict', 'email', 'phone', 'helpline'],
  },
  {
    id: 'page-privacy',
    title: 'Privacy Policy, Data Protection Rights & Consent Audit',
    category: 'Privacy & Governance',
    description: 'Data Protection Act compliance, right of access, correction, restriction/limitation of processing, statutory retention, and formal exit.',
    href: '/privacy',
    keywords: ['privacy', 'data protection', 'rights', 'restriction', 'audit', 'consent', 'political parties act'],
  },
  {
    id: 'page-volunteer',
    title: 'Volunteer With SDP Kenya',
    category: 'Membership & Registration',
    description: 'Sign up as a grassroots mobilizer, digital campaigner, polling agent, or civic educator.',
    href: '/volunteer',
    keywords: ['volunteer', 'polling agent', 'mobilizer', 'campaign'],
  },
  {
    id: 'page-forms',
    title: 'Official Party Forms & Templates',
    category: 'Documents',
    description: 'Access SDP recruitment forms and online Form PPM1 submission.',
    href: '/forms',
    keywords: ['forms', 'ppm1', 'docx', 'recruitment'],
  },
  ...SDP_FAQS.map((f) => ({
    id: f.id,
    title: `FAQ: ${f.question}`,
    category: 'FAQs' as const,
    description: f.answer,
    href: f.linkHref || '/#faq',
    keywords: [f.category, f.question, f.answer],
  })),
];
