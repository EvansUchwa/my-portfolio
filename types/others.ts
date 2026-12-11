import React, { ReactElement } from "react"

export type SectionTitlePropsType = {
    title: string
    index?: string
    kicker?: string
}
export type ButtonPropsType = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    text: string
    isOutline?: boolean
}

export type LinkButtonPropsType = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    text: string
    isOutline?: boolean
    link: string
}

export type technosIconType = {
    [k: string]: ReactElement,
}

export type WorkType = {
    name: string,
    description: string,
    img: string,
    link: string,
    technos: string[],
    hidden?: boolean,
    /** app momentanément hors ligne : on garde le lien mais on ne le propose pas */
    unavailable?: boolean,
}

export type CustomSelectOptionType = {
    label: string;
    value: string;
};
export type CustomSelectPropsType = {
    chooseLabel: string;
    options: CustomSelectOptionType[];
    afterChange: Function;
};

export type LanguageSelectorPropsType = {
    onChange: Function,
    value: string
}

export type GoogleTranslatePropsType = {
    prefLangCookie: string
}