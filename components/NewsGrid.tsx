'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { CmsPost } from '../lib/content';

function publishedDate(value?: string) {
  return value
    ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'RCU News';
}

export function NewsGrid({ posts }: { posts: CmsPost[] }) {
  const [selectedPost, setSelectedPost] = useState<CmsPost | null>(null);

  useEffect(() => {
    if (!selectedPost) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedPost(null);
    };

    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [selectedPost]);

  return <>
    <div className="grid md:grid-cols-3 gap-7">
      {posts.map((post) => <article key={post._id} className="group relative overflow-hidden border border-slate-200 bg-white transition hover:-translate-y-1 hover:border-[#e5b634] hover:shadow-xl">
        <div className="h-56 bg-[#062e67]">{post.image && <img className="h-full w-full object-cover transition duration-300 group-hover:scale-105" src={post.image} alt="" />}</div>
        <div className="p-6"><p className="section-label">{publishedDate(post.publishedAt)}</p><h2 className="mt-3 text-2xl leading-snug">{post.title}</h2>{post.excerpt && <p className="mt-3 line-clamp-3 leading-7 text-slate-600">{post.excerpt}</p>}<span className="mt-5 inline-block text-sm font-bold text-[#062e67]">Read full article →</span></div>
        <Link href={`/news/${post.slug}`} className="absolute inset-0 z-10 cursor-pointer focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-[#b58b18]" aria-label={`Read full article: ${post.title}`}><span className="sr-only">Read full article</span></Link>
      </article>)}
    </div>
    {selectedPost && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#03162f]/70 p-4 backdrop-blur-sm" role="presentation" onMouseDown={() => setSelectedPost(null)}>
      <article role="dialog" aria-modal="true" aria-labelledby="news-modal-title" className="max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-white shadow-2xl" onMouseDown={(event) => event.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-start justify-between gap-6 border-b border-slate-200 bg-white p-6">
          <div><p className="section-label">{publishedDate(selectedPost.publishedAt)}</p><h2 id="news-modal-title" className="mt-2 text-2xl md:text-3xl leading-tight text-[#062e67]">{selectedPost.title}</h2></div>
          <button type="button" onClick={() => setSelectedPost(null)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-300 text-xl text-slate-600 transition hover:border-[#b58b18] hover:text-[#062e67] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#b58b18]" aria-label="Close article">×</button>
        </div>
        {selectedPost.image && <img className="h-auto max-h-[420px] w-full object-cover" src={selectedPost.image} alt={selectedPost.title} />}
        <div className="p-6 md:p-9"><p className="whitespace-pre-line leading-8 text-slate-700">{selectedPost.content || 'The full article will be available here soon.'}</p></div>
      </article>
    </div>}
  </>;
}
