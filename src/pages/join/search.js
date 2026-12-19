import { useContext, useMemo, useRef, useState } from "react";
import Link from "next/link";
import LanguageContext from "@/context/LanguageContext";
import MemberMap from "@/app/components/MemberMap";
import MemberProfileDialog from "@/app/components/MemberProfileDialog";
import { getDirectorySearchIndex, getMemberMap } from "@/app/utils/memberDirectoryPages";

const batchSize = 24;

function normalizeSearch(text) {
  return text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
}

export async function getStaticProps() {
  const [entries, memberMap] = await Promise.all([getDirectorySearchIndex(), getMemberMap()]);
  return { props: { entries, memberMap: entries ? memberMap : null } };
}

function filterChoices(values, language) {
  const choices = new Map();
  for (const label of values.filter(Boolean)) {
    const value = normalizeSearch(label);
    if (!choices.has(value)) choices.set(value, label);
  }
  return [...choices].sort(([, a], [, b]) => a.localeCompare(b, language));
}

function DirectoryFilters({ title, choices, selection, onChange }) {
  if (!choices.length) return null;
  return (
    <fieldset className="min-w-0 rounded-md border border-cN300 bg-cWhite px-4 pb-3">
      <legend className="px-1 font-semibold text-cBlack">{title}</legend>
      <div className="max-h-48 space-y-1 overflow-y-auto">
        {choices.map(([value, label]) => (
          <label key={value} className="flex min-h-8 items-center gap-2 py-1 text-sm text-cN900">
            <input
              type="checkbox"
              checked={selection.includes(value)}
              onChange={(event) => onChange(event.target.checked ? [...selection, value] : selection.filter((item) => item !== value))}
              className="h-4 w-4 shrink-0 accent-cGreenDark"
            />
            <span dir="auto" className="break-words">{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function MemberSearchPage({ entries, memberMap }) {
  const { currentContent, preferredLanguage } = useContext(LanguageContext);
  const labels = currentContent.memberDirectory;
  const [selected, setSelected] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [profileUnavailable, setProfileUnavailable] = useState(false);
  const opener = useRef(null);
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(batchSize);
  const [stages, setStages] = useState([]);
  const [reasons, setReasons] = useState([]);
  const searchableEntries = useMemo(() => entries?.map((entry) => ({
    ...entry,
    searchText: normalizeSearch([entry.name, entry.affiliation, ...entry.researchFields, ...entry.keywords].join(" ")),
    stage: normalizeSearch(entry.position),
    contactReasons: entry.availableTo.map(normalizeSearch),
  })), [entries]);
  const stageChoices = useMemo(() => filterChoices(entries?.map(({ position }) => position) ?? [], preferredLanguage), [entries, preferredLanguage]);
  const reasonChoices = useMemo(() => filterChoices(entries?.flatMap(({ availableTo }) => availableTo) ?? [], preferredLanguage), [entries, preferredLanguage]);
  const terms = normalizeSearch(query).trim().split(/\s+/).filter(Boolean);
  const filtering = Boolean(terms.length || stages.length || reasons.length);
  const matches = filtering
    ? (searchableEntries ?? []).filter(({ searchText, stage, contactReasons }) =>
      terms.every((term) => searchText.includes(term)) &&
      (!stages.length || stages.includes(stage)) &&
      (!reasons.length || reasons.some((reason) => contactReasons.includes(reason))))
    : [];

  async function openProfile(event, id) {
    if (loadingProfile) return;
    opener.current = event.currentTarget;
    setLoadingProfile(true);
    setProfileUnavailable(false);
    try {
      const response = await fetch("/member-directory/members.json");
      if (!response.ok) throw new Error("Could not load member profiles");
      const members = await response.json();
      const member = members.find((profile) => profile.id === id);
      if (!member) throw new Error("Member profile unavailable");
      setSelected(member);
    } catch {
      setProfileUnavailable(true);
    } finally {
      setLoadingProfile(false);
    }
  }

  return (
    <main className="min-h-screen bg-cover bg-blend-soft-light bg-[url('/backgrounds/faq.svg')]">
      <section className="mx-auto max-w-4xl space-y-6 px-5 py-12 sm:px-10">
        <Link href="/members/#member-directory-title" className="inline-block font-semibold text-cGreenDark underline">
          {labels.backToDirectory}
        </Link>
        {memberMap && <MemberMap map={memberMap} />}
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
              <div className="grid gap-3 sm:grid-cols-2">
                <DirectoryFilters title={labels.academicStage} choices={stageChoices} selection={stages} onChange={(next) => {
                  setStages(next);
                  setVisible(batchSize);
                }} />
                <DirectoryFilters title={labels.contactReasons} choices={reasonChoices} selection={reasons} onChange={(next) => {
                  setReasons(next);
                  setVisible(batchSize);
                }} />
              </div>
            </div>
            {filtering && (
              <p role="status" className="text-sm text-cN800">
                {matches.length
                  ? labels.searchResults.replace("{shown}", Math.min(visible, matches.length)).replace("{total}", matches.length)
                  : labels.noResults}
              </p>
            )}
            {profileUnavailable && <p role="alert">{labels.unavailable}</p>}
            {!!matches.length && (
              <ul className="divide-y divide-cN300 rounded-xl border border-cN300 bg-cWhite shadow-sm">
                {matches.slice(0, visible).map(({ id, name, position, affiliation, researchFields, keywords }) => (
                  <li key={id}>
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      aria-disabled={loadingProfile}
                      onClick={(event) => openProfile(event, id)}
                      className="block w-full rounded-xl p-4 text-start hover:bg-cN100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cGreenDark"
                    >
                      <span dir="auto" className="block break-words font-bold text-cGreenDark underline">{name}</span>
                      {position && <span dir="auto" className="mt-1 block break-words text-sm text-cN800">{position}</span>}
                      {affiliation && <span dir="auto" className="mt-1 block break-words text-sm text-cN800">{affiliation}</span>}
                      {!!researchFields.length && <span dir="auto" className="mt-1 block break-words text-sm text-cN800">{researchFields.join(" · ")}</span>}
                      {!!keywords.length && <span dir="auto" className="mt-1 block break-words text-sm text-cN800">{keywords.join(" · ")}</span>}
                    </button>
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
        <MemberProfileDialog selected={selected} opener={opener} onClose={() => setSelected(null)} />
      </section>
    </main>
  );
}
