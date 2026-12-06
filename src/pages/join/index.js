import MemberDirectory from "@/app/components/MemberDirectory";
import { getDirectoryPage } from "@/app/utils/memberDirectoryPages";
import JoinUsOverview from "./components/joinUsOverview";

export function getStaticProps() {
  return getDirectoryPage(1);
}

export default function OpportunitiesPage({ members, page, pageCount }) {
  return (
    <main className="min-h-screen bg-cover bg-blend-soft-light bg-[url('/backgrounds/faq.svg')]">
      <JoinUsOverview />
      <MemberDirectory key={page} members={members} page={page} pageCount={pageCount} />
    </main>
  );
}
