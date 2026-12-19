"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calculator, Layers, Plus, ShieldCheck } from "lucide-react";
import { LEARN_TOPICS } from "@/data/catalog";
import type { LearnTopic } from "@/types/store";

function TopicIcon({ iconName }: { iconName: LearnTopic["iconName"] }) {
  switch (iconName) {
    case "shield":
      return <ShieldCheck className="size-4" />;
    case "layers":
      return <Layers className="size-4" />;
    case "calculator":
      return <Calculator className="size-4" />;
  }
}

export function LearnSection() {
  const [openId, setOpenId] = useState<string>(LEARN_TOPICS[0].id);

  return (
    <section id="learn" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
      <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 lg:gap-14">
        <div className="md:col-span-5">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-neutral-100 shadow-sm">
            <Image
              src="/images/learn-flatlay.jpg"
              alt="Shri Hari Enterprises paint tin, shade cards, and raw pigment flatlay"
              fill
              className="object-cover"
            />
          </div>
        </div>

        <div className="md:col-span-7">
          <h2 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-[34px]">
            Learn about Coatings
          </h2>

          <div className="mt-6 divide-y divide-neutral-200">
            {LEARN_TOPICS.map((topic) => {
              const isOpen = openId === topic.id;
              return (
                <div key={topic.id} className="py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? "" : topic.id)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#D8F6E5] text-[#159D63]">
                        <TopicIcon iconName={topic.iconName} />
                      </span>
                      <span className="text-base font-semibold text-neutral-900 sm:text-lg">
                        {topic.question}
                      </span>
                    </div>

                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#D8F6E5] text-[#159D63]">
                      <Plus
                        className="she-accordion-icon size-3.5"
                        data-open={String(isOpen)}
                        aria-hidden="true"
                      />
                    </span>
                  </button>

                  <div
                    className="she-accordion-content"
                    data-open={String(isOpen)}
                    aria-hidden={!isOpen}
                  >
                    <div className="she-accordion-inner">
                      <div className="pt-3 pl-11.5 pr-4">
                        <p className="text-xs leading-relaxed text-neutral-600 sm:text-sm">
                          {topic.answer}
                        </p>
                        <Link
                          href={topic.ctaHref}
                          tabIndex={isOpen ? undefined : -1}
                          className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#159D63] transition-opacity hover:opacity-80"
                        >
                          <span>{topic.ctaLabel}</span>
                          <span className="flex size-5 items-center justify-center rounded-full bg-[#18B872] text-white">
                            <ArrowRight className="size-3" />
                          </span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
