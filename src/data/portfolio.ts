export type GarmentId = 'trunks' | 'briefs' | 'vest' | 'boxers' | 'tee' | 'socks';
export type InterestId = 'travel' | 'united' | 'food' | 'photography' | 'music' | 'movies';
export type SiteMode = 'day' | 'night';

export type RouteView =
  | { type: 'terrace'; mode: SiteMode }
  | { type: 'case'; id: GarmentId }
  | { type: 'first-90-days' }
  | { type: 'about'; mode: SiteMode }
  | { type: 'collection' }
  | { type: 'interest'; id: InterestId }
  | { type: 'my-world' };

export interface CompanyRoleCard {
  company: string;
  role: string;
  period: string;
  location?: string;
  summary: string;
  metrics: { value: string; label: string; note?: string }[];
  qualitativeContext: string[];
}

export interface CaseStudy {
  id: GarmentId;
  index: string;
  garmentName: string;
  shortLabel: string;
  objectLabel: string;
  competency: string;
  shortMetric: string;
  heroMetric: string;
  heroMetricCaption: string;
  headline: string;
  attribution: string;
  period: string;
  context: string;
  image: string;
  accentColor: string;
  composition: string[];
  challenge: string;
  challengeNotes?: string[];
  contribution: {
    summary: string;
    points?: string[];
    ownershipNote?: string;
  };
  verifiedImpact: {
    value: string;
    label: string;
    detail: string;
  }[];
  chartType: 'arpu-slope' | 'cvr-funnel' | 'unlmtd-scale' | 'dual-company' | 'creative-gtm' | 'kpi-tree';
  dualCompanies?: CompanyRoleCard[];
  damenschHypothesis: {
    title: string;
    summary: string;
    points?: string[];
    caveat: string;
  };
  relatedIds: GarmentId[];
}

export interface NinetyDayPhase {
  id: string;
  range: string;
  title: string;
  summary: string;
  focusAreas: string[];
  deliverables: string[];
  decisionGate?: string;
}

export const SITE_META = {
  projectName: 'Growth, From the Inside Out',
  candidateName: 'Shivam Purohit',
  heroHeadline: 'Great growth starts from within.',
  supportingLine:
    'I work at the intersection of business growth, strategy and creativity. Over four years, I’ve helped businesses turn customer insights into measurable outcomes.',
  modeTaglineDay: 'Solving problems. Understanding customers. Building businesses.',
  primaryCta: 'Explore my work',
  secondaryCta: 'Meet me after hours',
  interactionHint: 'Select a garment to discover the work behind it.',
  collectionHeading: 'Six pieces. Real business impact.',
  collectionDescription:
    'A collection of the problems I’ve worked on, the decisions I’ve contributed to and the results we’ve achieved.',
};

/**
 * Optional public contact & résumé configuration.
 * Keep private details null until explicitly approved for public deployment.
 */
export const CONTACT_CONFIG: {
  linkedinUrl: string;
  email: string | null;
  phone: string | null;
  approvedResumeUrl: string | null;
} = {
  linkedinUrl: 'https://www.linkedin.com/in/purohitshivam98',
  email: null,
  phone: null,
  approvedResumeUrl: null,
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'trunks',
    index: '01',
    garmentName: 'The Revenue Trunk',
    shortLabel: 'Revenue',
    objectLabel: 'Charcoal trunks',
    competency: 'Revenue & Monetisation',
    shortMetric: '2× subscriptions',
    heroMetric: '2×',
    heroMetricCaption: 'Subscriptions alongside ₹4,300 → ₹5,400 ARPU (+25.6%)',
    headline: 'Growing revenue, not just volume.',
    attribution: 'Furlenco — Assistant Growth Manager / Category Analyst',
    period: 'Jun 2022 – Dec 2024',
    context:
      'In a subscription-led consumer business, volume alone can mask margin pressure. This work focused on pairing subscription growth with stronger revenue per customer and unlocking slow-moving inventory.',
    image: '/assets/garment-trunks.webp',
    accentColor: '#FC5400',
    composition: ['Pricing Optimisation', 'Monetisation Strategy', 'ARPU Expansion', 'Demand-Gap Diagnosis', 'Inventory Unlock'],
    challenge:
      'Scale subscriptions while improving revenue per customer and unlocking underutilised inventory.',
    contribution: {
      summary:
        'I worked on pricing and monetisation, identifying demand gaps and opportunities to improve the economics of the business.',
      points: [
        'Contributed to pricing optimisation and monetisation strategy supporting 2× subscription growth and ₹4,300 → ₹5,400 ARPU improvement.',
        'Diagnosed demand gaps and applied targeted pricing optimisation to help unlock ₹5 Cr in slow-moving inventory.',
      ],
      ownershipNote:
        'Subscription growth, ARPU improvement and the inventory unlock are distinct outcomes reported alongside wider team execution at Furlenco.',
    },
    verifiedImpact: [
      {
        value: '2×',
        label: 'Subscriptions',
        detail: 'Subscription growth reported alongside ARPU improvement at Furlenco.',
      },
      {
        value: '₹4,300 → ₹5,400',
        label: 'ARPU (+25.6%)',
        detail: 'Percentage growth calculated directly from the two reported values.',
      },
      {
        value: '₹5 Cr',
        label: 'Slow-moving inventory unlocked',
        detail: 'Distinct supporting result through demand-gap diagnosis and pricing optimisation.',
      },
    ],
    chartType: 'arpu-slope',
    damenschHypothesis: {
      title: 'Pricing, bundles & premium assortment',
      summary:
        'I would explore pricing, bundles and the premium assortment to identify opportunities to grow revenue per customer while protecting margins and brand positioning.',
      points: [
        'Evaluate curated multi-pack and bundle pricing tuned to contribution margin per order rather than blanket discounting.',
        'Test premium fabric mix and first-order average order value while monitoring conversion and returns.',
      ],
      caveat: 'Prospective application based on transferable experience, not current DaMENSCH performance data.',
    },
    relatedIds: ['briefs', 'socks'],
  },
  {
    id: 'briefs',
    index: '02',
    garmentName: 'The Conversion Boxer Brief',
    shortLabel: 'Conversion',
    objectLabel: 'Sand boxer briefs',
    competency: 'Conversion & Customer Experience',
    shortMetric: '7% → 15% CVR',
    heroMetric: '7% → 15%',
    heroMetricCaption: 'Inside-sales conversion (+8 percentage points)',
    headline: 'Making customer intent count.',
    attribution: 'Furlenco — Assistant Growth Manager / Category Analyst',
    period: 'Jun 2022 – Dec 2024',
    context:
      'Improving conversion is often the highest-leverage complement to acquisition spend. This work combined restructuring inside-sales execution with collaborative improvements across the broader customer journey.',
    image: '/assets/garment-briefs.webp',
    accentColor: '#000000',
    composition: ['Workflow Restructuring', 'Team Leadership (4)', 'Conversion Optimisation', 'Journey Redesign', 'Feature Prioritisation'],
    challenge:
      'Improve conversion by removing friction from sales workflows and the customer journey.',
    contribution: {
      summary:
        'I led a four-member team, restructured the sales workflow and collaborated with Product and Engineering on improvements to the customer journey and product features.',
      ownershipNote:
        'Direct team leadership covered the four-member inside-sales effort; end-to-end journey redesign was collaborative work alongside Product and Engineering.',
    },
    verifiedImpact: [
      {
        value: '7% → 15%',
        label: 'Inside-sales conversion',
        detail: 'Following sales workflow restructuring at Furlenco.',
      },
      {
        value: '+8 pp',
        label: 'Percentage point lift',
        detail: 'Delivered while leading a four-member inside-sales team.',
      },
    ],
    chartType: 'cvr-funnel',
    damenschHypothesis: {
      title: 'Discovery, fit confidence & purchase journey',
      summary:
        'I would look for friction in product discovery, size and fit confidence, and the purchase journey — testing ways to improve conversion while monitoring returns.',
      points: [
        'Review cohort drop-off across discovery, cart and checkout before prioritising changes.',
        'Test clearer size, fit and fabric guidance while tracking downstream fit-related returns and exchanges.',
      ],
      caveat: 'Prospective application based on transferable experience, not current DaMENSCH performance data.',
    },
    relatedIds: ['trunks', 'vest'],
  },
  {
    id: 'vest',
    index: '03',
    garmentName: 'The Transformation Vest',
    shortLabel: 'Turnaround',
    objectLabel: 'Olive compression vest',
    competency: 'Business Transformation',
    shortMetric: '50 → 800 subscriptions',
    heroMetric: '50 → 800',
    heroMetricCaption: 'UNLMTD subscriptions · Annual Spotlight Award',
    headline: 'Reviving a business, one lever at a time.',
    attribution: 'Furlenco / UNLMTD — Assistant Growth Manager / Category Analyst',
    period: 'Jun 2022 – Dec 2024',
    context:
      'Turnarounds rarely come from one isolated function. Reviving UNLMTD required connecting demand, customer experience, inventory availability and sales into one operating rhythm.',
    image: '/assets/garment-vest.webp',
    accentColor: '#FC5400',
    composition: ['Cross-Functional Execution', 'Business Turnaround', 'Operating Cadence', 'Product–Marketing–Supply Alignment', 'Stakeholder Alignment'],
    challenge:
      'Improve the performance of UNLMTD by addressing demand, customer experience, inventory and sales together.',
    contribution: {
      summary:
        'I coordinated across Product, Marketing and Supply, using regular performance reviews to align teams on the actions that mattered most.',
      ownershipNote:
        'Scale achieved through cross-functional execution across Product, Marketing and Supply; individually recognised with Furlenco’s Annual Spotlight Award for reviving UNLMTD.',
    },
    verifiedImpact: [
      {
        value: '50 → 800',
        label: 'Subscriptions',
        detail: 'Reported scale on Furlenco’s UNLMTD subscription business.',
      },
      {
        value: 'Annual Spotlight',
        label: 'Award recognition',
        detail: 'Recognised at Furlenco for reviving the UNLMTD subscription business.',
      },
    ],
    chartType: 'unlmtd-scale',
    damenschHypothesis: {
      title: 'Shared KPIs & cross-functional rhythm',
      summary:
        'I would bring a similar operating approach to cross-functional growth priorities: shared KPIs, clear ownership and a regular cadence for reviewing progress.',
      points: [
        'Align brand storytelling, growth campaigns, merchandising and stock availability around one shared calendar.',
        'Anchor weekly reviews around shared outcomes and clear next owners rather than siloed updates.',
      ],
      caveat: 'Prospective application based on transferable experience, not current DaMENSCH performance data.',
    },
    relatedIds: ['boxers', 'tee'],
  },
  {
    id: 'boxers',
    index: '04',
    garmentName: 'The Strategy Boxer',
    shortLabel: 'Strategy',
    objectLabel: 'Navy boxer shorts',
    competency: 'Strategy & Operations',
    shortMetric: '7–10% G2N improvement',
    heroMetric: '7–10%',
    heroMetricCaption: 'G2N improvement (Rapido) · 80% delivery cost reduction (Yocket)',
    headline: 'Solving business problems from the ground up.',
    attribution: 'Rapido (Mumbai) & Yocket',
    period: 'Feb 2025 – Jan 2026',
    context:
      'Two distinct operating environments — auto supply in Mumbai at Rapido, and category operations at Yocket — both rooted in diagnosing problems directly with the people on the ground.',
    image: '/assets/garment-boxers.webp',
    accentColor: '#251000',
    composition: ['Unit Economics (G2N)', 'Incentive Design', 'Root-Cause Analysis', 'Process Optimisation', 'Field Interviews'],
    challenge:
      'Diagnose unit-economics leaks and operational friction directly with frontline captains at Rapido and customers at Yocket.',
    contribution: {
      summary:
        'Paired structured field interviews with earnings and workflow analysis to turn on-ground insight into measurable operational improvements.',
      points: [
        'Rapido: I used captain interviews and earnings analysis to understand gaps in the captain experience and contribute to the Minimum Guarantee strategy.',
        'Yocket: I used customer feedback to help simplify the delivery workflow and improve its efficiency.',
      ],
      ownershipNote:
        'Results for Rapido and Yocket are presented separately below, scoped strictly to each role and tenure.',
    },
    verifiedImpact: [
      {
        value: '7–10%',
        label: 'G2N improvement · Rapido',
        detail: 'Gross-to-Net improvement via captain earnings-gap diagnosis and Minimum Guarantee strategy.',
      },
      {
        value: '80%',
        label: 'Delivery cost reduction · Yocket',
        detail: 'Achieved through delivery process and workflow optimisation.',
      },
    ],
    chartType: 'dual-company',
    dualCompanies: [
      {
        company: 'Rapido',
        role: 'City Manager (Supply Side – Auto)',
        period: 'Jul 2025 – Jan 2026',
        location: 'Mumbai',
        summary:
          'I used captain interviews and earnings analysis to understand gaps in the captain experience and contribute to the Minimum Guarantee strategy.',
        metrics: [
          { value: '7–10%', label: 'G2N improvement', note: 'Gross-to-Net via Minimum Guarantee strategy' },
          { value: '8%', label: 'Increase in active captains' },
          { value: '60%', label: 'Dormant captain participation', note: 'In targeted reactivation' },
          { value: '50+', label: 'Captain interviews' },
        ],
        qualitativeContext: [
          'Diagnosed captain earnings gaps through on-ground conversations with 50+ captains in Mumbai.',
          'Contributed to a Minimum Guarantee strategy aimed at earnings stability and Gross-to-Net economics, alongside targeted reactivation of dormant captains.',
        ],
      },
      {
        company: 'Yocket',
        role: 'Category Manager',
        period: 'Feb 2025 – Jul 2025',
        summary:
          'I used customer feedback to help simplify the delivery workflow and improve its efficiency.',
        metrics: [
          { value: '80%', label: 'Delivery cost reduction' },
          { value: '4.4 / 5', label: 'Partner ratings' },
          { value: '100+', label: 'Customers spoken with' },
        ],
        qualitativeContext: [
          'Spoke directly with 100+ customers to identify workflow bottlenecks affecting delivery cost and service quality.',
          'Simplified operational processes while sustaining partner ratings at 4.4/5.',
        ],
      },
    ],
    damenschHypothesis: {
      title: 'Customer research meets channel economics',
      summary:
        'I would combine customer research with channel economics to identify the right problems to solve before committing resources to a solution.',
      points: [
        'Pair cohort-level economics across channels, discounting, returns and retention with direct customer conversations.',
        'Prioritise interventions by incremental net contribution and operational feasibility.',
      ],
      caveat: 'Prospective application based on transferable experience, not current DaMENSCH performance data.',
    },
    relatedIds: ['vest', 'socks'],
  },
  {
    id: 'tee',
    index: '05',
    garmentName: 'The Brand Tee',
    shortLabel: 'Brand',
    objectLabel: 'Taupe t-shirt',
    competency: 'Brand, GTM & Creativity',
    shortMetric: '₹80 L monthly revenue',
    heroMetric: '₹80 L',
    heroMetricCaption: 'Monthly revenue at Furlenco Store · 150 partnership & GTM subscriptions',
    headline: 'Where commercial thinking meets creativity.',
    attribution: 'Furlenco — Assistant Growth Manager / Category Analyst',
    period: 'Jun 2022 – Dec 2024',
    context:
      'For a product-first consumer brand, creativity is how customers grasp why a product feels different before they ever touch it. This piece pairs commercial GTM execution at Furlenco Store with original creative work.',
    image: '/assets/garment-tee.webp',
    accentColor: '#FC5400',
    composition: ['Merchandising Strategy', 'GTM Execution', 'Partnerships', 'Customer Acquisition', 'Creative Direction'],
    challenge:
      'Grow Furlenco Store by connecting product positioning and merchandising with cohesive go-to-market execution and new acquisition channels.',
    contribution: {
      summary:
        'At Furlenco Store, I worked across merchandising, go-to-market initiatives and partnerships — connecting how products were positioned with how the business performed.',
      ownershipNote:
        'Commercial outcomes reflect cross-team GTM execution at Furlenco Store; the store revenue milestone and partnership-led subscriptions are reported as separate initiatives.',
    },
    verifiedImpact: [
      {
        value: '₹80 L',
        label: 'Monthly revenue',
        detail: 'Helped grow Furlenco Store to ₹80 L monthly revenue through merchandising and cross-team GTM execution.',
      },
      {
        value: '150',
        label: 'Subscriptions generated',
        detail: 'Through partnership development, GTM and customer acquisition initiatives (separate from the store revenue metric).',
      },
    ],
    chartType: 'creative-gtm',
    damenschHypothesis: {
      title: 'Product-first storytelling & creator experiments',
      summary:
        'I would explore product-first storytelling and creator-led experiments, connecting creative choices to measurable commercial outcomes.',
      points: [
        'Test creator and merchandising concepts anchored in tangible product benefits alongside clean controls.',
        'Measure incremental new-customer contribution alongside reach and brand consistency.',
      ],
      caveat: 'Prospective application based on transferable experience, not current DaMENSCH performance data.',
    },
    relatedIds: ['vest', 'trunks'],
  },
  {
    id: 'socks',
    index: '06',
    garmentName: 'The Insight Socks',
    shortLabel: 'Analytics',
    objectLabel: 'Cream & charcoal socks',
    competency: 'Analytics & Insights',
    shortMetric: '90% asset utilisation',
    heroMetric: '90%',
    heroMetricCaption: 'Asset utilisation across ₹20 Cr in assets · 17+ cities · ~12% yield uplift',
    headline: 'Turning data into better decisions.',
    attribution: 'Furlenco — Assistant Growth Manager / Category Analyst',
    period: 'Jun 2022 – Dec 2024',
    context:
      'Socks are rarely the loudest part of an outfit, yet they carry every step. Analytics plays the same foundational role: giving teams one reliable picture so they can spend time deciding rather than reconciling.',
    image: '/assets/garment-socks.webp',
    accentColor: '#000000',
    composition: ['Advanced Excel', 'Looker Studio', 'MoEngage', 'Demand Planning (17+ Cities)', 'KPI Architecture', 'Business Reviews'],
    challenge:
      'Build reliable visibility into demand, inventory and business performance across multiple cities.',
    contribution: {
      summary:
        'I automated dashboards and KPI reviews, worked on demand and inventory planning, and identified merchandising opportunities.',
      points: [
        'Supported demand planning across 17+ cities, with 90% utilisation across ₹20 Cr in assets.',
        'Identified merchandising opportunities contributing to a ~12% category yield uplift.',
        'Built automated KPI dashboards and structured reviews using Advanced Excel, Looker Studio and MoEngage.',
      ],
    },
    verifiedImpact: [
      {
        value: '90%',
        label: 'Asset utilisation',
        detail: 'Across ₹20 Cr in assets at Furlenco.',
      },
      {
        value: '17+ cities',
        label: 'Multi-city footprint',
        detail: 'Demand and inventory planning visibility.',
      },
      {
        value: '~12%',
        label: 'Yield uplift',
        detail: 'Category yield uplift through merchandising performance analysis.',
      },
    ],
    chartType: 'kpi-tree',
    damenschHypothesis: {
      title: 'One shared view of the business',
      summary:
        'I would work towards a shared view of acquisition, conversion, retention, margins and inventory — so teams can make better decisions with the same understanding of the business.',
      points: [
        'Align on single definitions for core metrics across Brand, Growth, Merchandising and Operations before adding dashboards.',
        'Centre weekly reviews on exceptions, active experiments and decisions required.',
      ],
      caveat: 'Prospective application based on transferable experience, not current DaMENSCH performance data.',
    },
    relatedIds: ['trunks', 'boxers'],
  },
];

export const NINETY_DAY_META = {
  headline: 'My first 90 days at DaMENSCH.',
  intro: 'Understand the business. Identify the right bets. Scale what works.',
  closing: 'Listen with curiosity. Execute with discipline. Scale with conviction.',
  note: 'A proposed approach, to be refined after understanding DaMENSCH’s business priorities and data.',
};

export const NINETY_DAY_PLAN: NinetyDayPhase[] = [
  {
    id: 'understand',
    range: 'Days 1–30',
    title: 'Understand',
    summary: 'Understand the business, customers and economics before proposing changes.',
    focusAreas: [
      'Understand the brand, customers and product portfolio.',
      'Review channel economics, conversion, retention and inventory.',
      'Align with cross-functional teams on shared KPIs and priorities.',
    ],
    deliverables: ['Business diagnostic and prioritised growth opportunities.'],
  },
  {
    id: 'experiment',
    range: 'Days 31–60',
    title: 'Experiment',
    summary: 'Prioritise the sharpest bets, assign clear ownership and run disciplined tests.',
    focusAreas: [
      'Prioritise high-impact growth hypotheses.',
      'Establish owners, success metrics and guardrails.',
      'Run controlled experiments and document what we learn.',
    ],
    deliverables: ['Prioritised experiment pipeline and performance tracker.'],
  },
  {
    id: 'scale',
    range: 'Days 61–90',
    title: 'Scale',
    summary: 'Back what proves incremental impact, stop what doesn’t and lock in the rhythm.',
    focusAreas: [
      'Review incremental impact and commercial viability.',
      'Scale validated initiatives and discontinue those that do not work.',
      'Establish a recurring leadership review and execution rhythm.',
    ],
    deliverables: ['Growth roadmap and operating framework.'],
  },
];

export const ABOUT_DATA = {
  name: 'Shivam Purohit',
  headline: 'An analytical thinker with a creative instinct.',
  education: 'Masters’ Union — PGP in Technology and Business Management (2026–present)',
  experienceHeadline: '4+ years across growth, strategy, category management and operations',
  bioParagraphs: [
    'I’m currently pursuing my PGP in Technology and Business Management at Masters’ Union. Over the last four years, I’ve worked across growth, strategy, category management and operations.',
    'My experiences at Furlenco, Rapido, Yocket and FrontRow have taught me to combine data, customer understanding and cross-functional execution to solve real business problems.',
    'I enjoy understanding why things work, questioning why they don’t, and finding better ways to build them. Beyond work, I’m drawn to storytelling, design, photography and creating memorable experiences.',
  ],
  interests: ['Basketball', 'Storytelling', 'Photography', 'Creative experimentation'],
  timeline: [
    {
      role: 'City Manager (Supply Side – Auto)',
      company: 'Rapido',
      period: 'Jul 2025 – Jan 2026',
      location: 'Mumbai',
      highlights: [
        'Improved Gross-to-Net by 7–10% via captain earnings-gap diagnosis and Minimum Guarantee strategy.',
        '8% increase in active captains; 60% dormant captain participation in targeted reactivation; 50+ captain interviews.',
      ],
    },
    {
      role: 'Category Manager',
      company: 'Yocket',
      period: 'Feb 2025 – Jul 2025',
      highlights: [
        '80% delivery cost reduction from process and workflow optimisation.',
        'Partner ratings reached 4.4/5; insights gathered from 100+ customers.',
      ],
    },
    {
      role: 'Assistant Growth Manager / Category Analyst',
      company: 'Furlenco',
      period: 'Jun 2022 – Dec 2024',
      highlights: [
        '2× subscriptions alongside ARPU ₹4,300 → ₹5,400 (+25.6%); ₹5 Cr slow-moving inventory unlocked.',
        'Inside-sales conversion 7% → 15% (+8 pp) leading a four-member team; UNLMTD scaled 50 → 800 subscriptions (Annual Spotlight Award).',
        'Furlenco Store scaled to ₹80 L monthly revenue; 150 subscriptions via partnership development, GTM and acquisition; 90% utilisation across ₹20 Cr in assets (17+ cities); ~12% category yield uplift.',
      ],
    },
    {
      role: 'Business Development Associate',
      company: 'FrontRow',
      period: 'May 2021 – Nov 2021',
      highlights: [
        '₹1.5 L monthly revenue and 10% above monthly targets.',
        '100+ daily customer engagements.',
      ],
    },
  ],
};

export function getCaseById(id: GarmentId): CaseStudy {
  return CASE_STUDIES.find((c) => c.id === id) ?? CASE_STUDIES[0];
}
