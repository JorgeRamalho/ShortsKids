"use client";

export function BackToTop() {
  return (
    <div className="mt-10 flex justify-center">
      <button
        type="button"
        className="btn-secondary"
        onClick={() => window.scrollTo(0, 0)}
      >
        ↻ Voltar ao topo
      </button>
    </div>
  );
}