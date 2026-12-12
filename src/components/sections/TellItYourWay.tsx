/** Ways to tell a story beyond the interview: new in Dec 2026. */

const ways = [
  {
    kicker: 'Already written down?',
    title: 'Paste it in.',
    body: 'Type it or paste it from a document. Iloomi keeps your words exactly as they are, gives it a title and reads it aloud. Add more later by talking it through.',
  },
  {
    kicker: 'Coming back to a story?',
    title: 'It picks up where you left off.',
    body: 'Each time you return, Iloomi sums up what it knows about the story so far, then asks what comes next. Your story is where it starts, whoever wrote it.',
  },
  {
    kicker: 'Ready to share?',
    title: 'Only with the people you choose.',
    body: 'Keep it to yourself and the people helping you, share it with people you pick, or let anyone with the link read it. Stories shared with you wait at the top of your Circle.',
  },
];

export function TellItYourWay() {
  return (
    <section id="your-way" className="px-6 pt-8 pb-26">
      <div className="mx-auto max-w-[1080px]">
        <p className="mb-3.5 text-[13px] font-bold uppercase tracking-[0.14em] text-marine-teal">
          New · Tell it your way
        </p>
        <h2 className="max-w-[760px] font-serif text-4xl leading-[1.05] text-ink md:text-5xl">
          Talk it through,
          <br />
          <em className="font-normal text-dark-green">or bring the story you already wrote.</em>
        </h2>

        <div className="mt-11 grid gap-5 md:grid-cols-3">
          {ways.map((way) => (
            <article
              key={way.title}
              className="rounded-2xl bg-white px-6 py-7 shadow-[0_20px_60px_rgba(60,40,20,0.08)]"
            >
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-taupe">{way.kicker}</p>
              <h3 className="mb-3 font-serif text-2xl leading-tight text-ink">{way.title}</h3>
              <p className="text-base leading-relaxed text-muted">{way.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
