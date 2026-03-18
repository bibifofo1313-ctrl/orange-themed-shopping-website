import { BarChart2, ShieldCheck, Users2 } from "lucide-react";

interface FeatureHighlightsProps {
  features: Array<{ title: string; description: string }>;
}

const featureIcons = [ShieldCheck, Users2, BarChart2];

export function FeatureHighlights({ features }: FeatureHighlightsProps) {
  return (
    <section className="feature-strip" id="community">
      <div className="container feature-strip__grid">
        {features.map((feature, index) => {
          const Icon = featureIcons[index % featureIcons.length];
          return (
            <article className="filters-card feature-card" key={feature.title}>
              <div className="feature-card__icon">
                <Icon size={22} />
              </div>
              <h2>{feature.title}</h2>
              <p>{feature.description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
