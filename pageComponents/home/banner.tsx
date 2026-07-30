"use client";

import Image from "next/image";
import { Typewriter } from "react-simple-typewriter";
import { LinkButton } from "../../uikits/other";
import { redirectToResume } from "@/helpers/others";

const HomeBanner = () => {
  return (
    <div className="home-banner" id="home-banner">
      <div className="hb-presentation">
        <section className="hbp-text">
          <section>
            <h1 className="notranslate">Evans Djossouvi</h1>
            <b>
              Développeur Web <br />{" "}
              <strong className="notranslate">
                <Typewriter
                  words={["Front-end", "Back-end"]}
                  loop={false}
                  cursor
                  cursorStyle="<>"
                  typeSpeed={250}
                  deleteSpeed={80}
                  delaySpeed={1000}
                />
              </strong>
              .
            </b>
          </section>

          <section className="hpp-contactBtn">
            <LinkButton text={"Me contacter"} link={"#home-contact"} />
            <LinkButton
              text={"Mon Cv"}
              isOutline={true}
              link={"#"}
              onClick={() => redirectToResume()}
            />
          </section>
        </section>

        <section className="hbp-image">
          <Image
            src="/img/metable.webp"
            alt="Evans Djossouvi, développeur web fullstack"
            width={720}
            height={900}
            priority
            sizes="(max-width: 512px) 90vw, 40vw"
          />
        </section>
      </div>
    </div>
  );
};

export default HomeBanner;
