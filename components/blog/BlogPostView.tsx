import Image from "next/image";
import Link from "next/link";
import { PortableText } from "@portabletext/react";
import { ArrowLeft } from "lucide-react";
import { formatDate } from "@/lib/sanity/format-date";
import { urlFor } from "@/lib/sanity/image";
import type { Post } from "@/lib/sanity/types";
import { portableTextComponents } from "./PortableTextComponents";

type BlogPostViewProps = {
  post: Post;
};

export function BlogPostView({ post }: BlogPostViewProps) {
  const author = post.author || "Bogotá Real Estate Open Data";
  const heroImageUrl = post.mainImage
    ? urlFor(post.mainImage).width(1600).height(900).auto("format").url()
    : null;

  return (
    <article className="bg-[#07111d] pb-24 text-white">
      <header className="mx-auto max-w-3xl px-5 py-10 sm:px-8 lg:py-16">
        <Link href="/blog" className="inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white">
          <ArrowLeft size={15} strokeWidth={1.5} aria-hidden />
          Bitácora
        </Link>
        <p className="mt-10 text-xs uppercase tracking-[.2em] text-slate-500">
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time> · {author}
        </p>
        <h1 className="mt-5 text-4xl font-light leading-[1.08] tracking-[-.04em] sm:text-6xl">{post.title}</h1>
        <p className="mt-6 text-lg leading-relaxed text-slate-400">{post.excerpt}</p>
      </header>

      {heroImageUrl && (
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-white/[.04]">
            <Image src={heroImageUrl} alt={post.mainImage?.alt || post.title} fill className="object-cover" priority sizes="(max-width: 1024px) 100vw, 1024px" />
          </div>
        </div>
      )}

      <div className="mx-auto max-w-3xl px-5 pt-12 text-[17px] sm:px-8">
        <PortableText value={post.body} components={portableTextComponents} />
      </div>
    </article>
  );
}
