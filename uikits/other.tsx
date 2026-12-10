"use client";

import { ButtonPropsType, LinkButtonPropsType } from "@/types/others";

export function Button({ text, isOutline }: ButtonPropsType) {
  return (
    <button className={"btnStyle" + (isOutline ? " btnOulineStyle" : "")} data-ripple>
      <span>{text}</span>
    </button>
  );
}

/** Bouton-lien « tactile » : onde au toucher, attraction magnétique, flèche qui glisse. */
export function LinkButton({ text, isOutline, link, ...rest }: LinkButtonPropsType) {
  return (
    <a
      href={link}
      className={"btnStyle" + (isOutline ? " btnOulineStyle" : "")}
      data-ripple
      data-magnetic="0.22"
      {...rest}
    >
      <span className="btn-label">{text}</span>
      <span className="btn-arrow" aria-hidden>
        ↗
      </span>
    </a>
  );
}
