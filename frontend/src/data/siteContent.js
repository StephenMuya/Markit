export const navigationContent = {
  productItems: [
    "Tax Lot Explorer",
    "Borough Valuation Analytics",
    "Zoning & FAR Density",
    "Municipal REST API",
  ],
  solutionItems: [
    "Real Estate Developers",
    "Acquisition & Underwriting",
    "Urban Planners",
    "Zoning Counsel",
  ],
};

export const trustedBrands = [
  "NYC Planning (DCP)",
  "MapPLUTO",
  "NYC Open Data",
  "NYC Dept of Finance (DOF)",
  "ACRIS Property Records",
  "NYC Buildings (DOB)",
  "NYC GIS Byte",
  "NYC Tax Map Office",
  "NYC Landmarks Commission",
  "NYC Board of Standards & Appeals",
];

export const socialProofStats = [
  { label: "NYC Tax Lots Indexed", target: 857000, suffix: "+" },
  { label: "Assessed Citywide Value", target: 400, suffix: "B+" },
  { label: "NYC Boroughs Covered", target: 5, suffix: " Boroughs" },
];

export const boroughs = [
  { code: "MN", name: "Manhattan", fullName: "New York (Manhattan)" },
  { code: "BX", name: "Bronx", fullName: "Bronx" },
  { code: "BK", name: "Brooklyn", fullName: "Kings (Brooklyn)" },
  { code: "QN", name: "Queens", fullName: "Queens" },
  { code: "SI", name: "Staten Island", fullName: "Richmond (Staten Island)" },
];

export const landUseCategories = {
  "01": "One & Two Family Buildings",
  "02": "Multi-Family Walk-Up",
  "03": "Multi-Family Elevator",
  "04": "Mixed Residential & Commercial",
  "05": "Commercial & Office Buildings",
  "06": "Industrial & Manufacturing",
  "07": "Transportation & Utility",
  "08": "Public Facilities & Institutions",
  "09": "Open Space & Outdoor Recreation",
  "10": "Parking Facilities",
  "11": "Vacant Land",
};

export const faqItems = [
  {
    question: "What is the primary data source for Markit?",
    answer:
      "Markit directly ingests and normalizes official NYC Department of City Planning (DCP) MapPLUTO releases, combining tax lot boundary geography with Department of Finance (DOF) property roll assessments and municipal building records.",
  },
  {
    question: "What is a BBL and how is it structured?",
    answer:
      "A BBL (Borough-Block-Lot) is New York City's unique 10-digit tax lot identifier. The first digit represents the Borough (1=Manhattan, 2=Bronx, 3=Brooklyn, 4=Queens, 5=Staten Island), followed by a 5-digit tax Block number, and ending in a 4-digit tax Lot number.",
  },
  {
    question: "How are Floor Area Ratios (FAR) and zoning air rights calculated?",
    answer:
      "Markit compares Built FAR (builtfar) against Maximum Allowable Residential FAR (residfar), Commercial FAR (commfar), and Community Facility FAR (facilfar). By contrasting built square footage against allowable zoning envelopes, developers can instantly identify unused air rights.",
  },
  {
    question: "What NYC Land Use categories are tracked in Markit?",
    answer:
      "We track all 11 standardized NYC DCP classifications: One & Two Family Buildings (01), Multi-Family Walk-Up (02), Multi-Family Elevator (03), Mixed Res/Commercial (04), Commercial/Office (05), Industrial (06), Transportation/Utility (07), Public Facilities (08), Open Space (09), Parking (10), and Vacant Land (11).",
  },
  {
    question: "How often is municipal property and assessment data refreshed?",
    answer:
      "Our automated data pipeline continuously audits MapPLUTO release versions via cryptographic SHA-256 checksums and HTTP ETags, performing zero-write hash verification to synchronize parcel updates as soon as the city publishes revised tax lot datasets.",
  },
  {
    question: "Do you provide high-speed developer API access?",
    answer:
      "Yes. Our FastAPI backend provides sub-millisecond O(1) keyset cursor pagination, pipelined batch MGET retrieval for up to 100 BBLs per request, and W3C Server-Timing response telemetry for real-time integration into proprietary workflows.",
  },
];

export const searchDashboardContent = {
  title: "NYC Tax Lot Explorer",
  description:
    "Explore 857,000+ New York City tax parcels across all five boroughs. Filter by zoning, land use, floor area ratio (FAR), and assessed valuation in real time.",
};
