import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatDate } from "@/lib/sanity/format-date";
import { urlFor } from "@/lib/sanity/image";
import type { PostListItem } from "@/lib/sanity/types";

type BlogListViewProps = {
  posts: PostListItem[];
};

function Cover({ post, sizes, priority }: { post: PostListItem; sizes: string; priority?: boolean }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-white/[.04]">
      {post.mainImage && (
        <Image
          src={urlFor(post.mainImage).width(1200).height(750).auto("format").url()}
          alt={post.mainImage.alt || post.title}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />
      )}
    </div>
  );
}

export function BlogListView({ posts }: BlogListViewProps) {
  const [featured, ...rest] = posts;

  return (
    <div className="min-h-[calc(100dvh-76px)] bg-[#07111d] text-white">
      <div className="mx-auto max-w-[1480px] px-5 pb-24 sm:px-8 lg:px-12">
        <header className="border-b border-white/10 py-10 lg:py-16">
          <h1 className="text-4xl font-light tracking-[-.04em] sm:text-6xl">Bitácora</h1>
          <p className="mt-4 max-w-xl text-slate-400">Análisis y novedades sobre el mercado inmobiliario de Bogotá.</p>
        </header>

        {!featured ? (
          <div className="py-24 text-center">
            <p className="text-2xl font-light">Aún no hay artículos publicados.</p>
            <p className="mt-3 text-sm text-slate-500">Pronto compartiremos los primeros análisis.</p>
          </div>
        ) : (
          <>
            <article className="border-b border-white/10 py-12">
              <Link href={`/blog/${featured.slug}`} className="group grid items-center gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
                <Cover post={featured} priority sizes="(max-width: 1024px) 100vw, 55vw" />
                <div>
                  <time dateTime={featured.publishedAt} className="text-xs uppercase tracking-[.2em] text-slate-500">{formatDate(featured.publishedAt)}</time>
                  <h2 className="mt-5 text-3xl font-light leading-tight tracking-[-.03em] sm:text-5xl">{featured.title}</h2>
                  <p className="mt-5 line-clamp-4 leading-relaxed text-slate-400">{featured.excerpt}</p>
                  <span className="mt-8 inline-flex items-center gap-2 text-sm">Leer artículo <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden /></span>
                </div>
              </Link>
            </article>

            {rest.length > 0 && (
              <div className="grid gap-x-8 gap-y-14 pt-14 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((post) => (
                  <article key={post._id}>
                    <Link href={`/blog/${post.slug}`} className="group block">
                      <Cover post={post} sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" />
                      <time dateTime={post.publishedAt} className="mt-5 block text-xs uppercase tracking-[.2em] text-slate-500">{formatDate(post.publishedAt)}</time>
                      <h2 className="mt-3 line-clamp-2 text-xl tracking-[-.02em] transition-colors group-hover:text-cyan-300">{post.title}</h2>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-400">{post.excerpt}</p>
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
