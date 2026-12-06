import { readFile } from "node:fs/promises";
import { join } from "node:path";
import MemberDirectory from "@/app/components/MemberDirectory";
import JoinUsOverview from "./components/joinUsOverview";

export async function getStaticProps() {
  let members = null;
  const snapshotPath = join(process.cwd(), "public/member-directory/members.json");
  try {
    members = JSON.parse(await readFile(snapshotPath, "utf8"));
    if (!Array.isArray(members)) throw new Error("Invalid member directory snapshot");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  return { props: { members } };
}

export default function OpportunitiesPage({ members }) {
  return (
    <main className="min-h-screen bg-cover bg-blend-soft-light bg-[url('/backgrounds/faq.svg')]">
      <JoinUsOverview />
      <MemberDirectory members={members} />
    </main>
  );
}
