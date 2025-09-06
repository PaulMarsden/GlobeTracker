import React from 'react';

export default function Card({title, children}: {title?: string; children: React.ReactNode}) {
  return (
    <section className="rounded-2xl bg-[color:var(--card)] shadow-sm p-4 md:p-5">
      {title && <h2 className="text-lg font-semibold mb-2">{title}</h2>}
      {children}
    </section>
  );
}