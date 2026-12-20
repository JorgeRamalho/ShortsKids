import type { MouseEvent } from "react";

/** Vai ao feed com carregamento completo; na home já ativa, recarrega a página. */
export function navigateHomeWithRefresh(isAlreadyHome: boolean) {
  if (isAlreadyHome) {
    window.location.reload();
  } else {
    window.location.assign("/");
  }
}

export function onHomeIconClick(
  event: MouseEvent<HTMLAnchorElement>,
  isAlreadyHome: boolean,
) {
  event.preventDefault();
  navigateHomeWithRefresh(isAlreadyHome);
}