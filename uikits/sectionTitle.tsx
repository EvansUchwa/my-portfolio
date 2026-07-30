import { SectionTitlePropsType } from "@/types/others";

export function SectionTitle({ title }: SectionTitlePropsType) {
  return (
    <h2 className="sectionTitle">
      <sup>{title} </sup>
      {title}
    </h2>
  );
}
