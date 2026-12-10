import { FormBtnPropsType } from "@/types/form";

export function FormBtn(props: FormBtnPropsType) {
  const { text, isValid } = props;
  return (
    <div className="formBtn">
      <button type="submit" disabled={!isValid} data-ripple>
        {text}
      </button>
    </div>
  );
}
