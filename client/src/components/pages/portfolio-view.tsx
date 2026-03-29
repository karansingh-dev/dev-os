import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Badge } from "../ui/badge";
import { apiRequestClient } from "@/lib/axios";
import BasicLoader from "../atoms/basic-loader";
import {
  Github,
  Linkedin,
  Twitter,
  Globe,
  MapPin,
  ExternalLink,
  Flame,
  Zap,
  BookOpen,
  Sparkles,
} from "lucide-react";

interface ProjectItem {
  name: string;
  description: string;
  url: string;
  tech: string[];
}

interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  description: string;
}

interface JourneyStat {
  goal: string;
  daysToComplete: number;
  totalTasks: number;
  completedTasks: number;
  progress: number;
}

interface PortfolioPublic {
  displayName: string;
  slug: string;
  title: string | null;
  bio: string | null;
  avatarUrl: string | null;
  location: string | null;
  website: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  twitterUrl: string | null;
  skills: string[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  theme: string;
  learningJourneys: JourneyStat[];
  totalXp: number;
  currentStreak: number;
}

const THEME_STYLES: Record<
  string,
  { bg: string; card: string; text: string; accent: string; muted: string; border: string }
> = {
  dark: {
    bg: "bg-gray-950",
    card: "bg-gray-900 border-gray-800",
    text: "text-gray-100",
    accent: "text-orange-400",
    muted: "text-gray-400",
    border: "border-gray-800",
  },
  light: {
    bg: "bg-stone-50",
    card: "bg-white border-stone-200",
    text: "text-stone-900",
    accent: "text-orange-600",
    muted: "text-stone-500",
    border: "border-stone-200",
  },
  minimal: {
    bg: "bg-white",
    card: "bg-gray-50 border-gray-100",
    text: "text-gray-900",
    accent: "text-blue-600",
    muted: "text-gray-500",
    border: "border-gray-100",
  },
  gradient: {
    bg: "bg-gradient-to-br from-gray-950 via-gray-900 to-indigo-950",
    card: "bg-white/5 border-white/10 backdrop-blur-sm",
    text: "text-white",
    accent: "text-indigo-400",
    muted: "text-gray-400",
    border: "border-white/10",
  },
};

function PortfolioViewPage() {
  const { slug } = useParams<{ slug: string }>();
  const [portfolio, setPortfolio] = useState<PortfolioPublic | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      try {
        const res = await apiRequestClient<PortfolioPublic>(
          "get",
          `/p/${slug}`,
        );
        if (res.success) {
          setPortfolio(res.data);
        } else {
          setNotFound(true);
        }
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <BasicLoader color="border-primary" />
      </div>
    );
  }

  if (notFound || !portfolio) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold">404</h1>
          <p className="text-muted-foreground">Portfolio not found</p>
          <Link to="/" className="text-primary hover:underline text-sm">
            Go to DevOS
          </Link>
        </div>
      </div>
    );
  }

  const theme = THEME_STYLES[portfolio.theme] ?? THEME_STYLES.dark;
  const socialLinks = [
    { url: portfolio.githubUrl, icon: Github, label: "GitHub" },
    { url: portfolio.linkedinUrl, icon: Linkedin, label: "LinkedIn" },
    { url: portfolio.twitterUrl, icon: Twitter, label: "Twitter" },
    { url: portfolio.website, icon: Globe, label: "Website" },
  ].filter((l) => l.url);

  return (
    <div className={`min-h-screen ${theme.bg} ${theme.text}`}>
      <div className="max-w-4xl mx-auto px-6 py-16 space-y-16">
        {/* Hero */}
        <section className="text-center space-y-6">
          {portfolio.avatarUrl && (
            <img
              src={portfolio.avatarUrl}
              alt={portfolio.displayName}
              className="w-28 h-28 rounded-full mx-auto object-cover ring-4 ring-white/10"
            />
          )}
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
              {portfolio.displayName}
            </h1>
            {portfolio.title && (
              <p className={`text-lg mt-2 ${theme.muted}`}>
                {portfolio.title}
              </p>
            )}
            {portfolio.location && (
              <p className={`text-sm mt-2 flex items-center justify-center gap-1 ${theme.muted}`}>
                <MapPin className="h-3.5 w-3.5" />
                {portfolio.location}
              </p>
            )}
          </div>

          {/* Social links */}
          {socialLinks.length > 0 && (
            <div className="flex items-center justify-center gap-4">
              {socialLinks.map(({ url, icon: Icon, label }) => (
                <a
                  key={label}
                  href={url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-2.5 rounded-lg ${theme.card} border hover:opacity-80 transition-opacity`}
                  title={label}
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          )}

          {/* Stats */}
          <div className="flex items-center justify-center gap-6">
            <div className="flex items-center gap-1.5">
              <Flame className="h-4 w-4 text-orange-500" />
              <span className="text-sm font-medium">
                {portfolio.currentStreak} day streak
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-purple-500" />
              <span className="text-sm font-medium">
                {portfolio.totalXp} XP
              </span>
            </div>
          </div>
        </section>

        {/* Bio */}
        {portfolio.bio && (
          <section>
            <p className={`text-lg leading-relaxed ${theme.muted} max-w-2xl mx-auto text-center whitespace-pre-wrap`}>
              {portfolio.bio}
            </p>
          </section>
        )}

        {/* Skills */}
        {portfolio.skills.length > 0 && (
          <section className="space-y-4">
            <h2 className={`text-2xl font-bold ${theme.accent}`}>Skills</h2>
            <div className="flex flex-wrap gap-2">
              {portfolio.skills.map((skill) => (
                <Badge
                  key={skill}
                  variant="outline"
                  className={`px-4 py-2 text-sm ${theme.border} ${theme.text}`}
                >
                  {skill}
                </Badge>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {portfolio.projects.length > 0 && (
          <section className="space-y-6">
            <h2 className={`text-2xl font-bold ${theme.accent}`}>Projects</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {portfolio.projects.map((project, i) => (
                <div
                  key={i}
                  className={`p-5 rounded-xl border ${theme.card} space-y-3`}
                >
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-lg">{project.name}</h3>
                    {project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${theme.muted} hover:opacity-70`}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                  {project.description && (
                    <p className={`text-sm ${theme.muted}`}>
                      {project.description}
                    </p>
                  )}
                  {project.tech.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {project.tech.map((t) => (
                        <Badge
                          key={t}
                          variant="outline"
                          className={`text-xs ${theme.border}`}
                        >
                          {t}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Experience */}
        {portfolio.experience.length > 0 && (
          <section className="space-y-6">
            <h2 className={`text-2xl font-bold ${theme.accent}`}>
              Experience
            </h2>
            <div className="space-y-4">
              {portfolio.experience.map((exp, i) => (
                <div
                  key={i}
                  className={`p-5 rounded-xl border ${theme.card} space-y-2`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{exp.role}</h3>
                      <p className={`text-sm ${theme.muted}`}>{exp.company}</p>
                    </div>
                    <span className={`text-xs ${theme.muted}`}>
                      {exp.period}
                    </span>
                  </div>
                  {exp.description && (
                    <p className={`text-sm ${theme.muted} whitespace-pre-wrap`}>
                      {exp.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Learning Journeys */}
        {portfolio.learningJourneys.length > 0 && (
          <section className="space-y-6">
            <h2 className={`text-2xl font-bold ${theme.accent} flex items-center gap-2`}>
              <BookOpen className="h-6 w-6" />
              Learning Journeys
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {portfolio.learningJourneys.map((j, i) => (
                <div
                  key={i}
                  className={`p-5 rounded-xl border ${theme.card} space-y-3`}
                >
                  <h3 className="font-semibold">{j.goal}</h3>
                  <div className="flex items-center justify-between text-xs">
                    <span className={theme.muted}>
                      {j.completedTasks}/{j.totalTasks} tasks
                    </span>
                    <span className="font-medium">{j.progress}%</span>
                  </div>
                  <div className={`h-2 rounded-full ${theme.bg} overflow-hidden`}>
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all"
                      style={{ width: `${j.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className={`text-center pt-8 border-t ${theme.border}`}>
          <div className="flex items-center justify-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span className={`text-xs ${theme.muted}`}>
              Built with{" "}
              <Link to="/" className={`${theme.accent} hover:underline`}>
                DevOS
              </Link>
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default PortfolioViewPage;
