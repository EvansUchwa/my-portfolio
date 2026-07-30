"use client";

import { getCookie } from "cookies-next";

export function getResumeLinkFromCookie() {
  if (getCookie("googtrans")?.endsWith("en")) return "/resumes/en.pdf";
  return "/resumes/fr.pdf";
}

export function redirectToResume() {
  if (typeof window !== "undefined") {
    return window.open(getResumeLinkFromCookie(), "_blank");
  }
}
