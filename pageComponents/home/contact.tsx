"use client";

import { useState } from "react";
import {
  IcBaselineFactCheck,
  IcBaselineLocalPhone,
  IcBaselineLocationOn,
  IcBaselineMail,
  IcBaselineWhatsapp,
  IcOutlineMail,
  MdiGithub,
  MdiLinkedin,
} from "../../uikits/icons";
import { SectionTitle } from "../../uikits/sectionTitle";
import { Form, FormikProvider, useFormik } from "formik";
import { ContactFormFieldsType } from "@/types/form";
import { contactFormFields } from "@/helpers/form/fieldsArrays";
import FormikFieldProvider from "@/uikits/form";
import { FormBtn } from "@/uikits/buttons";
import { ContactValidation } from "@/helpers/form/validations";
import { toast } from "sonner";

const HomeContact = () => {
  const formik = useFormik<ContactFormFieldsType>({
    initialValues: {
      fullname: "",
      message: "",
      email: "",
    },
    onSubmit: handleSubmit,
    validateOnMount: true,
    validationSchema: ContactValidation,
  });

  const [messageSent, setMessageSent] = useState(false);

  const { isValid, isSubmitting, setSubmitting } = formik;

  async function handleSubmit(formValues: ContactFormFieldsType) {
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: getMsgToSent(formValues),
          email: formValues.email,
        }),
      });

      if (!res.ok) throw new Error("Request failed");

      setMessageSent(true);
      toast.success("Youpi!");
    } catch {
      toast.error("Une erreur est survenue!");
    } finally {
      setSubmitting(false);
    }
  }

  function getMsgToSent(formValues: ContactFormFieldsType): string {
    return (
      "Bonjour! Je suis Monsieur/Madame " +
      formValues.fullname +
      " et c'est en ayant consulté votre portfolio que je vous contact:" +
      formValues.message
    );
  }

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(label + " copié !");
    } catch {
      toast(text);
    }
  }

  return (
    <section className="home-contact" id="home-contact" data-scene>
      <div className="ct-lid">
        <section className="cp-infos">
          <SectionTitle title={"Contact"} index="05" kicker="Parlons-en" />
          <p className="ct-lead" data-reveal>
            Un projet, une idée, une question ? Écris-moi, je réponds vite.
          </p>
          <div className="ct-rows">
            <div className="ct-row" data-reveal style={{ ["--i" as string]: 0 }}>
              <span>
                <IcBaselineLocationOn />
              </span>
              <p>Cotonou , Bénin a Godomey</p>
            </div>
            <button
              type="button"
              className="ct-row"
              data-ripple
              data-reveal
              style={{ ["--i" as string]: 1 }}
              onClick={() => copy("johnsonevans686@gmail.com", "Email")}
            >
              <span>
                <IcBaselineMail />
              </span>
              <p>johnsonevans686@gmail.com</p>
              <em>Copier</em>
            </button>
            <button
              type="button"
              className="ct-row"
              data-ripple
              data-reveal
              style={{ ["--i" as string]: 2 }}
              onClick={() => copy("+229 01 94 67 73 52", "Numéro")}
            >
              <span>
                <IcBaselineLocalPhone />
              </span>
              <p>+229 01 94 67 73 52 /+229 01 46 45 11 95</p>
              <em>Copier</em>
            </button>
          </div>
          <div className="ct-socials">
            <a
              href="https://github.com/EvansUchwa"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              data-ripple
              data-magnetic="0.4"
            >
              <MdiGithub />
            </a>
            <a href="mailto:johnsonevans686@gmail.com" aria-label="Email" data-ripple data-magnetic="0.4">
              <IcOutlineMail />
            </a>
            <a
              href="https://wa.me/22994677352"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              data-ripple
              data-magnetic="0.4"
            >
              <IcBaselineWhatsapp />
            </a>
            <a
              href="https://www.linkedin.com/in/evans-djossouvi-5b81101b0"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              data-ripple
              data-magnetic="0.4"
            >
              <MdiLinkedin />
            </a>
          </div>
        </section>

        {messageSent ? (
          <section className="cp-messageSent">
            <span className="cp-check">
              <IcBaselineFactCheck />
            </span>
            <h2>Merci beaucoup pour votre prise de contact !</h2>
            <p>Je m&apos;efforcerai de vous répondre dans les plus brefs délais.</p>
            <button onClick={() => setMessageSent(false)} data-ripple>
              J&apos;ai compris
            </button>
          </section>
        ) : (
          <section className={"cp-form" + (isSubmitting ? " is-sending" : "")}>
            <FormikProvider value={formik}>
              <Form>
                {contactFormFields.map((item, i) => (
                  <FormikFieldProvider {...item} key={"contact-field-" + i} />
                ))}
                <FormBtn
                  text={
                    <>
                      <span>{isSubmitting ? "Envoi…" : "Envoyer"}</span>
                      <svg className="plane" viewBox="0 0 24 24" width="20" height="20" aria-hidden>
                        <path fill="currentColor" d="M2.6 11.1 20.3 3.4c.8-.3 1.6.5 1.2 1.3l-7.7 17.6c-.4.9-1.7.8-1.9-.1l-1.7-6.4a1 1 0 0 0-.7-.7L3.1 13c-.9-.3-1-1.5-.5-1.9z" />
                      </svg>
                    </>
                  }
                  isValid={isSubmitting ? false : isValid}
                />
              </Form>
            </FormikProvider>
          </section>
        )}
      </div>
    </section>
  );
};

export default HomeContact;
