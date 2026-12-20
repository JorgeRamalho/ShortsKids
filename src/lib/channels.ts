import type { TrustedChannel } from "./types";

/**
 * Canais permitidos na varredura: somente perfis voltados ao público infantil
 * (educativo, lúdico, didático, música infantil, ciência para crianças, etc.).
 * Não buscamos o feed aberto /shorts do YouTube.
 */
export const TRUSTED_CHANNELS: TrustedChannel[] = [
  {
    id: "UCkup3lAYe6aCRyIIHQbIZWg",
    name: "Numberblocks em Português Brasil",
    handle: "@numberblocks_pt",
    language: "pt",
    ages: ["2-4", "4-6"],
    focus: ["numeros", "aprender"],
    notes: "Matemática concreta com personagens. Canal oficial.",
  },
  {
    id: "UC_qs3c0ehDvZkbiEbOj6Drg",
    name: "Alphablocks",
    handle: "@officialalphablocks",
    language: "en",
    ages: ["4-6", "6-9"],
    focus: ["letras", "aprender"],
    notes: "Fonética e leitura. Descrições citam o app oficial; isso sozinho não reprova.",
  },
  {
    id: "UC0cGVh96osM7yqMu0ENSKKQ",
    name: "Mundo Bita",
    handle: "@MundoBita",
    language: "pt",
    ages: ["2-4", "4-6"],
    focus: ["musica", "emocoes", "natureza"],
    notes: "Música infantil brasileira com ritmo mais calmo.",
  },
  {
    id: "UCGs6qb1ohFhDzeHbYeJlsAA",
    name: "Palavra Cantada",
    handle: "@palavracantada",
    language: "pt",
    ages: ["2-4", "4-6", "6-9"],
    focus: ["musica", "historias", "rotina"],
    notes: "Referência de música educativa no Brasil.",
  },
  {
    id: "UC-adUJnjdrRnRlOJGoDtTqw",
    name: "O Show da Luna",
    handle: "@OShowDaLuna",
    language: "pt",
    ages: ["4-6", "6-9"],
    focus: ["ciencias", "natureza"],
    notes: "Ciência para crianças. Shorts de brinquedo e merchandising vão para revisão.",
  },
  {
    id: "UCLsooMJoIpl_7ux2jvdPB-Q",
    name: "Super Simple Songs",
    handle: "@SuperSimpleSongs",
    language: "en",
    ages: ["2-4", "4-6"],
    focus: ["musica", "rotina", "letras"],
    notes: "Canções claras para primeira infância.",
  },
  {
    id: "UCoookXUzPciGrEZEXmh4Jjg",
    name: "Sesame Street",
    handle: "@SesameStreet",
    language: "en",
    ages: ["2-4", "4-6"],
    focus: ["letras", "numeros", "emocoes"],
    notes: "Letras, números e aprendizado socioemocional.",
  },
  {
    id: "UCRFIPG2u1DxKLNuE3y2SjHA",
    name: "SciShow Kids",
    handle: "@SciShowKids",
    language: "en",
    ages: ["6-9", "9-12"],
    focus: ["ciencias", "natureza"],
    notes: "Perguntas de ciência com explicação simples.",
  },
  {
    id: "UCs125V_JnMSSBG9U4rY9-aQ",
    name: "Galinha Pintadinha",
    handle: "@galinhapintadinha",
    language: "pt",
    ages: ["2-4", "4-6"],
    focus: ["musica", "letras", "aprender"],
    notes: "Música e linguagem para primeira infância no Brasil.",
  },
  {
    id: "UCxlwpuj2EaWl2AfWC1oWgsw",
    name: "Peekaboo Kidz — Dr. Binocs",
    handle: "@DrBinocs",
    language: "en",
    ages: ["4-6", "6-9", "9-12"],
    focus: ["ciencias", "natureza", "aprender"],
    notes: "Ciência e curiosidades com linguagem didática.",
  },
  {
    id: "UCbCmjCuTUZos6Inko4u57UQ",
    name: "CoComelon",
    handle: "@CoComelon",
    language: "en",
    ages: ["2-4", "4-6"],
    focus: ["musica", "rotina", "numeros", "letras"],
    notes: "Canções e rotina para bebês e pré-escola; shorts puramente virais vão para revisão.",
  },
];

export const CHANNEL_BY_ID = new Map(TRUSTED_CHANNELS.map((c) => [c.id, c]));

const CHANNEL_ALIASES: Record<string, string[]> = {
  UCkup3lAYe6aCRyIIHQbIZWg: ["numberblocks"],
  UC_qs3c0ehDvZkbiEbOj6Drg: ["alphablocks"],
  UC0cGVh96osM7yqMu0ENSKKQ: ["mundo bita"],
  UCGs6qb1ohFhDzeHbYeJlsAA: ["palavra cantada"],
  "UC-adUJnjdrRnRlOJGoDtTqw": ["show da luna"],
  "UCLsooMJoIpl_7ux2jvdPB-Q": ["super simple"],
  UCoookXUzPciGrEZEXmh4Jjg: ["sesame street"],
  UCRFIPG2u1DxKLNuE3y2SjHA: ["scishow kids"],
  "UCs125V_JnMSSBG9U4rY9-aQ": ["galinha pintadinha"],
  UCxlwpuj2EaWl2AfWC1oWgsw: ["dr. binocs", "dr binocs", "peekaboo kidz"],
  UCbCmjCuTUZos6Inko4u57UQ: ["cocomelon"],
};

export function listKidsEducationalChannels() {
  return TRUSTED_CHANNELS;
}

export function matchTrustedChannel(name: string) {
  const needle = name.trim().toLowerCase();
  if (!needle) return undefined;
  return TRUSTED_CHANNELS.find((channel) =>
    (CHANNEL_ALIASES[channel.id] || []).some((alias) => needle.includes(alias)),
  );
}

export function shortsPlaylistId(channelId: string): string {
  if (!channelId.startsWith("UC")) {
    throw new Error("Channel ID precisa começar com UC");
  }
  return `UUSH${channelId.slice(2)}`;
}
