import { useContext, useRef, useState } from "react";
import Link from "next/link";
import LanguageContext from "@/context/LanguageContext";
import MemberProfileDialog, { MemberName, MemberPhoto } from "./MemberProfileDialog";

function directoryPageHref(page) {
  return `${page === 1 ? "/members/" : `/join/page/${page}/`}#member-directory-title`;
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
  const opener = useRef(null);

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
      <MemberProfileDialog selected={selected} opener={opener} onClose={() => setSelected(null)} />
    </section>
  );
}
