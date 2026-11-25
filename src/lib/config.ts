import rawConfig from "../config/config.yml";

export interface BmsLevel {
  type: number;
  level: number | string;
}

export interface BmsSubArtist {
  name: string;
  role: string;
  link?: string;
}

export interface Bms {
  id: string;
  title: string;
  genre: string;
  artist: string;
  subArtist?: BmsSubArtist[];
  eventTitle?: string;
  eventLink?: string;
  levels?: BmsLevel[];
  preview?: { youtube: string }[];
  dlUrl?: string;
  mainDlUrl?: string;
  image?: string;
}

export interface ChartSabun {
  title: string;
  /** 差分元の本体 */
  source: { name: string; url?: string };
  /** comment の前に表示するリンク（イベントページなど） */
  commentLink?: { text: string; url: string };
  comment?: string;
  dlUrl: string;
}

export interface LinkCardItem {
  title: string;
  description?: string;
  url: string;
  image?: string;
}

export interface Music {
  label: string;
  album: string;
  track: string;
  title: string;
  artist: string;
  url?: string;
}

export interface SiteConfig {
  originalBms: Bms[];
  bgaSabun: Bms[];
  chartSabun: ChartSabun[];
  other: LinkCardItem[];
  graphic: LinkCardItem[];
  movie: LinkCardItem[];
  music: Music[];
}

export const config = rawConfig as SiteConfig;
