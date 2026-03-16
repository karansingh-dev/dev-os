import { Link } from "react-router-dom";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Card, CardContent } from "../ui/card";
import {
  Sparkles,
  BookOpen,
  Target,
  Calendar,
  CheckCircle2,
  ArrowRight,
  Zap,
  Brain,
  FileText,
  Link2,
  ChevronRight,
} from "lucide-react";

function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* ─── Navbar ──────────────────────────────────────────────────── */}
      <nav className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold tracking-tight">DevOS</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" className="cursor-pointer">
                Log in
              </Button>
            </Link>
            <Link to="/signup">
              <Button className="cursor-pointer">
                Get Started
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── Hero ────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        {/* Gradient background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/8 rounded-full blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto px-6 pt-24 pb-20 text-center relative">
          <Badge
            variant="outline"
            className="mb-6 px-4 py-1.5 text-sm font-medium border-primary/30 text-primary"
          >
            <Zap className="h-3.5 w-3.5 mr-1.5" />
            AI-Powered Learning for Developers
          </Badge>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
            Your personal
            <br />
            <span className="text-primary">developer OS</span>
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Tell us what you want to learn. Our AI builds a personalized
            day-by-day learning plan, finds the best resources, and tracks your
            progress — so you can focus on actually learning.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/signup">
              <Button size="lg" className="h-12 px-8 text-base cursor-pointer">
                Start Learning for Free
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
            <a href="#how-it-works">
              <Button
                variant="outline"
                size="lg"
                className="h-12 px-8 text-base cursor-pointer"
              >
                See How It Works
              </Button>
            </a>
          </div>

          {/* Mock UI preview */}
          <div className="mt-16 relative mx-auto max-w-3xl">
            <div className="rounded-xl border bg-card shadow-2xl overflow-hidden">
              {/* Title bar */}
              <div className="bg-muted/50 border-b px-4 py-3 flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400/60" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400/60" />
                  <div className="w-3 h-3 rounded-full bg-green-400/60" />
                </div>
                <span className="text-xs text-muted-foreground ml-2">
                  DevOS — Dashboard
                </span>
              </div>

              {/* Mock content */}
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-3 mb-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <span className="font-semibold">Your Journeys</span>
                </div>

                {/* Mock journey cards */}
                {[
                  {
                    goal: "Learn React & Next.js",
                    days: 21,
                    progress: 67,
                    status: "In Progress",
                  },
                  {
                    goal: "Master Docker & Kubernetes",
                    days: 30,
                    progress: 23,
                    status: "In Progress",
                  },
                  {
                    goal: "Learn TypeScript",
                    days: 14,
                    progress: 100,
                    status: "Completed",
                  },
                ].map((j) => (
                  <div
                    key={j.goal}
                    className="flex items-center gap-4 p-3 rounded-lg border bg-background/50"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium truncate">
                          {j.goal}
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-[10px] px-1.5 py-0 ${
                            j.progress === 100
                              ? "bg-green-500/10 text-green-500 border-green-500/30"
                              : "bg-blue-500/10 text-blue-500 border-blue-500/30"
                          }`}
                        >
                          {j.status}
                        </Badge>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {j.days} day plan
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <div className="w-24 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${j.progress}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium w-8 text-right">
                        {j.progress}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Glow under the card */}
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-3/4 h-12 bg-primary/10 blur-2xl rounded-full" />
          </div>
        </div>
      </section>

      {/* ─── Features ────────────────────────────────────────────────── */}
      <section className="py-24 border-t">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Everything you need to learn effectively
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              DevOS combines AI intelligence with structured learning to help
              you go from beginner to confident developer.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Brain,
                title: "AI Learning Plans",
                description:
                  "Describe what you want to learn and AI generates a structured day-by-day syllabus tailored to your goal.",
                color: "text-purple-500",
                bg: "bg-purple-500/10",
              },
              {
                icon: Calendar,
                title: "Day-by-Day Tracking",
                description:
                  "Track your progress with daily topics. Check off completed days and see your journey unfold.",
                color: "text-blue-500",
                bg: "bg-blue-500/10",
              },
              {
                icon: Link2,
                title: "Curated Resources",
                description:
                  "Get AI-curated articles, videos, and interactive resources for every topic in your plan.",
                color: "text-green-500",
                bg: "bg-green-500/10",
              },
              {
                icon: FileText,
                title: "Learning Notes",
                description:
                  "Take notes as you learn. Capture key takeaways, code snippets, and insights for each day.",
                color: "text-amber-500",
                bg: "bg-amber-500/10",
              },
            ].map((feature) => (
              <Card
                key={feature.title}
                className="bg-card/50 border-border/50 hover:border-border transition-colors"
              >
                <CardContent className="pt-6">
                  <div className={`p-2.5 rounded-lg ${feature.bg} w-fit mb-4`}>
                    <feature.icon className={`h-5 w-5 ${feature.color}`} />
                  </div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How It Works ────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-24 border-t bg-muted/20">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              How it works
            </h2>
            <p className="text-muted-foreground text-lg">
              Three simple steps to structured learning
            </p>
          </div>

          <div className="space-y-12">
            {[
              {
                step: "01",
                icon: Target,
                title: "Tell us your goal",
                description:
                  'Just describe what you want to learn in plain English — "I want to learn React and build a full-stack app" or "Teach me Docker from scratch". Our AI understands your intent and creates a clear learning goal.',
              },
              {
                step: "02",
                icon: BookOpen,
                title: "Get your personalized syllabus",
                description:
                  "AI generates a structured day-by-day learning plan with 2-4 topics per day, progressing logically from basics to advanced. Review it, adjust the timeline, and start when you're ready.",
              },
              {
                step: "03",
                icon: CheckCircle2,
                title: "Learn, track, and grow",
                description:
                  "Work through each day's topics at your pace. Generate curated resources, take notes, and check off completed days. Watch your progress grow on your dashboard.",
              },
            ].map((item) => (
              <div key={item.step} className="flex gap-6 items-start">
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <item.icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-mono text-primary/60 tracking-wider">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─────────────────────────────────────────────────────── */}
      <section className="py-24 border-t">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <div className="p-3 rounded-full bg-primary/10 w-fit mx-auto mb-6">
            <Sparkles className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to level up?
          </h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
            Join DevOS and get a personalized learning plan in under a minute.
            No credit card required — just your curiosity.
          </p>
          <Link to="/signup">
            <Button size="lg" className="h-12 px-10 text-base cursor-pointer">
              Create Free Account
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </div>
      </section>

      {/* ─── Footer ──────────────────────────────────────────────────── */}
      <footer className="border-t py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">DevOS</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Built for developers who want to learn smarter, not harder.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
