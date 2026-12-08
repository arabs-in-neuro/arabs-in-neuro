import { useContext } from "react";
import Head from "next/head";
import Link from "next/link";
import LanguageContext from "@/context/LanguageContext";

export default function SfnSocialPage() {
  const { currentContent } = useContext(LanguageContext);
  const title = currentContent.navbar.sfnSocial;
  const { intro, history, photoTitle, photo2025, organize, invitation, join } =
    currentContent.sfnSocial;

  return (
    <main className="bg-cover bg-blend-soft-light bg-[url('/backgrounds/opportunities.svg')]">
      <Head>
        <title>{title}</title>
        <meta name="description" content={intro} />
      </Head>
      <div className="mx-auto max-w-7xl px-5 py-10 md:px-10 md:py-20 lg:px-20">
        <div className="grid gap-8 md:grid-cols-3 md:gap-10">
          <div className="space-y-4 md:col-span-2">
            <h1 className="text-4xl font-extrabold text-cBlack">{title}</h1>
            <p className="text-lg font-bold text-cRed">{intro}</p>
            <p className="text-cBlack">{history}</p>
          </div>
          <section className="self-start space-y-3 rounded-md bg-cRed p-5 text-cWhite shadow-md">
            <h2 className="text-xl font-extrabold">{organize}</h2>
            <p>{invitation}</p>
            <Link
              href="/join/#membership-form"
              className="inline-block rounded-md bg-cWhite px-4 py-2 font-semibold text-cBlack hover:bg-cN200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cWhite"
            >
              {join}
            </Link>
          </section>
        </div>

        <section className="mt-12 space-y-4">
          <h2 className="text-2xl font-extrabold text-cBlack">{photoTitle}</h2>
          <figure>
            <img
              src="/assets/events/sfn-social/2025.webp"
              width={1800}
              height={701}
              alt={photo2025}
              className="h-auto w-full rounded-md"
            />
          </figure>
        </section>
      </div>
    </main>
  );
}
