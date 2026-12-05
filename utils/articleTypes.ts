export type ArticleItem = {
  id: string;
  slug: string;
  index_code: string;
  category: string;
  title: string;
  excerpt: string;
  content: string;
  author_name: string;
  author_title: string;
  reading_time: string;
  status: "published" | "draft" | "archived";
  published_at: string;
  created_at: string;
};

export const INITIAL_SEED_ARTICLES: readonly ArticleItem[] = [
  {
    id: "article-01",
    slug: "neurobiology-and-contemplative-attention",
    index_code: "A-01",
    category: "Research Briefs",
    title: "Neurobiology & Contemplative Attention",
    excerpt:
      "Empirical findings bridging somatic neuroscience, cognitive architecture, and ethical praxis across adult learning cohorts.",
    content: `## Abstract

The intersection of contemplative traditions and modern neuroscience offers measurable insight into human cognitive adaptability. Through longitudinal autonomic biomarkers, our research examines how structured attention practices alter emotional regulation.

### Longitudinal Findings

1. **Attentional Stability:** 32% reduction in cognitive distraction metrics during continuous performance tests.
2. **Somatic Resilience:** Faster parasympathetic recovery following acute stress exposure.
3. **Relational Flourishing:** Improved empathetic accuracy in collaborative academic settings.`,
    author_name: "Dr. Clara Lin",
    author_title: "Senior Fellow in Cognitive Neuroscience",
    reading_time: "7 min read",
    status: "published",
    published_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: "article-02",
    slug: "global-laboratory-field-observations",
    index_code: "A-02",
    category: "Commentary",
    title: "Global Laboratory Field Observations",
    excerpt:
      "Direct reflections and trial notes from visiting scholars across our Cambridge, Zurich, and Singapore desks.",
    content: `## Field Notes from the Desks

Scholarly inquiry cannot remain confined to secluded libraries. Over the past academic quarter, visiting fellows carried diagnostic flourishing instruments into applied institutional contexts.

### Institutional Integration

- **Zurich Lab:** Testing somatic reset protocols within university faculty teams.
- **Singapore Desk:** Assessing micro-learning toolkits across multilingual civic organizations.
- **Cambridge Center:** Establishing standardized psychometric baselines for organizational flourishing.`,
    author_name: "RIOSTAK Global Secretariat",
    author_title: "Visiting Fellowship Board",
    reading_time: "5 min read",
    status: "published",
    published_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: "article-03",
    slug: "post-industrial-pedagogy-and-formation",
    index_code: "A-03",
    category: "Essays",
    title: "Post-Industrial Pedagogy & Formation",
    excerpt:
      "An analytical treatise on empirical educational reform, public flourishing indices, and longitudinal ethics.",
    content: `## Overview

As industrial models of schooling face widespread exhaustion, higher education demands a pedagogical orientation rooted in contemplative depth and somatic regulation.

### Core Axioms

1. **Pedagogy as Formation:** Learning architectures must prioritize discernment over rote assimilation.
2. **Embodied Epistemology:** Intellectual rigor flourishes when physiological state regulation is respected.
3. **Ethical Teleology:** Education must orient the learner toward collective flourishing.`,
    author_name: "Prof. Alistair Vance",
    author_title: "Chair of Human Development Studies",
    reading_time: "9 min read",
    status: "published",
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
  },
];
