import { getDirectoryPage, getDirectoryPaths } from "@/app/utils/memberDirectoryPages";
import OpportunitiesPage from "../index";

export async function getStaticPaths() {
  return { paths: await getDirectoryPaths(), fallback: false };
}

export function getStaticProps({ params }) {
  if (!/^[1-9]\d*$/.test(params.page) || params.page === "1") return { notFound: true };
  return getDirectoryPage(Number(params.page));
}

export default OpportunitiesPage;
