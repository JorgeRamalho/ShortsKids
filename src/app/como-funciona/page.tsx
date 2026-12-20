export default function HowItWorksPage() {
  return (
    <article className="space-y-6">
      <h1 className="display text-4xl">Como a curadoria funciona</h1>
      <p className="text-lg text-muted">
        O YouTube Shorts aberto em https://www.youtube.com/shorts mistura conteúdo infantil, adulto,
        publicidade e desafios. Esta plataforma não raspa essa página. Ela monta um feed fechado.
      </p>
      <section className="kid-card space-y-3 p-5">
        <h2 className="display text-2xl">1. Descoberta</h2>
        <p>
          Em vez de varrer o feed infinito, o sistema lê apenas Shorts recentes de canais infantis
          especializados — educativos, lúdicos, didáticos, música infantil, ciência para crianças e
          similares. Sem chave da API, isso é feito pelos feeds RSS públicos de Shorts. Com
          `YOUTUBE_API_KEY`, usa a YouTube Data API, que também informa duração e o selo Made for Kids.
        </p>
      </section>
      <section className="kid-card space-y-3 p-5">
        <h2 className="display text-2xl">2. Análise do conteúdo real</h2>
        <p>
          Título e descrição passam por regras de exclusão: violência, linguagem imprópria, desafios
          perigosos, sustos, sexualização, drogas, isca de atenção, publicidade dirigida à criança e
          entretenimento genérico (jogos, memes, vlogs, reações) fora do perfil educativo. Também
          entram sinais positivos: números, letras, ciência, natureza, música, emoções, arte, rotina e
          aprendizado lúdico.
        </p>
      </section>
      <section className="kid-card space-y-3 p-5">
        <h2 className="display text-2xl">3. O que a máquina não decide sozinha</h2>
        <p>
          Canal desconhecido nunca entra direto no feed da criança. Merchandising de desenho famoso vai
          para revisão. O selo Made for Kids é só um sinal: o YouTube marca o público declarado, não a
          qualidade educativa.
        </p>
      </section>
      <section className="kid-card space-y-3 p-5">
        <h2 className="display text-2xl">4. Próximas camadas</h2>
        <p>
          A versão seguinte deve ler legendas, transcrever o áudio e analisar alguns quadros do vídeo.
          Um Short pode ter título inocente e conteúdo inadequado. Por isso o responsável continua no
          circuito.
        </p>
      </section>
    </article>
  );
}
