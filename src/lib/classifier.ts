import { CHANNEL_BY_ID } from "./channels";
import type {
  AgeBand,
  CategoryId,
  ClassificationInput,
  ClassificationResult,
  ExclusionId,
} from "./types";

const HARD_EXCLUSIONS: { id: ExclusionId; patterns: RegExp[] }[] = [
  {
    id: "violencia",
    patterns: [
      /\b(arma de fogo|tiroteio|assassinato|esfaquear|sangue jorrando|gore|beheading)\b/i,
      /\b(kill yourself|school fight|shooting kids|arma na escola)\b/i,
      /\b(murder|massacre|decapita)\b/i,
    ],
  },
  {
    id: "linguagem",
    patterns: [
      /\b(porra|caralho|filho da puta|vai se foder|puta merda)\b/i,
      /\b(fuck|shit|bitch|asshole)\b/i,
    ],
  },
  {
    id: "desafio",
    patterns: [
      /\b(blackout challenge|desafio do desmaio|tide pod|desafio da pimenta)\b/i,
      /\b(fire challenge|desafio do fogo|choking challenge|salt and ice)\b/i,
      /\b(desafio perigoso|quebra o bra[cç]o|coma isso se for homem)\b/i,
    ],
  },
  {
    id: "assustador",
    patterns: [
      /\b(jumpscare|jump scare|creepypasta|siren head|slender man)\b/i,
      /\b(n[aã]o assista sozinho|vídeo amaldi[cç]oado|video amaldicoado)\b/i,
      /\b(horror movie for kids|filme de terror infantil)\b/i,
    ],
  },
  {
    id: "sexualizacao",
    patterns: [
      /\b(onlyfans|porn|nudes?|conte[uú]do adulto|sexualiz)\b/i,
      /\b(tiktok sexy|desafio sensual)\b/i,
    ],
  },
  {
    id: "drogas",
    patterns: [/\b(maconha|coca[ií]na|vapear|vape challenge|ficar chapado)\b/i],
  },
];

const TITLE_ADS = [
  /\b(app trailer|world app|playmi|kit de atividades|compre agora|unboxing)\b/i,
  /\b(baixe o app|download the app|cupom|link na bio|patrocinado)\b/i,
  /\bbonecas?\b.+\b(brinquedo|playmi)\b/i,
  /\b(brinquedos oficiais|loja oficial)\b/i,
];

const TITLE_PROMO = [
  /\b(nova temporada|new season|discovery kids|j[aá] dispon[ií]vel no)\b/i,
  /\b(pr[eê]mio|award winner|subscribe now)\b/i,
];

const CLICKBAIT = [
  /\b(voc[eê] n[aã]o vai acreditar|chocante|quase morri|viral demais)\b/i,
  /\b(you won't believe|gone wrong|1000% insane)\b/i,
];

/** Fora do perfil educativo/lúdico/didático — mesmo em canal infantil conhecido. */
const NON_EDUCATIONAL_ENTERTAINMENT = [
  /\b(minecraft|roblox|fortnite|gameplay|gamer|video ?game|let'?s play)\b/i,
  /\b(prank|pegadinha|trollagem|meme viral|tiktok trend|dance challenge)\b/i,
  /\b(challenge viral|influencer|vlog\b|rotina da influencer)\b/i,
  /\b(asmr|mukbang|react\b|rea[cç][aã]o a)\b/i,
  /\b(filme completo|epis[oó]dio completo|full episode|watch now free)\b/i,
];

const POSITIVE: { tag: string; category: CategoryId; patterns: RegExp[] }[] = [
  {
    tag: "números e contagem",
    category: "numeros",
    patterns: [
      /\b(n[uú]mero|contar|count|123|math|matem[aá]tica|soma|plus|numberblock)\b/i,
    ],
  },
  {
    tag: "letras e leitura",
    category: "letras",
    patterns: [
      /\b(abc|alphabet|alphablock|letra|spell|leitura|phonics|vogais|read)\b/i,
    ],
  },
  {
    tag: "ciência",
    category: "ciencias",
    patterns: [
      /\b(ci[eê]ncia|science|experimento|por que|why do|why does|how is|como se)\b/i,
      /\b(planeta|vulc|dinoss|corpo|senses|sombra|semente)\b/i,
    ],
  },
  {
    tag: "natureza e animais",
    category: "natureza",
    patterns: [
      /\b(animal|bicho|fazenda|farm|natureza|folha|leaves|elefante|owl|coruja)\b/i,
      /\b(monkey|macaco|puppy|cachorro|bird|p[aá]ssaro|forest|floresta)\b/i,
    ],
  },
  {
    tag: "música",
    category: "musica",
    patterns: [
      /\b(m[uú]sica|song|sing|cantar|can[cç][aã]o|nursery|clipe musical|musicainfantil|kidssongs|clipemusical)\b/i,
      /#(musica|musicainfantil|kidssongs|clipemusical)/i,
    ],
  },
  {
    tag: "histórias",
    category: "historias",
    patterns: [/\b(hist[oó]ria|story|conto|aventura|once upon)\b/i],
  },
  {
    tag: "emoções e convivência",
    category: "emocoes",
    patterns: [
      /\b(medo|kindness|gentileza|amizade|friend|celebrate|sentimento|emo[cç])\b/i,
      /\b(compartilhar|share|obrigad|thank you)\b/i,
    ],
  },
  {
    tag: "arte e faz-de-conta",
    category: "arte",
    patterns: [/\b(craft|arte|desenho|color|pintar|manualidade|faz[- ]de[- ]conta)\b/i],
  },
  {
    tag: "rotina e cuidado",
    category: "rotina",
    patterns: [
      /\b(lavar as m[aã]os|put on your shoes|escovar|rotina|boots|sapatos)\b/i,
    ],
  },
  {
    tag: "aprendizado geral",
    category: "aprender",
    patterns: [
      /\b(aprenda|learn|educa|educativo|did[aá]tic|kids learning|para crian[cç]as|for kids)\b/i,
      /\b(conhecimento|curiosidade|explica|ensina|teaching|school|escola)\b/i,
    ],
  },
  {
    tag: "lúdico e brincadeira com sentido",
    category: "aprender",
    patterns: [
      /\b(l[uú]dic|brincar|playful|jogo educativo|quiz|adivinha|charada)\b/i,
      /\b(brincadeira|finger family|pretend play|faz de conta)\b/i,
    ],
  },
];

function textOf(input: ClassificationInput): { title: string; full: string } {
  const title = input.title || "";
  const description = (input.description || "").slice(0, 500);
  return { title, full: `${title}\n${description}` };
}

function matchAny(text: string, patterns: RegExp[]): boolean {
  return patterns.some((pattern) => pattern.test(text));
}

function inferAge(categories: CategoryId[], trustedAges?: AgeBand[]): AgeBand {
  if (trustedAges?.length) return trustedAges[0];
  if (categories.includes("ciencias")) return "6-9";
  if (categories.includes("letras") || categories.includes("numeros")) return "4-6";
  return "4-6";
}

export function classifyVideo(input: ClassificationInput): ClassificationResult {
  const { title, full } = textOf(input);
  const trusted = CHANNEL_BY_ID.get(input.channelId);
  const exclusions: ExclusionId[] = [];
  const reasons: string[] = [];
  const positives: string[] = [];
  const categoryIds = new Set<CategoryId>();

  if (!input.isShort) {
    exclusions.push("nao_short");
    reasons.push("O vídeo não parece ser um Short.");
  }

  if (typeof input.durationSec === "number" && input.durationSec > 180) {
    exclusions.push("nao_short");
    reasons.push("Duração acima de 3 minutos, fora do formato Shorts atual.");
  }

  for (const rule of HARD_EXCLUSIONS) {
    if (matchAny(full, rule.patterns)) {
      exclusions.push(rule.id);
      reasons.push(`Sinal de exclusão: ${rule.id}.`);
    }
  }

  if (matchAny(title, CLICKBAIT)) {
    exclusions.push("clickbait");
    reasons.push("Título com isca de atenção inadequada para curadoria infantil.");
  }

  if (matchAny(full, NON_EDUCATIONAL_ENTERTAINMENT)) {
    exclusions.push("entretenimento_generico");
    reasons.push(
      "Parece entretenimento genérico (jogo, meme, vlog, reação) e não conteúdo educativo ou lúdico-didático.",
    );
  }

  const titleLooksLikeAd = matchAny(title, TITLE_ADS);
  const titleLooksLikePromo = matchAny(title, TITLE_PROMO);
  if (titleLooksLikeAd) {
    exclusions.push("publicidade");
    reasons.push("O título indica merchandising ou publicidade dirigida à criança.");
  } else if (titleLooksLikePromo) {
    reasons.push("Há sinal de divulgação comercial ou de temporada. Melhor um adulto revisar.");
  }

  for (const item of POSITIVE) {
    if (matchAny(full, item.patterns)) {
      positives.push(item.tag);
      categoryIds.add(item.category);
    }
  }

  if (trusted) {
    for (const focus of trusted.focus) categoryIds.add(focus);
    reasons.push(`Canal da lista de confiança: ${trusted.name}.`);
  } else {
    reasons.push("Canal fora da lista de confiança. A etiqueta “infantil” sozinha não basta.");
  }

  if (input.madeForKids === true) {
    reasons.push("YouTube marcou Made for Kids. Isso é um sinal, não uma aprovação.");
  }

  if (positives.length) {
    reasons.push(`Sinais positivos: ${positives.slice(0, 4).join(", ")}.`);
  } else {
    reasons.push("Poucos sinais educativos no título ou na descrição.");
  }

  let score = 42;
  if (trusted) score += 22;
  score += Math.min(positives.length * 8, 24);
  if (input.madeForKids === true) score += 4;
  if (input.madeForKids === false && !trusted) score -= 8;
  if (titleLooksLikePromo) score -= 12;
  if (exclusions.includes("publicidade")) score -= 28;
  if (exclusions.includes("clickbait")) score -= 20;
  if (!positives.length) score -= 10;
  score = Math.max(0, Math.min(100, score));

  const hard = exclusions.filter((id) => id !== "publicidade" && id !== "clickbait");
  let decision: ClassificationResult["decision"] = "review";

  if (hard.length || exclusions.includes("nao_short")) {
    decision = "rejected";
  } else if (exclusions.includes("publicidade") || exclusions.includes("clickbait")) {
    decision = trusted ? "review" : "rejected";
  } else if (exclusions.includes("entretenimento_generico")) {
    decision = trusted ? "review" : "rejected";
    reasons.push("Canal infantil, mas o tema deste Short não parece educativo ou didático.");
  } else if (!trusted) {
    decision = "review";
    reasons.push("Conteúdo de canal desconhecido nunca entra sozinho no feed da criança.");
  } else if (titleLooksLikePromo) {
    decision = "review";
  } else {
    decision = "approved";
    if (!positives.length && trusted) {
      reasons.push(
        "Canal infantil educativo da lista; poucos sinais no título, mas sem risco no texto.",
      );
    }
  }

  if (decision === "approved") {
    reasons.push("Entrou no feed porque o conteúdo e o canal passaram na triagem.");
  }

  return {
    decision,
    score,
    reasons,
    exclusions: [...new Set(exclusions)],
    positives,
    categoryIds: [...categoryIds],
    ageBand: inferAge([...categoryIds], trusted?.ages),
    trustedChannel: Boolean(trusted),
  };
}

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  aprender: "Aprender",
  numeros: "Números",
  letras: "Letras",
  ciencias: "Ciências",
  natureza: "Natureza",
  musica: "Música",
  historias: "Histórias",
  emocoes: "Emoções",
  arte: "Arte",
  rotina: "Rotina",
};

export const EXCLUSION_LABELS: Record<ExclusionId, string> = {
  violencia: "Violência",
  linguagem: "Linguagem imprópria",
  desafio: "Desafio perigoso",
  assustador: "Conteúdo assustador",
  sexualizacao: "Sexualização",
  publicidade: "Publicidade manipulativa",
  clickbait: "Isca de atenção",
  drogas: "Drogas",
  nao_short: "Não é Short",
  entretenimento_generico: "Entretenimento genérico",
};
