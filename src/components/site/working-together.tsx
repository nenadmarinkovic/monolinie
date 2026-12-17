import { ASIDE, BODY, GRID, MAIN, NEXT_BLOCK, TITLE } from "@/components/site/styles";
import { getText } from "@/lib/lang";
import { TOGETHER } from "@/text/home";

export async function WorkingTogether() {
  const t = await getText(TOGETHER);

  return (
    <div className={`${NEXT_BLOCK} ${GRID} gap-y-14`}>
      <div className={`${ASIDE} max-lg:col-span-full`}>
        <h3 className="font-serif text-[clamp(30px,3.1vw,46px)] leading-[1.1] tracking-[-0.02em] text-balance">{t.title}</h3>
        <p className={`mt-5 max-w-[26em] text-pretty max-lg:max-w-[38em] ${BODY}`}>{t.text}</p>
      </div>
      <ul className={`${MAIN} grid max-lg:col-span-full max-lg:col-start-1 grid-cols-2 gap-x-[clamp(28px,4vw,64px)] gap-y-[clamp(40px,4.4vw,64px)] max-sm:grid-cols-1`}>
        {t.facts.map((fact) => (
          <li key={fact.title}>
            <h4 className={`text-balance ${TITLE}`}>{fact.title}</h4>
            <p className={`mt-3 max-w-[26em] text-pretty ${BODY}`}>{fact.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
