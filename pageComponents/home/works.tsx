"use client";

import Image from "next/image";
import { works } from "@/helpers/rawdata";
import { CustomSelect, LinkButton } from "../../uikits/other";
import { SectionTitle } from "../../uikits/sectionTitle";
import Slider from "react-slick";
import { ReactElement, useState } from "react";
import { technosIcons } from "@/helpers/technosIcons";
import {
  IcRoundArrowCircleLeft,
  IcRoundArrowCircleRight,
} from "@/uikits/icons";

const HomeWorks = () => {
  const [finalWorks, setFW] = useState(works);

  const settings = {
    dots: true,
    arrows: true,
    infinite: true,
    fade: true,
    speed: 1000,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    variableHeight: true,
    customPaging: function (i: number): ReactElement {
      return <span>{i}</span>;
    },
    nextArrow: (
      <span>
        <IcRoundArrowCircleRight />
      </span>
    ),
    prevArrow: (
      <span>
        <IcRoundArrowCircleLeft />
      </span>
    ),
  };

  function handleChange(selected: string) {
    if (selected != "all") {
      const filter = works.filter((item) => item.technos.includes(selected));
      if (filter.length > 0) {
        setFW(filter);
      }
    } else {
      setFW(works);
    }
    document.querySelector(".wp-workList")?.scrollIntoView();
  }

  return (
    <div className="home-work" id="home-work">
      <SectionTitle title="Mes travaux" />
      <section>
        <CustomSelect
          chooseLabel={"Filtre par technologies"}
          options={[
            { label: "Javascript(React Js)", value: "react" },
            { label: "Javascript(Next Js)", value: "next" },
            { label: "Typescript(Next Js)", value: "ts" },
            { label: "Node Js", value: "node" },
            { label: "Réinitialiser", value: "all" },
          ]}
          afterChange={handleChange}
        />
      </section>
      <div className="wp-workList">
        <Slider {...settings}>
          {finalWorks.map((item, i) => (
            <div key={item.name + i} className="workCardContainer">
              <article className="workCard">
                <Image
                  src={"/img/" + item.img}
                  alt=""
                  fill
                  sizes="100vw"
                  className="workCardBg"
                  aria-hidden
                  priority={i === 0}
                />
                <section>
                  <Image
                    src={"/img/" + item.img}
                    alt={`Aperçu du projet ${item.name}`}
                    width={900}
                    height={560}
                    sizes="(max-width: 512px) 85vw, 60vw"
                  />
                  <h3 className="notranslate">{item.name}</h3>
                  <p>{item.description}</p>
                  <div>
                    {item.technos.map((icon, j) => (
                      <article key={item.name + "-techno-" + j}>
                        {technosIcons[icon]}
                      </article>
                    ))}
                  </div>

                  <LinkButton
                    text={"Consulter le projet"}
                    link={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                </section>
              </article>
            </div>
          ))}
        </Slider>
      </div>
    </div>
  );
};

export default HomeWorks;
