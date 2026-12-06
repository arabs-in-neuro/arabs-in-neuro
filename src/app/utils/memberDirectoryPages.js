import { readFile } from "node:fs/promises";
import { join } from "node:path";

const pageSize = 12;

async function readSnapshot(file) {
  try {
    return JSON.parse(await readFile(join(process.cwd(), "public/member-directory", file), "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

async function readMembers() {
  const members = await readSnapshot("members.json");
  if (members !== null && !Array.isArray(members)) throw new Error("Invalid member directory snapshot");
  return members;
}

export function getMemberMap() {
  return readSnapshot("map.json");
}

function countPages(members) {
  return Math.max(1, Math.ceil((members?.length ?? 0) / pageSize));
}

export async function getDirectoryPaths() {
  const members = await readMembers();
  return Array.from({ length: countPages(members) - 1 }, (_, index) => ({
    params: { page: String(index + 2) },
  }));
}

export async function getDirectoryPage(page) {
  const members = await readMembers();
  const pageCount = countPages(members);
  if (!Number.isSafeInteger(page) || page < 1 || page > pageCount) return { notFound: true };

  return {
    props: {
      members: members ? members.slice((page - 1) * pageSize, page * pageSize) : null,
      page,
      pageCount,
      memberMap: page === 1 && members ? await getMemberMap() : null,
    },
  };
}

export async function getDirectorySearchIndex() {
  const members = await readMembers();
  return members?.map(({ id, name, researchFields = [], keywords = [], position = "", availableTo = [] }, index) => ({
    id,
    name,
    researchFields,
    keywords,
    position,
    availableTo,
    page: Math.floor(index / pageSize) + 1,
  })) ?? null;
}
