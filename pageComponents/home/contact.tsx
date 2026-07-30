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

  return (
    <div className="home-contact" id="home-contact">
      <section className="cp-infos">
        <SectionTitle title={"Contact"} />
        <div>
          <p>
            <span>
              <IcBaselineLocationOn />
            </span>
            Cotonou , Bénin a Godomey
          </p>
          <p>
            <span>
              <IcBaselineMail />
            </span>
            johnsonevans686@gmail.com
          </p>
          <p>
            <span>
              <IcBaselineLocalPhone />
            </span>
            +229 01 94 67 73 52 /+229 01 46 45 11 95
          </p>
        </div>
        <section>
          <a
            href="https://github.com/EvansUchwa"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
          >
            <MdiGithub />
          </a>
          <a href="mailto:johnsonevans686@gmail.com" aria-label="Email">
            <IcOutlineMail />
          </a>
          <a
            href="https://wa.me/22994677352"
            target="_blank"
            rel="noopener noreferrer"
            className="whatsappColor"
            aria-label="WhatsApp"
          >
            <IcBaselineWhatsapp />
          </a>
          <a
            href="https://www.linkedin.com/in/evans-djossouvi-5b81101b0"
            target="_blank"
            rel="noopener noreferrer"
            className="whatsappColor"
            aria-label="LinkedIn"
          >
            <MdiLinkedin />
          </a>
        </section>
      </section>

      {messageSent ? (
        <section className="cp-messageSent">
          <IcBaselineFactCheck />
          <h2>Merci beaucoup pour votre prise de contact !</h2>
          <p>
            Je m&apos;efforcerai de vous répondre dans les plus brefs délais.
          </p>
          <button onClick={() => setMessageSent(false)}>J&apos;ai compris</button>
        </section>
      ) : (
        <section className="cp-form">
          <FormikProvider value={formik}>
            <Form>
              {contactFormFields.map((item, i) => (
                <FormikFieldProvider {...item} key={"contact-field-" + i} />
              ))}
              <FormBtn
                text={isSubmitting ? "..." : "Envoyer"}
                isValid={isSubmitting ? false : isValid}
              />
            </Form>
          </FormikProvider>
        </section>
      )}
    </div>
  );
};

export default HomeContact;
