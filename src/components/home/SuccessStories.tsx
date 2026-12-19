import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SUCCESS_STATS, SUCCESS_STORIES } from "@/data/catalog";

export function SuccessStories() {
  return (
    <section id="stories" className="w-full bg-[#BBEFD0] py-16">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-4">
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-neutral-900 sm:text-[34px]">
            Project Success
            <br />
            Stories
          </h2>

          <ul className="mt-7 space-y-5">
            {SUCCESS_STATS.map((stat) => (
              <li key={stat.percentage} className="flex items-start gap-4">
                <span className="min-w-[68px] text-2xl font-black tracking-tight text-neutral-900 sm:text-[28px]">
                  {stat.percentage}
                </span>
                <p className="text-xs leading-relaxed text-neutral-800">
                  {stat.description}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-7">
            <Link
              href="/stories"
              className="inline-flex items-center justify-center rounded-full bg-[#222325] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-black"
            >
              READ ALL STORIES
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:col-span-8">
          {SUCCESS_STORIES.map((story) => (
            <article
              key={story.id}
              className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm"
            >
              <div className="relative h-52 w-full bg-neutral-200">
                <Image
                  src={story.image}
                  alt={story.imageAlt}
                  fill
                  className="object-cover"
                />
                {story.isSplitBeforeAfter ? (
                  <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest text-white">
                    <span>{story.beforeLabel ?? "BEFORE"}</span>
                    <span>{story.afterLabel ?? "AFTER"}</span>
                  </div>
                ) : (
                  story.category && (
                    <div className="absolute inset-x-0 bottom-0 flex items-center bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest text-white">
                      <span>{story.category}</span>
                    </div>
                  )
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="text-base font-extrabold text-neutral-900">
                    {story.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                    &ldquo;{story.quote}&rdquo;
                  </p>
                </div>

                <Link
                  href={story.href}
                  className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-neutral-900 transition-opacity hover:opacity-75"
                >
                  <span>Read more</span>
                  <span className="flex size-5 items-center justify-center rounded-full bg-black text-white">
                    <ArrowRight className="size-3" />
                  </span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
