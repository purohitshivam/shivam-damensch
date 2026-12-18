export type GarmentId = 'trunks' | 'briefs' | 'vest' | 'boxers' | 'tee' | 'socks';

export type RouteView =
  | { type: 'terrace' }
  | { type: 'case'; id: GarmentId }
  | { type: 'growth-lab' }
  | { type: 'first-90-days' }
  | { type: 'about' }
  | { type: 'collection' };

export interface CompanyRoleCard {
  company: string;
  role: string;
  period: string;
  location?: string;
  metrics: { value: string; label: string; note?: string }[];
  qualitativeContext: string[];
}

export interface CaseStudy {
  id: GarmentId;
  index: string;
  garmentName: string;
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
  composition: string[]; // editorial garment-label inspired skills list
  problemAndEvidence: string[];
  contribution: {
    summary: string;
    points: string[];
    ownershipNote: string;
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
    points: string[];
    caveat: string;
  };
  relatedIds: GarmentId[];
  relatedLabIds: string[];
}

export interface GrowthExperiment {
  id: string;
  title: string;
  theme: string;
  hypothesis: string;
  audience: string;
  testDesign: string;
  primaryKpi: string;
  guardrails: string[];
  nextAction: string;
  /** Illustrative default scores only — NOT actual DaMENSCH data */
  defaultIce: { impact: number; confidence: number; ease: number };
}

export interface NinetyDayPhase {
  id: string;
  range: string;
  title: string;
  summary: string;
  focusAreas: string[];
  deliverables: string[];
  decisionGate: string;
}

export const SITE_META = {
  projectName: 'Growth, From the Inside Out',
  candidateName: 'Shivam Purohit',
  heroHeadline: 'Great growth starts from within.',
  supportingLine:
    'I bring together strategy, analytics, execution and creativity to build businesses that grow from the inside out.',
  secondaryLine:
    'An interactive portfolio by Shivam Purohit, created for the Brand & Growth — Chief of Staff opportunity at DaMENSCH.',
  primaryCta: 'Explore the collection',
  secondaryCta: 'View case studies',
  interactionHint: 'Select a garment to explore my work.',
  footerDisclosure:
    'Independent portfolio concept created for the Brand & Growth — Chief of Staff opportunity at DaMENSCH. Not an official DaMENSCH website or e-commerce store. Garment visuals are original, unbranded illustrations.',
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
    objectLabel: 'Charcoal trunks',
    competency: 'Revenue & Monetisation',
    shortMetric: '2× subscriptions',
    heroMetric: '2×',
    heroMetricCaption: 'Subscriptions reported alongside ₹4,300 → ₹5,400 ARPU (+25.6%)',
    headline: 'Growing revenue quality through pricing discipline and demand-gap diagnosis.',
    attribution: 'Furlenco — Assistant Growth Manager / Category Analyst',
    period: 'Jun 2022 – Dec 2024',
    context:
      'In a subscription-led consumer business, volume alone can mask margin erosion. This work focused on pairing subscription expansion with stronger average revenue per user and unlocking idle capital tied up in slow-moving inventory.',
    image: '/assets/garment-trunks.webp',
    accentColor: '#252522',
    composition: ['Pricing Optimisation', 'Monetisation Strategy', 'ARPU Expansion', 'Demand-Gap Diagnosis', 'Inventory Unlock'],
    problemAndEvidence: [
      'Scaling subscriptions while lifting unit economics requires balancing entry accessibility with tier and bundle value.',
      'Reported ARPU stood at ₹4,300 prior to pricing and monetisation adjustments, rising to ₹5,400 — a 25.6% increase calculated directly from those two reported figures.',
      'Separately, slow-moving inventory represented locked capital requiring targeted demand-gap diagnosis rather than blanket discounting.',
    ],
    contribution: {
      summary: 'Worked across pricing optimisation, monetisation strategy, and demand-gap analysis.',
      points: [
        'Contributed to pricing optimisation and monetisation strategy supporting reported 2× subscription growth and ₹4,300 → ₹5,400 ARPU improvement.',
        'Diagnosed demand gaps and applied pricing optimisation to help unlock ₹5 Cr of slow-moving inventory.',
      ],
      ownershipNote:
        'Shown alongside team and business-level outcomes reported on the résumé; subscription growth, ARPU shift, and inventory unlock are presented as distinct results rather than attributing all impact to a single lever.',
    },
    verifiedImpact: [
      {
        value: '2×',
        label: 'Subscriptions',
        detail: 'Reported subscription growth alongside ARPU improvement (Furlenco).',
      },
      {
        value: '₹4,300 → ₹5,400',
        label: 'ARPU (+25.6%)',
        detail: 'Percentage growth calculated directly from the two reported values.',
      },
      {
        value: '₹5 Cr',
        label: 'Slow-moving inventory unlocked',
        detail: 'Distinct supporting result via demand-gap diagnosis and pricing optimisation.',
      },
    ],
    chartType: 'arpu-slope',
    damenschHypothesis: {
      title: 'Contribution-margin-aware pricing & bundle architecture',
      points: [
        'Evaluate curated multi-pack and bundle pricing tuned to contribution margin per order rather than headline discounting.',
        'Test premium fabric mix prominence and first-order AOV structures while monitoring return rates and conversion.',
        'Identify slower-moving colourways or sizes early and pair them intelligently into complementary kits instead of eroding brand price integrity.',
      ],
      caveat: 'Proposed hypothesis only — grounded in transferable principles, not internal DaMENSCH pricing data.',
    },
    relatedIds: ['briefs', 'socks'],
    relatedLabIds: ['innerwear-upgrade-kit', 'sku-productivity-engine'],
  },
  {
    id: 'briefs',
    index: '02',
    garmentName: 'The Conversion Boxer Brief',
    objectLabel: 'Sand boxer briefs',
    competency: 'Conversion & Customer Growth',
    shortMetric: '7% → 15% CVR',
    heroMetric: '7% → 15%',
    heroMetricCaption: 'Inside-sales conversion rate (+8 percentage points)',
    headline: 'Turning existing intent into conversion through tighter workflows and clearer journeys.',
    attribution: 'Furlenco — Assistant Growth Manager / Category Analyst',
    period: 'Jun 2022 – Dec 2024',
    context:
      'Improving conversion is often the highest-leverage complement to acquisition spend. Work spanned restructuring inside-sales execution while supporting broader end-to-end customer journey redesign.',
    image: '/assets/garment-briefs.webp',
    accentColor: '#B39B7D',
    composition: ['Workflow Restructuring', 'Team Leadership (4)', 'Conversion Optimisation', 'Journey Redesign', 'Feature Prioritisation'],
    problemAndEvidence: [
      'Inside-sales conversion was reported at a 7% baseline before workflow restructuring.',
      'Across the wider purchase path, friction in discovery and decision-making warranted end-to-end customer journey review and disciplined feature prioritisation.',
      'Note: only the verified inside-sales conversion rates (7% and 15%) are plotted below; digital funnel stage counts are intentionally omitted because no stage-level baseline is attached.',
    ],
    contribution: {
      summary: 'Led a four-member team on inside-sales workflow restructuring and supported digital journey improvements.',
      points: [
        'Restructured inside-sales workflows and led a four-member team, lifting reported conversion from 7% to 15% (+8 percentage points).',
        'Supported purchase conversion through redesign of the end-to-end customer journey and cross-functional feature prioritisation.',
      ],
      ownershipNote:
        'Direct team leadership applies to the four-member inside-sales effort; end-to-end journey redesign was collaborative support alongside product and engineering.',
    },
    verifiedImpact: [
      {
        value: '7% → 15%',
        label: 'Inside-sales CVR',
        detail: '+8 percentage points reported after workflow restructuring (Furlenco).',
      },
      {
        value: '4-member',
        label: 'Team led',
        detail: 'Managed inside-sales workflow execution and conversion discipline.',
      },
    ],
    chartType: 'cvr-funnel',
    damenschHypothesis: {
      title: 'Reducing fit & fabric uncertainty across the purchase path',
      points: [
        'Diagnose where shoppers hesitate across product/fit discovery, cart, and checkout using observed cohort drop-off before proposing redesigns.',
        'Test clearer fit and fabric guidance, sharper PDP communication of functional benefits, and segmented lifecycle nudges.',
        'Guard every conversion test against downstream fit-related returns and exchanges.',
      ],
      caveat: 'Proposed hypothesis only — does not assert specific friction points exist today without first reviewing DaMENSCH analytics.',
    },
    relatedIds: ['trunks', 'vest'],
    relatedLabIds: ['find-your-fit', 'wardrobe-replenishment'],
  },
  {
    id: 'vest',
    index: '03',
    garmentName: 'The Transformation Vest',
    objectLabel: 'Olive compression vest',
    competency: 'Business Transformation',
    shortMetric: '50 → 800 subscriptions',
    heroMetric: '50 → 800',
    heroMetricCaption: 'Subscriptions scaled on UNLMTD · Annual Spotlight Award',
    headline: 'Reviving a subscription line by aligning product, marketing, and supply around one rhythm.',
    attribution: 'Furlenco / UNLMTD — Assistant Growth Manager / Category Analyst',
    period: 'Jun 2022 – Dec 2024',
    context:
      'Turnarounds rarely come from one isolated function. Reviving the UNLMTD subscription business required connecting product readiness, marketing demand, and supply availability into a single operating loop.',
    image: '/assets/garment-vest.webp',
    accentColor: '#515C43',
    composition: ['Cross-Functional Execution', 'Business Turnaround', 'Operating Cadence', 'Product–Marketing–Supply Alignment', 'Stakeholder Alignment'],
    problemAndEvidence: [
      'UNLMTD stood at a reported 50 subscriptions prior to the revival effort.',
      'Scaling the line required coordinated execution across Product, Marketing, and Supply rather than pushing demand into mismatched inventory or product gaps.',
      'Reported figure reflects total subscriptions scaled from 50 to 800 (no monthly cadence or sub-period is assigned without separate confirmation).',
    ],
    contribution: {
      summary: 'Drove cross-functional execution across Product, Marketing, and Supply to help revive UNLMTD.',
      points: [
        'Coordinated execution across Product, Marketing, and Supply as reported subscriptions scaled from 50 to 800.',
        'Recognised with Furlenco’s annual spotlight award for reviving the UNLMTD subscription business.',
      ],
      ownershipNote:
        'Outcome achieved through cross-functional execution with Product, Marketing, and Supply partners; recognised individually with the annual spotlight award.',
    },
    verifiedImpact: [
      {
        value: '50 → 800',
        label: 'UNLMTD subscriptions',
        detail: 'Reported scale achieved via cross-functional execution (Furlenco / UNLMTD).',
      },
      {
        value: 'Spotlight Award',
        label: 'Annual recognition',
        detail: 'Furlenco annual spotlight award for reviving the UNLMTD subscription business.',
      },
    ],
    chartType: 'unlmtd-scale',
    damenschHypothesis: {
      title: 'Shared KPI ownership across brand, growth, merchandising & ops',
      points: [
        'Act as the connective tissue ensuring brand storytelling, growth campaigns, merchandising assortment, and stock availability run on the same calendar.',
        'Anchor weekly operating reviews around a small set of shared metrics (revenue, net contribution, stock cover, repeat rate) rather than siloed channel decks.',
        'Use structured post-mortems and pre-launch readiness checks so launches don’t outpace inventory or PDP clarity.',
      ],
      caveat: 'Proposed working model — reflects Chief of Staff operating approach, not an assumption about existing DaMENSCH structure.',
    },
    relatedIds: ['boxers', 'tee'],
    relatedLabIds: ['everyday-wardrobe', 'sku-productivity-engine'],
  },
  {
    id: 'boxers',
    index: '04',
    garmentName: 'The Strategy Boxer',
    objectLabel: 'Navy boxer shorts',
    competency: 'Strategy & Operations',
    shortMetric: '7–10% G2N improvement',
    heroMetric: '7–10%',
    heroMetricCaption: 'Gross-to-Net improvement (Rapido) · 80% delivery cost reduction (Yocket)',
    headline: 'Solving marketplace economics from the ground up with structured field insight.',
    attribution: 'Rapido (Mumbai) & Yocket',
    period: 'Feb 2025 – Jan 2026',
    context:
      'Two distinct operating environments — hyperlocal auto supply in Mumbai at Rapido, and category operations at Yocket — both rooted in diagnosing unit-economics leaks directly alongside the people on the ground.',
    image: '/assets/garment-boxers.webp',
    accentColor: '#283A4B',
    composition: ['Unit Economics (G2N)', 'Incentive Design', 'Root-Cause Analysis', 'Process Optimisation', 'Qualitative Field Interviews'],
    problemAndEvidence: [
      'At Rapido (Mumbai), improving Gross-to-Net required understanding why captains faced earnings gaps and why dormant supply stayed inactive.',
      'At Yocket, rising delivery costs and partner experience called for workflow simplification grounded in direct customer feedback.',
      'Both roles are presented strictly separately below to avoid conflating metrics or implying shared causal chains across companies.',
    ],
    contribution: {
      summary: 'Combined structured interviews with frontline operators/customers and targeted economic & workflow interventions.',
      points: [
        'Rapido: Diagnosed captain earnings gaps and designed a Minimum Guarantee strategy; spoke with 50+ captains to inform reactivation and supply actions.',
        'Yocket: Optimised delivery processes and workflows informed by insights from 100+ customers.',
      ],
      ownershipNote:
        'Each company’s results are scoped strictly to its respective tenure and role, with wording faithful to the résumé and no extrapolated absolute baselines.',
    },
    verifiedImpact: [
      {
        value: '7–10%',
        label: 'Gross-to-Net improvement',
        detail: 'Rapido — via captain earnings-gap diagnosis and Minimum Guarantee strategy.',
      },
      {
        value: '80%',
        label: 'Delivery cost reduction',
        detail: 'Yocket — reported via process and workflow optimisation.',
      },
      {
        value: '150+',
        label: 'Combined interviews',
        detail: '50+ captain interviews (Rapido) and 100+ customer interviews (Yocket).',
      },
    ],
    chartType: 'dual-company',
    dualCompanies: [
      {
        company: 'Rapido',
        role: 'City Manager (Supply Side – Auto)',
        period: 'Jul 2025 – Jan 2026',
        location: 'Mumbai',
        metrics: [
          { value: '7–10%', label: 'Gross-to-Net improvement', note: 'Via Minimum Guarantee strategy; no absolute baseline claimed' },
          { value: '8%', label: 'Active captains increase' },
          { value: '60%', label: 'Dormant captain participation', note: 'In targeted reactivation' },
          { value: '50+', label: 'Captain interviews', note: 'Primary qualitative research' },
        ],
        qualitativeContext: [
          'Diagnosed captain earnings gaps through on-ground feedback from 50+ captains in Mumbai.',
          'Designed a Minimum Guarantee strategy aligned to earnings stability and Gross-to-Net economics.',
        ],
      },
      {
        company: 'Yocket',
        role: 'Category Manager',
        period: 'Feb 2025 – Jul 2025',
        metrics: [
          { value: '80%', label: 'Delivery cost reduction', note: 'From process & workflow optimisation' },
          { value: '4.4 / 5', label: 'Partner ratings reached' },
          { value: '100+', label: 'Customer interviews', note: 'Primary qualitative insights' },
        ],
        qualitativeContext: [
          'Spoke directly with 100+ customers to pinpoint workflow bottlenecks affecting delivery cost and service quality.',
          'Streamlined operational processes while maintaining partner ratings at 4.4/5.',
        ],
      },
    ],
    damenschHypothesis: {
      title: 'Root-cause channel economics reviews backed by customer voice',
      points: [
        'Run structured root-cause reviews across channel economics, discounting, returns, and retention with clear single-threaded owners.',
        'Pair quantitative cohort cuts with regular qualitative customer interviews to separate perception gaps from product or fulfilment issues.',
        'Prioritise interventions by incremental net contribution and operational feasibility rather than loudest symptom.',
      ],
      caveat: 'Proposed hypothesis only — no claims regarding current DaMENSCH channel economics or operations.',
    },
    relatedIds: ['vest', 'socks'],
    relatedLabIds: ['sku-productivity-engine', 'wardrobe-replenishment'],
  },
  {
    id: 'tee',
    index: '05',
    garmentName: 'The Brand Tee',
    objectLabel: 'Taupe t-shirt',
    competency: 'Brand, GTM & Creativity',
    shortMetric: '₹80L monthly revenue',
    heroMetric: '₹80L',
    heroMetricCaption: 'Monthly revenue scaled on Furlenco Store · 150 partnership subscriptions',
    headline: 'Pairing commercial GTM rigour with tactile, memorable brand storytelling.',
    attribution: 'Furlenco — Assistant Growth Manager / Category Analyst',
    period: 'Jun 2022 – Dec 2024',
    context:
      'For a product-first consumer brand, creativity is not decoration — it is how customers grasp why a product feels different before they ever touch it. This thread pairs commercial GTM execution at Furlenco with original creative concept work.',
    image: '/assets/garment-tee.webp',
    accentColor: '#8B715C',
    composition: ['Merchandising Strategy', 'GTM Execution', 'Partnerships', 'Customer Acquisition', 'Creative Direction'],
    problemAndEvidence: [
      'Growing Furlenco Store required cohesive merchandising strategy and cross-team go-to-market execution rather than isolated listing updates.',
      'Partnership channels offered an additional acquisition path requiring tailored GTM coordination.',
    ],
    contribution: {
      summary: 'Contributed to merchandising strategy, cross-team GTM execution, and partnership-led acquisition.',
      points: [
        'Helped scale Furlenco Store to ₹80 lakh monthly revenue through merchandising strategy and cross-team GTM execution.',
        'Generated 150 subscriptions through partnership development, GTM, and customer acquisition initiatives.',
      ],
      ownershipNote:
        'Commercial outcomes reflect cross-team GTM execution at Furlenco. The creative showcase below features only this live, verifiable portfolio artifact — no placeholder screenshots or unverified traction.',
    },
    verifiedImpact: [
      {
        value: '₹80L',
        label: 'Monthly revenue',
        detail: 'Furlenco Store, via merchandising strategy and cross-team GTM execution.',
      },
      {
        value: '150',
        label: 'Subscriptions generated',
        detail: 'Via partnership development, GTM, and customer acquisition initiatives.',
      },
    ],
    chartType: 'creative-gtm',
    damenschHypothesis: {
      title: 'Benefit-led creator & merchandising storytelling with measurable conversion',
      points: [
        'Develop creator and merchandising hypotheses that demonstrate tangible product benefits (comfort, breathability, durability) rather than generic lifestyle scripts.',
        'Pair every creative bet with clean control comparisons and track incremental new-customer contribution, not vanity reach alone.',
        'Keep visual editorial restraint consistent across paid, PDP, and lifecycle touchpoints.',
      ],
      caveat: 'Proposed hypothesis only — no unverified product claims or assumed uplift.',
    },
    relatedIds: ['vest', 'trunks'],
    relatedLabIds: ['comfort-test', 'everyday-wardrobe'],
  },
  {
    id: 'socks',
    index: '06',
    garmentName: 'The Insight Socks',
    objectLabel: 'Cream & charcoal socks',
    competency: 'Analytics & Business Intelligence',
    shortMetric: '90% asset utilisation',
    heroMetric: '90%',
    heroMetricCaption: 'Utilisation across ₹20 Cr assets · 17+ cities · ~12% category yield uptick',
    headline: 'Building clear, automated visibility so teams spend time deciding — not reconciling.',
    attribution: 'Furlenco — Assistant Growth Manager / Category Analyst',
    period: 'Jun 2022 – Dec 2024',
    context:
      'Socks are rarely the loudest part of an outfit, yet they carry every step. Analytics plays the same quiet foundational role: turning scattered operational tables into reliable decision loops.',
    image: '/assets/garment-socks.webp',
    accentColor: '#6C6458',
    composition: ['Advanced Excel', 'Looker Studio', 'MoEngage', 'Demand Planning (17+ Cities)', 'KPI Architecture', 'Business Reviews'],
    problemAndEvidence: [
      'Managing ₹20 Cr of assets across 17+ cities requires dependable demand planning and timely utilisation tracking.',
      'Manual reporting slows business reviews and fragments definitions across growth, merchandising, and supply teams.',
    ],
    contribution: {
      summary: 'Built automated KPI visibility, ran merchandising performance analysis, and supported multi-city demand planning.',
      points: [
        'Supported demand planning across 17+ cities, with reported 90% utilisation across ₹20 Cr in assets.',
        'Drove an approximate ~12% category yield uptick through merchandising performance analysis.',
        'Automated KPI visibility dashboards and structured recurring business reviews using Advanced Excel, Looker Studio, and MoEngage.',
      ],
      ownershipNote:
        'Only verified summary metrics (90%, ₹20 Cr, 17+ cities, ~12%) are visualised; the KPI tree is a conceptual driver map with no fabricated historical time series.',
    },
    verifiedImpact: [
      {
        value: '90%',
        label: 'Asset utilisation',
        detail: 'Reported across ₹20 Cr assets (Furlenco).',
      },
      {
        value: '17+ cities',
        label: 'Demand planning footprint',
        detail: 'Multi-city inventory and demand visibility.',
      },
      {
        value: '~12%',
        label: 'Category yield uptick',
        detail: 'Through merchandising performance analysis.',
      },
    ],
    chartType: 'kpi-tree',
    damenschHypothesis: {
      title: 'One coherent KPI spine from acquisition to net contribution & stock',
      points: [
        'Build a lightweight, trusted reporting layer connecting revenue, net contribution, acquisition efficiency, conversion, retention, and stock health.',
        'Agree on one definition per metric across Brand, Growth, Merchandising, and Ops before building new dashboards.',
        'Anchor weekly reviews around exceptions, active experiments, and decisions needed rather than passive metric readouts.',
      ],
      caveat: 'Proposed hypothesis only — adapted after auditing DaMENSCH’s existing data stack and reporting cadence.',
    },
    relatedIds: ['trunks', 'boxers'],
    relatedLabIds: ['sku-productivity-engine', 'wardrobe-replenishment'],
  },
];

export const GROWTH_EXPERIMENTS: GrowthExperiment[] = [
  {
    id: 'innerwear-upgrade-kit',
    title: 'The Innerwear Upgrade Kit',
    theme: 'Pricing & AOV',
    hypothesis:
      'Offering a curated complementary multi-pack to eligible first-time shoppers increases first-order value and incremental contribution without relying on steep site-wide discounts.',
    audience: 'Eligible first-time shoppers browsing core innerwear categories.',
    testDesign: 'Controlled A/B test comparing curated complementary multi-pack framing against the existing shopping experience.',
    primaryKpi: 'Average Order Value (AOV)',
    guardrails: ['Contribution margin per order', 'Checkout conversion rate', 'Return & exchange rate'],
    nextAction: 'Evaluate incremental contribution per visitor — not AOV alone — before expanding pack configurations.',
    defaultIce: { impact: 4, confidence: 4, ease: 4 },
  },
  {
    id: 'wardrobe-replenishment',
    title: 'The Wardrobe Replenishment Engine',
    theme: 'Retention & Lifecycle',
    hypothesis:
      'Timely, cohort-aware replenishment reminders sent to consented customers improve repeat purchase rates at lower discount dependence than generic promotional blasts.',
    audience: 'Consented past buyers segmented by product category and time since prior order.',
    testDesign: 'Test replenishment timing and messaging variants against a persistent holdout group.',
    primaryKpi: 'Repeat purchase rate',
    guardrails: ['Unsubscribe / opt-out rate', 'Net contribution per cohort', 'Discount dependence'],
    nextAction: 'Compare incremental repeat orders vs holdout and tune send windows by core SKU.',
    defaultIce: { impact: 5, confidence: 4, ease: 3 },
  },
  {
    id: 'find-your-fit',
    title: 'Find Your Fit',
    theme: 'Conversion & Discovery',
    hypothesis:
      'Concise fit and fabric guidance — or a short recommendation quiz — helps undecided shoppers choose confidently and lifts purchase conversion without raising sizing returns.',
    audience: 'New and returning visitors landing on high-intent innerwear or essentials discovery pages.',
    testDesign: 'A/B test fit/fabric guidance module or brief recommendation flow against the current discovery experience.',
    primaryKpi: 'Purchase conversion rate (CVR)',
    guardrails: ['Fit-related returns & exchanges', 'Quiz / flow abandonment', 'Time-to-purchase'],
    nextAction: 'Audit drop-off per question and verify return-rate stability across a full return window.',
    defaultIce: { impact: 4, confidence: 3, ease: 3 },
  },
  {
    id: 'comfort-test',
    title: 'The Comfort Test',
    theme: 'Brand & Acquisition',
    hypothesis:
      'Creator-led functional benefit demonstrations outperform standard creative controls on incremental new-customer efficiency while staying aligned with brand tone.',
    audience: 'Prospecting audiences matching target modern urban menswear cohorts.',
    testDesign: 'Controlled creative test pairing functional-benefit creator demos against a standard creative control.',
    primaryKpi: 'Incremental CAC / incremental new-customer contribution',
    guardrails: ['Brand consistency review', 'Qualified reach & engagement', 'First-order return rate'],
    nextAction: 'Scale winning demonstration angles only if they pass both brand review and incremental efficiency checks (no unverified product claims).',
    defaultIce: { impact: 4, confidence: 3, ease: 4 },
  },
  {
    id: 'everyday-wardrobe',
    title: 'The Everyday Wardrobe',
    theme: 'Cross-Category Growth',
    hypothesis:
      'Surfacing relevant outerwear discovery to satisfied, eligible innerwear customers drives cross-category adoption and deepens customer lifetime value.',
    audience: 'Eligible existing innerwear customers with no prior outerwear purchase.',
    testDesign: 'Targeted post-purchase or lifecycle cross-sell experiment vs no-cross-sell / standard control.',
    primaryKpi: 'Cross-category adoption rate',
    guardrails: ['Incremental net contribution', 'Core category repeat purchase', 'Message fatigue'],
    nextAction: 'Identify which innerwear entry cohorts respond best to outerwear adjacencies before broad rollout.',
    defaultIce: { impact: 4, confidence: 4, ease: 4 },
  },
  {
    id: 'sku-productivity-engine',
    title: 'SKU Productivity Engine',
    theme: 'Merchandising & Inventory',
    hypothesis:
      'Evaluating SKUs jointly on contribution, sell-through, and in-stock rate surfaces targeted assortment and merchandising shifts that lift gross margin return on inventory.',
    audience: 'Active catalogue SKUs evaluated across merchandising, pricing, and replenishment planning.',
    testDesign: 'Diagnostic segmentation followed by controlled assortment, visibility, or merchandising changes where evidence justifies.',
    primaryKpi: 'GMROI (Gross Margin Return on Inventory Invested)',
    guardrails: ['Core SKU in-stock availability', 'Total contribution margin', 'Customer discovery breadth'],
    nextAction: 'Build a lightweight quarterly SKU review separating hero growers, margin contributors, and slow movers.',
    defaultIce: { impact: 5, confidence: 4, ease: 2 },
  },
];

export const NINETY_DAY_PLAN: NinetyDayPhase[] = [
  {
    id: 'diagnose',
    range: 'Days 1–30',
    title: 'Diagnose',
    summary:
      'Listen first, map the numbers, and align on one shared definition of truth before proposing changes.',
    focusAreas: [
      'Understand DaMENSCH’s brand thesis, product architecture, and positioning nuances with leadership and category owners.',
      'Audit customer cohorts, channel economics, conversion journeys, SKU/return performance, and currently running experiments.',
      'Meet cross-functional owners across Brand, Growth, Product, Merchandising, and Operations to identify friction and open decisions.',
      'Align on baseline KPI definitions and one clean weekly operating review format.',
    ],
    deliverables: ['Diagnostic readout & key hypotheses memo', 'Shared baseline KPI dictionary & map', 'Single weekly operating review cadence'],
    decisionGate: 'Leadership agreement on the top 2–3 bottlenecks worth testing first.',
  },
  {
    id: 'experiment',
    range: 'Days 31–60',
    title: 'Experiment',
    summary:
      'Turn evidence into a focused shortlist of disciplined, guardrail-protected tests with clear owners.',
    focusAreas: [
      'Select a tight shortlist of high-leverage hypotheses backed by Days 1–30 evidence (avoiding parallel test noise).',
      'Assign a single owner, timeline, primary KPI, and explicit guardrails to every test.',
      'Design experiments with clean control groups or holdouts wherever operationally feasible.',
      'Launch and maintain a shared, transparent experiment log visible to all stakeholders.',
    ],
    deliverables: ['Prioritised experiment backlog (scored & scoped)', 'Test charters with primary KPIs & guardrails', 'Shared live experiment log'],
    decisionGate: 'Mid-point hygiene check: data integrity, sample pacing, and zero guardrail breaches.',
  },
  {
    id: 'scale',
    range: 'Days 61–90',
    title: 'Scale',
    summary:
      'Measure incrementality honestly — double down on what works, stop what doesn’t, and lock in the cadence.',
    focusAreas: [
      'Review measured impact and incrementality across completed tests rather than cherry-picking top-line metrics.',
      'Scale validated wins into standard operating playbooks; revise or stop unsuccessful experiments cleanly.',
      'Document learnings (including negative results) so institutional knowledge compounds.',
      'Establish a durable leadership dashboard and recurring Brand & Growth operating cadence.',
    ],
    deliverables: ['Scale / revise / stop recommendations', 'Documented learnings repository', 'Leadership dashboard & recurring review rhythm'],
    decisionGate: 'Transition into next-quarter roadmap with repeatable experimentation velocity.',
  },
];

export const ABOUT_DATA = {
  name: 'Shivam Purohit',
  education: 'Masters’ Union — PGP in Technology & Business Management (2026–present)',
  experienceSummary:
    '4+ years of experience across business growth, category management, strategy and operations, with Furlenco, Rapido, Yocket and FrontRow.',
  positioningStatement:
    'I combine customer insight, analytical rigour, cross-functional execution and creative storytelling.',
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
        'Reported 80% delivery cost reduction from process/workflow optimisation.',
        'Partner ratings reached 4.4/5; insights gathered from 100+ customers.',
      ],
    },
    {
      role: 'Assistant Growth Manager / Category Analyst',
      company: 'Furlenco',
      period: 'Jun 2022 – Dec 2024',
      highlights: [
        '2× subscriptions reported alongside ARPU ₹4,300 → ₹5,400 (+25.6%); ₹5 Cr slow-moving inventory unlocked.',
        'Inside-sales CVR 7% → 15% (+8 pp) leading a four-member team; UNLMTD scaled 50 → 800 subscriptions (annual spotlight award).',
        'Furlenco Store scaled to ₹80L monthly revenue; 150 partnership subscriptions; 90% utilisation across ₹20 Cr assets (17+ cities); ~12% category yield uptick.',
      ],
    },
    {
      role: 'Business Development Associate',
      company: 'FrontRow',
      period: 'May 2021 – Nov 2021',
      highlights: [
        '₹1.5L monthly revenue and 10% above monthly targets.',
        '100+ daily customer engagements.',
      ],
    },
  ],
};

export function getCaseById(id: GarmentId): CaseStudy {
  return CASE_STUDIES.find((c) => c.id === id) ?? CASE_STUDIES[0];
}
