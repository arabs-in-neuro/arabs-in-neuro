import { useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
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

function isBackdropClick(event) {
  if (event.target !== event.currentTarget) return false;
  const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
  return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom;
}

function directoryPageHref(page) {
  return `${page === 1 ? "/join/" : `/join/page/${page}/`}#member-directory-title`;
}

const pageLinkClass = "rounded-md border border-cN400 bg-cWhite px-4 py-2 font-semibold text-cGreenDark hover:bg-cN100 focus-visible:outline-cGreenDark";

function PageJump({ target, page, children, rel }) {
  if (target === page || target < 1) {
    return <span aria-disabled="true" className="rounded-md border border-cN300 bg-cN100 px-3 py-2 text-cN700">{children}</span>;
  }
  return <Link href={directoryPageHref(target)} prefetch={false} rel={rel} className={pageLinkClass}>{children}</Link>;
}

function DirectoryPagination({ page, pageCount, labels, language }) {
  const count = Math.min(5, pageCount);
  const start = Math.min(Math.max(1, page - 2), pageCount - count + 1);
  const end = start + count - 1;
  const format = new Intl.NumberFormat(language);

  return (
    <nav aria-label={labels.pagination} className="mt-8 space-y-3 text-center text-sm">
      <p className="text-cN800">
        {labels.pageStatus.replace("{page}", format.format(page)).replace("{total}", format.format(pageCount))}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-2">
        {start > 1 && <span aria-hidden="true" className="px-1 text-cN800">…</span>}
        {Array.from({ length: count }, (_, index) => {
          const number = start + index;
          const label = labels.pageNumber.replace("{page}", format.format(number));
          const tile = "inline-flex h-10 min-w-9 items-center justify-center rounded-md border px-2 font-semibold";
          return number === page ? (
            <span key={number} aria-current="page" aria-label={label} className={`${tile} border-cGreenDark bg-cGreenDark text-cWhite`}>
              {format.format(number)}
            </span>
          ) : (
            <Link key={number} href={directoryPageHref(number)} prefetch={false} aria-label={label} className={`${tile} border-cN400 bg-cWhite text-cGreenDark hover:bg-cN100 focus-visible:outline-cGreenDark`}>
              {format.format(number)}
            </Link>
          );
        })}
        {end < pageCount && <span aria-hidden="true" className="px-1 text-cN800">…</span>}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <PageJump target={1} page={page}>{labels.firstPage}</PageJump>
        <PageJump target={page - 1} page={page} rel="prev">{labels.previousPage}</PageJump>
        <PageJump target={Math.min(page + 1, pageCount)} page={page} rel="next">{labels.nextPage}</PageJump>
        <PageJump target={pageCount} page={page}>{labels.lastPage}</PageJump>
      </div>
    </nav>
  );
}

export default function MemberDirectory({ members, page, pageCount }) {
  const { currentContent, preferredLanguage } = useContext(LanguageContext);
  const labels = currentContent.memberDirectory;
  const [selected, setSelected] = useState(null);
  const dialog = useRef(null);
  const opener = useRef(null);
  const pressedBackdrop = useRef(false);

  useEffect(() => {
    if (selected && !dialog.current.open) dialog.current.showModal();
  }, [selected]);

  function closeProfile() {
    pressedBackdrop.current = false;
    setSelected(null);
    opener.current?.focus();
  }

  return (
    <section aria-labelledby="member-directory-title" className="mx-auto max-w-7xl px-5 pb-20 sm:px-10 lg:px-20">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <h2 id="member-directory-title" className="scroll-mt-28 text-3xl font-extrabold text-cBlack">
          {labels.title}
        </h2>
        {!!members?.length && (
          <Link href="/join/search/" prefetch={false} className={pageLinkClass}>
            {labels.search}
          </Link>
        )}
      </div>
      {!members && <p role="status">{labels.unavailable}</p>}
      {members?.length === 0 && <p role="status">{labels.empty}</p>}
      {!!members?.length && (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {members.map((member) => (
            <li key={member.id} className="min-w-0">
              <button
                id={`member-${member.id}`}
                type="button"
                aria-haspopup="dialog"
                onClick={(event) => {
                  opener.current = event.currentTarget;
                  setSelected(member);
                }}
                className="flex h-full w-full scroll-mt-28 flex-col items-center gap-4 rounded-2xl border border-cN300 border-t-4 border-t-cGreen bg-cWhite p-5 text-center shadow-sm hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cGreenDark target:outline target:outline-2 target:outline-offset-4 target:outline-cGreenDark"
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
      {pageCount > 1 && <DirectoryPagination page={page} pageCount={pageCount} labels={labels} language={preferredLanguage} />}
      <dialog
        ref={dialog}
        lang={preferredLanguage}
        aria-labelledby="member-profile-name"
        onClose={closeProfile}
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
    </section>
  );
}
