import { useContext, useEffect, useRef, useState } from "react";
import LanguageContext from "@/context/LanguageContext";

const logo = "/logo/round_logo.png";

function MemberPhoto({ photo, large = false }) {
  const [failedPhoto, setFailedPhoto] = useState(null);
  const showPhoto = photo && photo !== failedPhoto;

  return (
    <div className={`grid aspect-square shrink-0 place-items-center overflow-hidden rounded-full border border-cN200 bg-cN100 ${large ? "w-28 sm:w-36" : "w-24"}`}>
      <img
        src={showPhoto ? photo : logo}
        alt=""
        loading={large ? "eager" : "lazy"}
        onError={showPhoto ? () => setFailedPhoto(photo) : undefined}
        className={showPhoto ? "h-full w-full object-cover" : "h-3/4 w-3/4 object-contain"}
      />
    </div>
  );
}

function MemberName({ member }) {
  return (
    <>
      {member.name}{" "}
      {member.pronouns && <span className="text-sm font-normal text-cN800">({member.pronouns})</span>}
    </>
  );
}

export default function MemberDirectory() {
  const { currentContent, preferredLanguage } = useContext(LanguageContext);
  const labels = currentContent.memberDirectory;
  const [members, setMembers] = useState(null);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState(null);
  const dialog = useRef(null);
  const opener = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadMembers() {
      try {
        const response = await fetch("/member-directory/members.json", {
          signal: controller.signal,
          cache: "no-cache",
        });
        if (!response.ok) throw new Error("Directory unavailable");
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("Invalid directory");
        if (!controller.signal.aborted) setMembers(data);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }

    loadMembers();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (selected && !dialog.current.open) dialog.current.showModal();
  }, [selected]);

  function closeProfile() {
    setSelected(null);
    opener.current?.focus();
  }

  return (
    <section aria-labelledby="member-directory-title" className="mx-auto max-w-7xl px-5 pb-20 sm:px-10 lg:px-20">
      <h2 id="member-directory-title" className="mb-7 text-3xl font-extrabold text-cBlack">
        {labels.title}
      </h2>
      {failed && <p role="status">{labels.unavailable}</p>}
      {!failed && !members && <p role="status">{labels.loading}</p>}
      {members?.length === 0 && <p role="status">{labels.empty}</p>}
      {!!members?.length && (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {members.map((member) => (
            <li key={member.id} className="min-w-0">
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={(event) => {
                  opener.current = event.currentTarget;
                  setSelected(member);
                }}
                className="flex h-full w-full flex-col items-center gap-4 rounded-2xl border border-cN300 border-t-4 border-t-cGreen bg-cWhite p-5 text-center shadow-sm hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cGreenDark"
              >
                <MemberPhoto photo={member.photo} />
                <span dir="auto" className="w-full break-words text-xl font-bold text-cBlack">
                  <MemberName member={member} />
                </span>
                <span dir="auto" className="w-full break-words text-sm text-cN800">
                  {member.position && <span className="block font-semibold text-cGreenDark">{member.position}</span>}
                  {member.affiliation && <span className="mt-1 block">{member.affiliation}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <dialog
        ref={dialog}
        lang={preferredLanguage}
        aria-labelledby="member-profile-name"
        onClose={closeProfile}
        className="m-auto max-h-[85vh] w-[calc(100%_-_2rem)] max-w-xl overflow-y-auto rounded-2xl border border-cN300 bg-cWhite p-6 text-cBlack shadow-xl backdrop:bg-cBlack/60 sm:p-8"
      >
        {selected && (
          <article className="space-y-6 break-words">
            <div className="flex justify-end">
              <button
                type="button"
                autoFocus
                onClick={() => dialog.current.close()}
                className="rounded-md border border-cN400 px-3 py-2 text-sm font-semibold hover:bg-cN100 focus-visible:outline-cGreenDark"
              >
                {labels.close}
              </button>
            </div>
            <header className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-start">
              <MemberPhoto key={selected.id} photo={selected.photo} large />
              <div dir="auto" className="min-w-0">
                <h3 id="member-profile-name" className="text-2xl font-extrabold">
                  <MemberName member={selected} />
                </h3>
                {selected.position && <p className="mt-1 font-semibold text-cGreenDark">{selected.position}</p>}
                {selected.affiliation && <p className="text-cN800">{selected.affiliation}</p>}
              </div>
            </header>
            {selected.bio && <p dir="auto" className="whitespace-pre-line">{selected.bio}</p>}
            {!!selected.availableTo.length && (
              <div>
                <h4 className="font-bold text-cGreenDark">{labels.availableTo}</h4>
                <ul className="mt-2 list-inside list-disc space-y-1">
                  {selected.availableTo.map((option) => <li key={option} dir="auto">{option}</li>)}
                </ul>
              </div>
            )}
            {(selected.website || selected.email) && (
              <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-cN300 pt-4 text-sm font-semibold text-cGreenDark">
                {selected.website && <a href={selected.website} className="underline">{labels.website}</a>}
                {selected.email && <a dir="ltr" href={`mailto:${encodeURIComponent(selected.email).replace("%40", "@")}`} className="min-w-0 break-all underline">{selected.email}</a>}
              </div>
            )}
          </article>
        )}
      </dialog>
    </section>
  );
}
