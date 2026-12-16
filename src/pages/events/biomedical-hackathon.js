import { useContext } from "react";
import Head from "next/head";
import LanguageContext from "@/context/LanguageContext";

const assetPath = "/assets/events/biomedical-hackathon";
const fundingPartners = [
  ["British Council", `${assetPath}/british-council.png`],
  ["Aston University", `${assetPath}/aston-university.png`],
];
const partnerGroups = [
  [["WeBios Lab", `${assetPath}/webios.png`]],
  [["HERBioLab", `${assetPath}/herbiolab.png`]],
  [["Egyptian Neuroscience Network", `${assetPath}/enn.png`]],
  [["Arab Academy for Science, Technology and Maritime Transport", `${assetPath}/aastmt.png`]],
  fundingPartners,
  [["NeuroPawn", `${assetPath}/neuropawn.png`]],
];

export default function BiomedicalHackathonPage() {
  const { currentContent } = useContext(LanguageContext);
  const copy = currentContent.biomedicalHackathon;

  return (
    <main className="bg-cover bg-blend-soft-light bg-[url('/backgrounds/opportunities.svg')]">
      <Head>
        <title>{copy.title}</title>
        <meta name="description" content={copy.intro} />
      </Head>
      <div className="mx-auto max-w-7xl px-5 py-10 md:px-10 md:py-20 lg:px-20">
        <div className="grid gap-8 md:grid-cols-3 md:gap-10">
          <div className="space-y-4 md:col-span-2">
            <h1 className="text-4xl font-extrabold text-cBlack">{copy.title}</h1>
            <p className="text-lg font-bold text-cRed">{copy.location}</p>
            <p className="text-cBlack">{copy.intro}</p>
            <section className="space-y-3 pt-4">
              <h2 className="text-2xl font-extrabold text-cBlack">{copy.programTitle}</h2>
              <p className="text-cBlack">{copy.program}</p>
            </section>
          </div>
          <section className="self-start space-y-3 rounded-md bg-cRed p-5 text-cWhite shadow-md">
            <h2 className="text-xl font-extrabold">{copy.teamTitle}</h2>
            <p>{copy.teams}</p>
            <p className="font-semibold">{copy.registration}</p>
          </section>
        </div>

        <section className="mt-12 space-y-4">
          <h2 className="text-2xl font-extrabold text-cBlack">{copy.partners}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {partnerGroups.map((partners, index) => {
              const isFunding = partners === fundingPartners;
              return (
                <div key={partners[0][0]} className="space-y-4 rounded-md bg-cWhite p-5 shadow-sm">
                  <h3 className="font-bold text-cBlack">{copy.roles[index]}</h3>
                  <ul className={isFunding ? "flex flex-col gap-8" : ""}>
                    {partners.map(([name, logo]) => (
                      <li key={name} className="max-w-full">
                        <img src={logo} alt={name} loading="lazy" className={`${isFunding ? "h-16 w-48" : "h-24 w-72"} max-w-full object-contain object-left rtl:object-right`} />
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
