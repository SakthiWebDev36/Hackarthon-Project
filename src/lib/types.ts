export type ReadingLevel = "grade6-8" | "grade9-10";

export type AgencyTag =
  | "NASA"
  | "NOAA"
  | "NOAA SWPC"
  | "ESA"
  | "ISRO"
  | "JAXA"
  | "CNSA"
  | "SpaceX"
  | "Roscosmos"
  | "CSA"
  | "Global";

export interface SourcePreview {
  title: string;
  url: string;
  domain: string;
  agency: AgencyTag;
  missionId: string;
  date: string;
  excerpt: string;
  imageUrl?: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface ExplanationResponse {
  query: string;
  mode: "question" | "url" | "image";
  source: SourcePreview;
  summary: {
    "grade6-8": {
      headline: string;
      paragraphs: string[];
      keyTerms: Array<{ term: string; definition: string }>;
    };
    "grade9-10": {
      headline: string;
      paragraphs: string[];
      keyTerms: Array<{ term: string; definition: string }>;
    };
  };
  quiz?: QuizQuestion;
  usedFallback: boolean;
  groundingLabel: string;
}

export interface TimelineEvent {
  id: string;
  year: number;
  date: string;
  title: string;
  agency: AgencyTag;
  country?: string;
  missionId: string;
  summary: string;
  sourceUrl: string;
  imageUrl?: string;
  accent: "cyan" | "amber" | "violet";
  category?: "milestone" | "article" | "archive";
}

export interface SpaceNewsArticle {
  id: string;
  title: string;
  url: string;
  imageUrl: string;
  newsSite: string;
  agency: AgencyTag;
  publishedAt: string;
  summary: string;
  accent: "cyan" | "amber" | "violet";
}

export interface LiveSpaceStats {
  peopleInSpace: number;
  kpIndex: number;
  geomagneticStatus: string;
  activeAgencies: string[];
  source: "live" | "fallback";
  updatedAt: string;
}
