"use client";

import React from "react";
import { warpTo } from "@/components/nav/warp";

function Footer() {
  return (
    <footer className="site-footer">
      <p className="sf-big" aria-hidden>
        Evans<span>.</span>
      </p>
      <div className="sf-row">
        <p>
          &copy;{new Date().getFullYear()} - Portfolio d&apos;Evans Djossouvi · Fait avec ❤️
        </p>
        <button type="button" className="sf-top" onClick={() => warpTo("home-banner")} data-ripple data-magnetic="0.3">
          Retour en haut <span aria-hidden>↑</span>
        </button>
      </div>
    </footer>
  );
}

export default Footer;
