export type BookItem = {
  id: string;
  slug: string;
  index_code: string;
  category: string;
  title: string;
  subtitle: string;
  author: string;
  isbn: string;
  publication_year: string;
  page_count: number;
  publisher: string;
  synopsis: string;
  key_takeaways: string[];
  cover_image?: string | null;
  external_url?: string | null;
  status: "published" | "draft" | "archived";
  sort_order: number;
  published_at: string;
  created_at: string;
};

export const INITIAL_SEED_BOOKS: readonly BookItem[] = [
  {
    id: "book-01",
    slug: "architecture-of-human-flourishing",
    index_code: "B-01",
    category: "Institute Editions",
    title: "The Architecture of Human Flourishing",
    subtitle: "Empirical Foundations for Contemplative & Ethical Institutions",
    author: "Prof. Alistair Vance & Dr. Clara Lin",
    isbn: "978-1-960421-01-4",
    publication_year: "2026",
    page_count: 312,
    publisher: "RIOSTAK Press",
    synopsis:
      "A comprehensive volume synthesizing five years of multidisciplinary field trials across Cambridge, Zurich, and Singapore. It outlines practical frameworks for designing educational and civic institutions that cultivate measurable human vitality.",
    key_takeaways: [
      "Integrative model of somatic, cognitive, and ethical development",
      "Validated institutional flourishing audit templates",
      "Case studies from 14 partner universities and civic labs",
    ],
    cover_image: null,
    external_url: "https://riostak.org/books/architecture-of-human-flourishing",
    status: "published",
    sort_order: 1,
    published_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: "book-02",
    slug: "embodied-epistemology-in-practice",
    index_code: "B-02",
    category: "Neuroscience",
    title: "Embodied Epistemology in Practice",
    subtitle: "Autonomic Regulation, Attention, and the Craft of Inquiry",
    author: "Dr. Clara Lin",
    isbn: "978-1-960421-02-1",
    publication_year: "2025",
    page_count: 248,
    publisher: "Cambridge Academic Monograph",
    synopsis:
      "Bridging clinical psychophysiology and contemplative scholarship, this book demonstrates why cognitive clarity cannot be separated from autonomic safety and deliberate pedagogical pacing.",
    key_takeaways: [
      "Clear primer on vagal regulation and executive function",
      "Classroom and seminar pacing protocols",
      "Annotated bibliography of primary neuroscience studies",
    ],
    cover_image: null,
    external_url: "https://riostak.org/books/embodied-epistemology",
    status: "published",
    sort_order: 2,
    published_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: "book-03",
    slug: "civic-ethics-and-longitudinal-care",
    index_code: "B-03",
    category: "Foundational Texts",
    title: "Civic Ethics & Longitudinal Care",
    subtitle: "Designing Public Systems Beyond Short-Term Extraction",
    author: "Elena Rostova",
    isbn: "978-1-960421-03-8",
    publication_year: "2026",
    page_count: 280,
    publisher: "RIOSTAK Press",
    synopsis:
      "An essential philosophical and policy treatise examining how public institutions can shift from reactive crisis management to longitudinal human formation and relational trust.",
    key_takeaways: [
      "Ethical frameworks for intergenerational policy design",
      "Metrics of relational trust in civic organizations",
      "Practical governance checklists for institutional leaders",
    ],
    cover_image: null,
    external_url: "https://riostak.org/books/civic-ethics-and-longitudinal-care",
    status: "published",
    sort_order: 3,
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
  },
];
