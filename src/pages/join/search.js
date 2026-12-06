import { useContext, useMemo, useState } from "react";
import Link from "next/link";
import LanguageContext from "@/context/LanguageContext";
import { getDirectorySearchIndex } from "@/app/utils/memberDirectoryPages";

const batchSize = 24;

function normalizeSearch(text) {
  return text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
}

export async function getStaticProps() {
  return { props: { entries: await getDirectorySearchIndex() } };
}

export default function MemberSearchPage({ entries }) {
  const { currentContent } = useContext(LanguageContext);
  const labels = currentContent.memberDirectory;
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(batchSize);
  const searchableEntries = useMemo(() => entries?.map((entry) => ({
    ...entry,
    searchText: normalizeSearch([entry.name, ...entry.researchFields, ...entry.keywords].join(" ")),
  })), [entries]);
  const terms = normalizeSearch(query).trim().split(/\s+/).filter(Boolean);
  const matches = terms.length
    ? (searchableEntries ?? []).filter(({ searchText }) => terms.every((term) => searchText.includes(term)))
    : [];

  return (
    <main className="min-h-screen bg-cover bg-blend-soft-light bg-[url('/backgrounds/faq.svg')]">
      <section className="mx-auto max-w-4xl space-y-6 px-5 py-12 sm:px-10">
        <Link href="/join/#member-directory-title" className="inline-block font-semibold text-cGreenDark underline">
          {labels.backToDirectory}
        </Link>
        <h1 className="text-3xl font-extrabold text-cBlack">{labels.search}</h1>
        {entries ? (
          <>
            <div role="search" className="space-y-2">
              <label htmlFor="member-search" className="block font-semibold text-cBlack">
                {labels.searchLabel}
              </label>
              <input
                id="member-search"
                type="search"
                dir="auto"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setVisible(batchSize);
                }}
                className="w-full rounded-md border border-cN600 bg-cWhite px-4 py-3 text-cBlack focus-visible:outline-cGreenDark"
              />
            </div>
            {terms.length > 0 && (
              <p role="status" className="text-sm text-cN800">
                {matches.length
                  ? labels.searchResults.replace("{shown}", Math.min(visible, matches.length)).replace("{total}", matches.length)
                  : labels.noResults}
              </p>
            )}
            {!!matches.length && (
              <ul className="divide-y divide-cN300 rounded-xl border border-cN300 bg-cWhite shadow-sm">
                {matches.slice(0, visible).map(({ id, name, page, researchFields, keywords }) => (
                  <li key={id}>
                    <Link
                      href={`${page === 1 ? "/join/" : `/join/page/${page}/`}#member-${id}`}
                      prefetch={false}
                      className="block rounded-xl p-4 hover:bg-cN100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cGreenDark"
                    >
                      <span dir="auto" className="block break-words font-bold text-cGreenDark underline">{name}</span>
                      {!!researchFields.length && <span dir="auto" className="mt-1 block break-words text-sm text-cN800">{researchFields.join(" · ")}</span>}
                      {!!keywords.length && <span dir="auto" className="mt-1 block break-words text-sm text-cN800">{keywords.join(" · ")}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {matches.length > visible && (
              <button
                type="button"
                onClick={() => setVisible(visible + batchSize)}
                className="rounded-md border border-cN400 bg-cWhite px-4 py-2 font-semibold text-cGreenDark hover:bg-cN100 focus-visible:outline-cGreenDark"
              >
                {labels.moreResults}
              </button>
            )}
          </>
        ) : <p role="status">{labels.unavailable}</p>}
      </section>
    </main>
  );
}
