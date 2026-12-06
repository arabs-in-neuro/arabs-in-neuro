import MemberDirectory from "@/app/components/MemberDirectory";
import MemberMap from "@/app/components/MemberMap";
import { getDirectoryPage } from "@/app/utils/memberDirectoryPages";
import JoinUsOverview from "./components/joinUsOverview";

export function getStaticProps() {
  return getDirectoryPage(1);
}

export default function OpportunitiesPage({ members, page, pageCount, memberMap }) {
  return (
    <main className="min-h-screen bg-cover bg-blend-soft-light bg-[url('/backgrounds/faq.svg')]">
      <JoinUsOverview />
      {memberMap && <div className="mx-auto mb-10 max-w-7xl px-5 sm:px-10 lg:px-20"><MemberMap map={memberMap} /></div>}
      <MemberDirectory key={page} members={members} page={page} pageCount={pageCount} />
    </main>
  );
}
