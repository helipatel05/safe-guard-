import { Phone, Heart } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Card, CardContent } from "@/components/ui/card";

interface Helpline {
  name: string;
  number: string;
  description: string;
  hours: string;
  category: "mental-health" | "emergency" | "women";
}

const helplines: Helpline[] = [
  {
    name: "iCall",
    number: "9152987821",
    description:
      "Psychosocial helpline by TISS. Free counselling for emotional distress, mental health concerns.",
    hours: "Mon–Sat, 8am–10pm",
    category: "mental-health",
  },
  {
    name: "Vandrevala Foundation",
    number: "18602662345",
    description:
      "24/7 free mental health helpline. Confidential support for depression, anxiety, suicidal thoughts.",
    hours: "24 hours, 7 days",
    category: "mental-health",
  },
  {
    name: "Snehi",
    number: "044-24640050",
    description:
      "Emotional support and crisis intervention. Non-judgemental, confidential helpline.",
    hours: "24 hours",
    category: "mental-health",
  },
  {
    name: "112 Emergency",
    number: "112",
    description:
      "India's unified emergency helpline. Police, Ambulance, Fire — all in one call.",
    hours: "24 hours",
    category: "emergency",
  },
  {
    name: "Women Helpline (National)",
    number: "1091",
    description:
      "National helpline for women in distress. Police support and guidance.",
    hours: "24 hours",
    category: "women",
  },
  {
    name: "Domestic Violence Helpline",
    number: "181",
    description:
      "Support for women facing domestic violence. Counselling and shelter assistance.",
    hours: "24 hours",
    category: "women",
  },
];

const categoryLabel: Record<Helpline["category"], string> = {
  "mental-health": "Mental health",
  emergency: "Emergency",
  women: "Women's safety",
};

const categoryColor: Record<Helpline["category"], string> = {
  "mental-health": "bg-pink-50 border-pink-200",
  emergency: "bg-red-50 border-red-200",
  women: "bg-rose-50 border-rose-200",
};

const categoryBadge: Record<Helpline["category"], string> = {
  "mental-health": "bg-primary/10 text-primary",
  emergency: "bg-red-100 text-red-700",
  women: "bg-rose-100 text-rose-700",
};

export default function Helplines() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50/60 to-white pb-20">
      <AppHeader />
      <main className="mx-auto max-w-md px-4 pt-4 space-y-4">
        <div className="text-center py-4">
          <div className="inline-flex rounded-2xl bg-primary/10 p-3 mb-3">
            <Heart className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-xl font-bold text-foreground">
            Support helplines
          </h1>
          <p className="text-sm text-muted-foreground mt-1 max-w-xs mx-auto">
            You are not alone. Reach out — it's free, confidential, and always
            available.
          </p>
        </div>

        {(["mental-health", "women", "emergency"] as Helpline["category"][]).map(
          (cat) => {
            const items = helplines.filter((h) => h.category === cat);
            return (
              <section key={cat} className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground px-1">
                  {categoryLabel[cat]}
                </p>
                {items.map((h) => (
                  <Card
                    key={h.number}
                    className={`border ${categoryColor[cat]}`}
                    data-testid={`card-helpline-${h.number}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-semibold text-foreground">
                              {h.name}
                            </p>
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryBadge[cat]}`}
                            >
                              {h.number}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {h.description}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {h.hours}
                          </p>
                        </div>
                        <a
                          href={`tel:${h.number}`}
                          className="flex-shrink-0 flex items-center justify-center rounded-xl bg-primary text-primary-foreground p-3 shadow-sm hover:opacity-90 transition-opacity"
                          data-testid={`button-call-helpline-${h.number}`}
                          aria-label={`Call ${h.name}`}
                        >
                          <Phone className="h-5 w-5" />
                        </a>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </section>
            );
          },
        )}

        <p className="text-center text-xs text-muted-foreground py-4 px-4">
          Talking to someone can help. These services are free and
          confidential.
        </p>
      </main>
    </div>
  );
}
