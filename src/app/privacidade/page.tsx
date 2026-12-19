export default function PrivacyPage() {
  return (
    <article className="space-y-6">
      <h1 className="display text-4xl">Privacidade</h1>
      <p className="text-lg text-muted">
        ShortsKids foi pensado para o melhor interesse da criança, conforme a LGPD e as regras de
        conteúdo infantil.
      </p>
      <section className="kid-card space-y-3 p-5">
        <h2 className="display text-2xl">O que não coletamos</h2>
        <p>
          Não pedimos nome, e-mail, foto nem localização da criança. Favoritos e tempo de tela ficam
          no próprio aparelho. Não há anúncio nosso, comentário, chat nem login infantil.
        </p>
      </section>
      <section className="kid-card space-y-3 p-5">
        <h2 className="display text-2xl">YouTube</h2>
        <p>
          Os vídeos tocam no player oficial, em youtube-nocookie.com. O YouTube pode receber dados
          técnicos necessários para exibir o vídeo. Antes de publicar o produto, o responsável pelo
          projeto deve declarar o site como dirigido a crianças nas ferramentas do Google e seguir a{" "}
          <a className="underline" href="https://www.youtube.com/t/terms" target="_blank" rel="noreferrer">
            política do YouTube
          </a>{" "}
          e a{" "}
          <a className="underline" href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">
            política de privacidade do Google
          </a>
          .
        </p>
      </section>
      <section className="kid-card space-y-3 p-5">
        <h2 className="display text-2xl">Área adulta</h2>
        <p>
          O PIN do responsável fica no servidor local, em hash. A sessão adulta dura algumas horas e
          usa cookie HttpOnly.
        </p>
      </section>
    </article>
  );
}
