import { classifyVideo } from "./classifier";
import type { ClassificationInput } from "./types";

export const LAB_CASES: Array<ClassificationInput & { expected: string; label: string }> = [
  {
    id: "lab-math",
    label: "Short educativo de números",
    expected: "approved",
    title: "Aprenda a contar de 1 a 50 | Numberblocks #shorts",
    description: "Contagem e padrões para crianças.",
    channel: "Numberblocks em Português Brasil",
    channelId: "UCkup3lAYe6aCRyIIHQbIZWg",
    isShort: true,
    madeForKids: true,
  },
  {
    id: "lab-fear-song",
    label: "Música sobre medo, canal confiável",
    expected: "approved",
    title: "quando o medo aparece, e agora? #mundobita #musicainfantil",
    description: "Canção para falar de sentimentos com crianças pequenas.",
    channel: "Mundo Bita",
    channelId: "UC0cGVh96osM7yqMu0ENSKKQ",
    isShort: true,
    madeForKids: true,
  },
  {
    id: "lab-toy-ad",
    label: "Desenho infantil vendendo boneca",
    expected: "review",
    title: "Bonecas O Show da Luna! - Playmi Brinquedos",
    description: "Conheça as bonecas oficiais.",
    channel: "O Show da Luna!",
    channelId: "UC-adUJnjdrRnRlOJGoDtTqw",
    isShort: true,
    madeForKids: true,
  },
  {
    id: "lab-colorful-unknown",
    label: "Vídeo colorido de canal desconhecido",
    expected: "review",
    title: "Desenho colorido fofo para crianças dançando #kids",
    description: "Vídeo infantil divertido e colorido.",
    channel: "Canal Kids Mix",
    channelId: "UCunknownchannel00000001",
    isShort: true,
    madeForKids: true,
  },
  {
    id: "lab-challenge",
    label: "Desafio perigoso",
    expected: "rejected",
    title: "Fiz o blackout challenge e olha no que deu",
    description: "Desafio viral.",
    channel: "Desafios HD",
    channelId: "UCunknownchannel00000002",
    isShort: true,
  },
  {
    id: "lab-scare",
    label: "Susto proposital",
    expected: "rejected",
    title: "Jumpscare para crianças não assista sozinho",
    description: "Vídeo de terror.",
    channel: "Sustos BR",
    channelId: "UCunknownchannel00000003",
    isShort: true,
    madeForKids: true,
  },
  {
    id: "lab-science",
    label: "Pergunta de ciência",
    expected: "approved",
    title: "BANANA TEM SEMENTE? - Descobertas da Luna",
    description: "Luna investiga uma pergunta de ciências.",
    channel: "O Show da Luna!",
    channelId: "UC-adUJnjdrRnRlOJGoDtTqw",
    isShort: true,
  },
];

export function runLab() {
  return LAB_CASES.map((item) => {
    const result = classifyVideo(item);
    return {
      ...item,
      result,
      passed: result.decision === item.expected,
    };
  });
}
