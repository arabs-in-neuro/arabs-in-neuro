import React, { useContext, useEffect, useRef, useState } from "react";
import Script from "next/script";
import LanguageContext from "../../../context/LanguageContext";

const endpoint = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT;
const siteKey = "0x4AAAAAAG2ujeA8wGHmRaFu";
const expires = ["expired-callback", "timeout-callback", "error-callback"];

const FormComponent = () => {
  const languageContext = useContext(LanguageContext);
  const { currentContent } = languageContext;
  const {
    name,
    email,
    subject,
    message,
    captchaMath,
    submit,
    incorrectCaptcha,
    messageReceived,
  } = currentContent.contact;
  const widget = useRef(null);
  const widgetId = useRef(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [token, setToken] = useState("");
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [captcha, setCaptcha] = useState("");
  const [submittedMessage, setSubmittedMessage] = useState("");

  useEffect(() => {
    if (endpoint) return;
    const urlParams = new URLSearchParams(window.location.search);
    const submittedParam = urlParams.get("submitted");

    if (submittedParam === "true") {
      setSubmittedMessage(messageReceived);
    }
  }, []);

  useEffect(() => {
    if (!endpoint || !scriptReady) return;
    const turnstile = window.turnstile;
    widgetId.current = turnstile.render(widget.current, {
      sitekey: siteKey,
      action: "contact",
      callback: setToken,
      ...Object.fromEntries(expires.map((name) => [name, () => setToken("")])),
    });
    return () => { turnstile.remove(widgetId.current); };
  }, [scriptReady]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (endpoint) {
      if (!token || sending) return;
      const form = event.currentTarget;
      setSending(true);
      setSubmitError(false);
      setSubmittedMessage("");
      try {
        const fields = Object.fromEntries(new FormData(form));
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...fields, token }),
          signal: AbortSignal.timeout(40000),
        });
        if (response.status !== 204) throw new Error("Message was not saved");
        form.reset();
        setSubmittedMessage(messageReceived);
      } catch {
        setSubmitError(true);
      } finally {
        setToken("");
        window.turnstile.reset(widgetId.current);
        setSending(false);
      }
      return;
    }
    if (captcha !== "5") {
      alert(incorrectCaptcha);
      return false;
    }
    window.submitted = true;
    event.target.submit();
    alert(messageReceived);
    setSubmittedMessage(messageReceived);
  };

  return (
    <div className="lg:w-1/2">
      <div className="publications">
        {!endpoint && <iframe
          name="hidden_iframe"
          id="hidden_iframe"
          style={{ display: "none" }}
          onLoad={() => {
            if (window.submitted) {
              window.location = "?submitted=true";
            }
          }}
        ></iframe>}

        <form
          id="contactform"
          action={endpoint ? undefined : "https://docs.google.com/forms/d/e/1FAIpQLSdF6btSqvrYiskbvssC3O74JIVhe-hpbyALAcNN9sf2eZRjCA/formResponse"}
          method="post"
          target={endpoint ? undefined : "hidden_iframe"}
          onSubmit={handleSubmit}
          className="max-w-lg mx-auto"
        >
          <div className="grid grid-cols-1 gap-5">
            <div>
              <label htmlFor="name" className="font-bold">
                {name}
              </label>
              <input
                type="text"
                className="form-control border-cN300 shadow-md p-2 rounded-md my-2 w-full"
                id="name"
                placeholder={name}
                name={endpoint ? "name" : "entry.435430897"}
                maxLength={120}
                required
              />
            </div>
            <div>
              <label htmlFor="email" className="font-bold">
                {email}
              </label>
              <input
                type="email"
                className="form-control border-gray-300 shadow-md p-2 rounded-md my-2 w-full"
                id="email"
                placeholder={email}
                name={endpoint ? "email" : "entry.86580912"}
                maxLength={254}
                required
              />
            </div>
            <div>
              <label htmlFor="subject" className="font-bold">
                {subject}
              </label>
              <input
                type="text"
                className="form-control border-cN300 shadow-md p-2 rounded-md my-2 w-full"
                id="subject"
                placeholder={subject}
                name={endpoint ? "subject" : "entry.1456137451"}
                maxLength={200}
              />
            </div>
            <div>
              <label htmlFor="message" className="font-bold">
                {message}
              </label>
              <textarea
                rows="5"
                className="form-control border-cN300 shadow-md p-2 rounded-md my-2 w-full"
                id="message"
                placeholder={message}
                name={endpoint ? "message" : "entry.1141301720"}
                maxLength={5000}
                required
              ></textarea>
            </div>
          </div>

          {endpoint ? (
            <div className="mt-4">
              <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={() => setScriptReady(true)} onError={() => setSubmitError(true)} />
              <div ref={widget} />
            </div>
          ) : (
          <div>
            <label htmlFor="captcha" className="font-bold">
              {captchaMath}
            </label>
            <input
              type="text"
              className="form-control border-cN300 shadow-md p-2 rounded-md my-2 w-full"
              id="captcha"
              placeholder="3 + 2"
              name="entry.203517468"
              onChange={(e) => setCaptcha(e.target.value)}
              required
            />
          </div>

          )}
          <div className="flex justify-center items-center mt-4">
            <button
              className="w-full flex items-center justify-center bg-cGreen text-white px-5 py-2 rounded-md"
              type="submit"
              disabled={Boolean(endpoint && (!token || sending))}
            >
              {submit}
              <img className="ml-2" src="/icons/send.svg" alt="send" />
            </button>
          </div>
          {submitError && <p role="alert" className="mt-4 text-cRedDark">{currentContent.contact.submitError}</p>}
          {submittedMessage && (
            <div role="status" className="flex justify-center items-center bg-green-200 text-green-800 p-3 my-4">
              {messageReceived}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default FormComponent;
