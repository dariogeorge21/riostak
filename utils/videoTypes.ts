export type VideoItem = {
  id: string;
  slug: string;
  index_code: string;
  category: string;
  title: string;
  description: string;
  youtube_url: string;
  duration: string;
  speaker_name: string;
  speaker_title: string;
  key_takeaways: string[];
  status: "published" | "draft" | "archived";
  sort_order: number;
  published_at: string;
  created_at: string;
};

export const INITIAL_SEED_VIDEOS: readonly VideoItem[] = [
  {
    id: "video-01",
    slug: "autonomic-regulation-and-cognitive-clarity",
    index_code: "V-01",
    category: "Lectures",
    title: "Autonomic Regulation & Cognitive Clarity",
    description:
      "An introductory seminar examining how vagal tone and somatic grounding directly support sustained executive attention under institutional pressure.",
    youtube_url: "https://www.youtube.com/watch?v=inpok4MKVLM",
    duration: "18:40",
    speaker_name: "Dr. Clara Lin",
    speaker_title: "Senior Fellow in Cognitive Neuroscience",
    key_takeaways: [
      "Physiological markers of attentional stability",
      "Brief somatic reset protocols between high-load tasks",
      "Integrating autonomic awareness into team leadership",
    ],
    status: "published",
    sort_order: 1,
    published_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: "video-02",
    slug: "five-minute-somatic-reset-praxis",
    index_code: "V-02",
    category: "Somatic Praxis",
    title: "Five-Minute Somatic Reset Praxis",
    description:
      "A guided practical demonstration of breath pacing and interoceptive anchoring designed for educators, clinicians, and researchers.",
    youtube_url: "https://www.youtube.com/watch?v=O-6f5wQXSu8",
    duration: "06:15",
    speaker_name: "Elena Rostova",
    speaker_title: "Director of Contemplative Praxis",
    key_takeaways: [
      "Structured exhalation ratios for parasympathetic recovery",
      "Postural alignment for desk-based knowledge workers",
      "Repeatable daily cadence requiring no specialized equipment",
    ],
    status: "published",
    sort_order: 2,
    published_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: "video-03",
    slug: "zurich-symposium-measuring-flourishing",
    index_code: "V-03",
    category: "Symposiums",
    title: "Zurich Symposium: Measuring Flourishing",
    description:
      "Keynote dialogue from the 2026 Zurich Symposium on designing longitudinal flourishing indices that balance psychometric rigor with lived ethics.",
    youtube_url: "https://www.youtube.com/watch?v=w6T02g5hnT4",
    duration: "34:20",
    speaker_name: "Prof. Alistair Vance",
    speaker_title: "Chair of Human Development Studies",
    key_takeaways: [
      "Limitations of single-point productivity metrics",
      "Cross-cultural validation of flourishing instruments",
      "Policy translation for universities and civic institutions",
    ],
    status: "published",
    sort_order: 3,
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
  },
];
