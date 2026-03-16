interface FeatureHighlightsProps {
  features: Array<{ title: string; description: string }>;
}

export function FeatureHighlights({ features }: FeatureHighlightsProps) {
  return (
    <section className="feature-strip" id="community">
      <div className="container feature-strip__grid">
        {features.map((feature) => (
          <article className="filters-card feature-card" key={feature.title}>
            <h2>{feature.title}</h2>
            <p>{feature.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
