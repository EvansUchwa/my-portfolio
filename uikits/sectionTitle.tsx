import { SectionTitlePropsType } from "@/types/others";

export function SectionTitle({ title, index, kicker }: SectionTitlePropsType) {
  return (
    <h2 className="sectionTitle" data-reveal>
      <span className="st-meta" aria-hidden>
        {index && <span className="st-num">{index}</span>}
        <span className="st-line" />
        {kicker && <span className="st-kicker">{kicker}</span>}
      </span>
      <span className="st-mask">
        <span className="st-text">{title}</span>
      </span>
    </h2>
  );
}
