import { useContext, useEffect, useRef, useState } from "react";
import LanguageContext from "@/context/LanguageContext";

const logo = "/logo/round_logo.png";

export function MemberPhoto({ photo, large = false }) {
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

export function MemberName({ member }) {
  return (
    <>
      {member.name}{" "}
      {member.pronouns && <span className="text-sm font-normal text-cN800">({member.pronouns})</span>}
    </>
  );
}

function isBackdropClick(event) {
  if (event.target !== event.currentTarget) return false;
  const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
  return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom;
}

export default function MemberProfileDialog({ selected, opener, onClose }) {
  const { currentContent, preferredLanguage } = useContext(LanguageContext);
  const labels = currentContent.memberDirectory;
  const dialog = useRef(null);
  const pressedBackdrop = useRef(false);

  useEffect(() => {
    if (selected && !dialog.current.open) {
      dialog.current.scrollTop = 0;
      dialog.current.showModal();
    }
  }, [selected]);

  return (
    <dialog
      ref={dialog}
      lang={preferredLanguage}
      aria-labelledby="member-profile-name"
      onClose={() => {
        pressedBackdrop.current = false;
        onClose();
        opener.current?.focus();
      }}
      onPointerDown={(event) => { pressedBackdrop.current = isBackdropClick(event); }}
      onClick={(event) => {
        if (pressedBackdrop.current && isBackdropClick(event)) dialog.current.close();
        pressedBackdrop.current = false;
      }}
      className="m-auto max-h-[85vh] w-[calc(100%_-_2rem)] max-w-xl overflow-y-auto rounded-2xl border border-cN300 bg-cWhite p-6 text-cBlack shadow-xl backdrop:bg-cBlack/60 sm:p-8"
    >
      {selected && (
        <article className="space-y-6 break-words">
          <div className="flex justify-end">
            <button
              type="button"
              autoFocus
              aria-label={labels.close}
              onClick={() => dialog.current.close()}
              className="grid h-11 w-11 place-items-center rounded-md border border-cN400 text-2xl leading-none hover:bg-cN100 focus-visible:outline-cGreenDark"
            >
              <span aria-hidden="true">×</span>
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
          {!!selected.researchFields?.length && (
            <div>
              <h4 className="font-bold text-cGreenDark">{labels.field}</h4>
              <ul className="mt-2 flex flex-wrap gap-2">
                {selected.researchFields.map((field) => (
                  <li key={field} dir="auto" className="rounded-full bg-cN100 px-3 py-1 text-sm">{field}</li>
                ))}
              </ul>
            </div>
          )}
          {!!selected.keywords?.length && (
            <div>
              <h4 className="font-bold text-cGreenDark">{labels.keywords}</h4>
              <ul className="mt-2 flex flex-wrap gap-2">
                {selected.keywords.map((keyword) => (
                  <li key={keyword} dir="auto" className="rounded-full bg-cPinkLight px-3 py-1 text-sm">{keyword}</li>
                ))}
              </ul>
            </div>
          )}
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
              {selected.website && <a href={selected.website} target="_blank" rel="noopener noreferrer" className="underline">{labels.website}</a>}
              {selected.email && <a dir="ltr" href={`mailto:${encodeURIComponent(selected.email).replace("%40", "@")}`} target="_blank" rel="noopener noreferrer" className="min-w-0 break-all underline">{selected.email}</a>}
            </div>
          )}
        </article>
      )}
    </dialog>
  );
}
