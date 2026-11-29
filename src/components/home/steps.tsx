const STEPS = [
  { step: "Step 1", title: "Choose Your Design", body: "Pick an event and browse curated Indian and international templates by style." },
  { step: "Step 2", title: "Personalize Your Invitation", body: "Add names, dates, venues and Hindi or English text with live preview as you type." },
  { step: "Step 3", title: "Download & Share", body: "Export PNG, JPG or PDF, or send a shareable invitation webpage on WhatsApp." },
];

export default function Steps() {
  return (
    <section className="bg-gold-tint">
      <div className="mx-auto max-w-7xl px-gutter-md py-section-sm lg:px-gutter-xl lg:py-section-lg">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-display-md-mobile text-balance md:text-display-md">
            Three Effortless Steps
          </h2>
          <p className="mt-gutter-sm font-body text-body-lg text-light-on-surface-variant">
            Anyone can create a beautiful invitation in minutes, even without design skills.
          </p>
        </div>
        <ol className="mt-section-sm grid gap-gutter-lg md:grid-cols-3">
          {STEPS.map((item) => (
            <li
              key={item.step}
              className="flex flex-col gap-gutter-sm rounded-xl border border-champagne-gold/50 bg-light-surface-container-lowest p-gutter-xl text-center shadow-paper"
            >
              <span className="font-mono text-mono-sm uppercase text-light-tertiary">{item.step}</span>
              <h3 className="font-headline text-headline-sm">{item.title}</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">{item.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
