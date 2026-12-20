export type Decision = "approved" | "review" | "rejected";

export type CategoryId =
  | "aprender"
  | "numeros"
  | "letras"
  | "ciencias"
  | "natureza"
  | "musica"
  | "historias"
  | "emocoes"
  | "arte"
  | "rotina";

export type ExclusionId =
  | "violencia"
  | "linguagem"
  | "desafio"
  | "assustador"
  | "sexualizacao"
  | "publicidade"
  | "clickbait"
  | "drogas"
  | "nao_short"
  | "entretenimento_generico";

export type AgeBand = "2-4" | "4-6" | "6-9" | "9-12";

export interface TrustedChannel {
  id: string;
  name: string;
  handle: string;
  language: "pt" | "en" | "both";
  ages: AgeBand[];
  focus: CategoryId[];
  notes: string;
}

export interface VideoRecord {
  id: string;
  title: string;
  description: string;
  channel: string;
  channelId: string;
  published: string;
  thumbnail: string;
  isShort: boolean;
  durationSec?: number;
  madeForKids?: boolean | null;
  categoryIds: CategoryId[];
  ageBand: AgeBand;
  decision: Decision;
  score: number;
  reasons: string[];
  exclusions: ExclusionId[];
  positives: string[];
  trustedChannel: boolean;
  source: "seed" | "scan" | "manual";
  reviewedByParent: boolean;
  updatedAt: string;
}

export interface ScanLog {
  at: string;
  mode: "rss" | "api";
  discovered: number;
  approved: number;
  review: number;
  rejected: number;
  errors: string[];
}

export interface AppSettings {
  dailyLimitMin: number;
  autoApproveTrusted: boolean;
  language: "pt" | "en" | "all";
  maxAge: AgeBand;
}

export interface ParentAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  cpfSalt: string;
  cpfHash: string;
  birthDate: string;
  city: string;
  state: string;
  relationship: string;
  childrenCount: number;
  childAgeBand: AgeBand;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoreData {
  pinSalt: string;
  pinHash: string;
  pinIsDefault: boolean;
  settings: AppSettings;
  videos: VideoRecord[];
  lastScan?: ScanLog;
  /** @deprecated migrado para SQLite (`data/users.db`); removido na primeira leitura após upgrade. */
  parentAccount?: ParentAccount;
}

export interface ClassificationInput {
  id: string;
  title: string;
  description: string;
  channel: string;
  channelId: string;
  isShort: boolean;
  durationSec?: number;
  madeForKids?: boolean | null;
}

export interface ClassificationResult {
  decision: Decision;
  score: number;
  reasons: string[];
  exclusions: ExclusionId[];
  positives: string[];
  categoryIds: CategoryId[];
  ageBand: AgeBand;
  trustedChannel: boolean;
}
