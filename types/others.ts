import { ReactElement } from "react";

export type technosIconType = {
  [k: string]: ReactElement;
};

export type WorkType = {
  name: string;
  description: string;
  img: string;
  link: string;
  technos: string[];
};
