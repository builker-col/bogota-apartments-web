import Image from "next/image";
import type { PortableTextComponents } from "@portabletext/react";
import { urlFor } from "@/lib/sanity/image";

export const portableTextComponents: PortableTextComponents = {
  block: {
    h2: ({ children }) => (
      <h2 className="text-2xl sm:text-3xl font-light text-white mt-12 mb-4 tracking-[-.03em]">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-xl sm:text-2xl font-normal text-white mt-8 mb-3">
        {children}
      </h3>
    ),
    normal: ({ children }) => (
      <p className="text-slate-300 leading-8 mb-5">{children}</p>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l border-white/30 pl-6 my-8 text-xl font-light leading-relaxed text-white">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="mb-5 list-disc space-y-2 pl-5 leading-8 text-slate-300">{children}</ul>,
    number: ({ children }) => <ol className="mb-5 list-decimal space-y-2 pl-5 leading-8 text-slate-300">{children}</ol>,
  },
  marks: {
    strong: ({ children }) => (
      <strong className="font-semibold text-white">{children}</strong>
    ),
    em: ({ children }) => <em className="italic">{children}</em>,
    link: ({ children, value }) => {
      const href = typeof value?.href === "string" ? value.href : "#";
      const isExternal = href.startsWith("http");

      return (
        <a
          href={href}
          className="text-cyan-300 underline underline-offset-4 hover:text-white"
          {...(isExternal
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
        >
          {children}
        </a>
      );
    },
  },
  types: {
    image: ({ value }) => {
      if (!value?.asset) return null;

      const alt = typeof value.alt === "string" ? value.alt : "";
      const imageUrl = urlFor(value).width(1200).auto("format").url();

      return (
        <figure className="my-8">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-white/[.04]">
            <Image
              src={imageUrl}
              alt={alt}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 720px"
            />
          </div>
          {alt && (
            <figcaption className="mt-2 text-center text-sm text-slate-500">
              {alt}
            </figcaption>
          )}
        </figure>
      );
    },
  },
};
