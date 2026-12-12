/** Search across your stories, by words or by meaning. New in Dec 2026. */

const results = [
  {
    title: 'Dad’s ’53 Studebaker',
    snippet:
      'The summer I turned fourteen, Dad decided I was old enough to drive the Studebaker, as long as I kept it on the farm road and out of the ditch.',
    status: 'Published',
  },
  {
    title: 'The Fair in Hutchinson',
    snippet:
      'Rows of old Fords polished to a shine, and a man selling root beer out of a washtub full of ice.',
    status: 'Draft',
  },
];

const points = [
  {
    title: 'Words or meaning',
    body: 'Look for a name or a place, or just what it was about. Stories about the same thing turn up even when they use different words.',
  },
  {
    title: 'Right to the passage',
    body: 'Each result shows the part that matched, so you know it’s the one before you open it.',
  },
  {
    title: 'Only your stories',
    body: 'Search looks through the stories you’ve told, and nobody else’s.',
  },
  {
    title: 'On iPhone and the web',
    body: 'Tap the magnifier on My Story, or use the search box on the web.',
  },
];

export function FindAnyStory() {
  return (
    <section id="search" className="px-6 pt-8 pb-26">
      <div className="mx-auto grid max-w-[1080px] items-center gap-12 md:grid-cols-[1fr_minmax(0,420px)] md:gap-16">
        <div>
          <p className="mb-3.5 text-[13px] font-bold uppercase tracking-[0.14em] text-marine-teal">
            New · Search your stories
          </p>
          <h2 className="font-serif text-4xl leading-[1.05] text-ink md:text-5xl">
            Thirty stories in, find any one.
            <br />
            <em className="font-normal text-dark-green">Even if you don’t remember the words.</em>
          </h2>
          <p className="mt-5.5 max-w-[560px] text-lg leading-relaxed text-muted">
            Type what you remember. Iloomi finds the story, and the passage in it, by what it’s
            about, not just the words you used. Search for “antique car” and up comes the summer
            Dad let you drive his Studebaker.
          </p>

          <dl className="mt-9 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {points.map((point) => (
              <div key={point.title}>
                <dt className="mb-1 text-[17px] font-semibold text-ink">{point.title}</dt>
                <dd className="text-base leading-relaxed text-muted">{point.body}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* An illustration of a search, not a live control. */}
        <figure
          aria-label="Example: searching for antique car finds Dad’s ’53 Studebaker"
          className="rounded-2xl bg-white p-5 shadow-[0_30px_80px_rgba(60,40,20,0.12)]"
        >
          <div className="flex items-center gap-2.5 rounded-xl border border-ink/15 px-4 py-3">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0D4D40" strokeWidth="2.2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4.2-4.2" />
            </svg>
            <span className="text-[17px] text-ink">antique car</span>
            <span aria-hidden="true" className="ml-0.5 h-5 w-px animate-pulse bg-dark-green" />
          </div>

          <p className="mt-4 mb-2.5 text-[13px] font-semibold text-muted">2 stories</p>
          <ul className="flex flex-col gap-3">
            {results.map((result) => (
              <li key={result.title} className="rounded-xl border border-ink/8 bg-off-white/60 p-4">
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span className="font-serif text-lg leading-tight text-ink">{result.title}</span>
                  <span className="rounded-full bg-[#EFE8FF] px-2.5 py-0.5 text-[11px] font-bold text-[#5B2BD9]">
                    Similar
                  </span>
                </div>
                <p className="font-book text-[15px] leading-relaxed text-[#2a2520]">{result.snippet}</p>
                <p className="mt-1.5 text-xs font-semibold text-marine-teal">{result.status}</p>
              </li>
            ))}
          </ul>
          <figcaption className="mt-4 text-[13px] leading-snug text-muted">
            “Similar” stories don’t use your words but are about the same thing. Walt is fictional.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
