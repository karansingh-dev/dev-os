import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Badge } from "../ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { apiRequestClient } from "@/lib/axios";
import BasicLoader from "../atoms/basic-loader";
import { toast } from "sonner";
import {
  ArrowLeft,
  Save,
  Eye,
  Plus,
  Trash2,
  Sparkles,
  Link2,
  Github,
  Linkedin,
  Twitter,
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

interface PortfolioData {
  displayName: string;
  slug: string;
  title: string;
  bio: string;
  avatarUrl: string;
  location: string;
  website: string;
  githubUrl: string;
  linkedinUrl: string;
  twitterUrl: string;
  skills: string[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  theme: string;
  isPublic: boolean;
}

const THEMES = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
  { value: "minimal", label: "Minimal" },
  { value: "gradient", label: "Gradient" },
];

function PortfolioEditPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const [form, setForm] = useState<PortfolioData>({
    displayName: "",
    slug: "",
    title: "",
    bio: "",
    avatarUrl: "",
    location: "",
    website: "",
    githubUrl: "",
    linkedinUrl: "",
    twitterUrl: "",
    skills: [],
    projects: [],
    experience: [],
    theme: "dark",
    isPublic: true,
  });

  useEffect(() => {
    (async () => {
      try {
        const res = await apiRequestClient<PortfolioData | null>(
          "get",
          "/portfolio",
        );
        if (res.success && res.data) {
          setForm({
            displayName: res.data.displayName ?? "",
            slug: res.data.slug ?? "",
            title: res.data.title ?? "",
            bio: res.data.bio ?? "",
            avatarUrl: res.data.avatarUrl ?? "",
            location: res.data.location ?? "",
            website: res.data.website ?? "",
            githubUrl: res.data.githubUrl ?? "",
            linkedinUrl: res.data.linkedinUrl ?? "",
            twitterUrl: res.data.twitterUrl ?? "",
            skills: res.data.skills ?? [],
            projects: (res.data.projects as unknown as ProjectItem[]) ?? [],
            experience:
              (res.data.experience as unknown as ExperienceItem[]) ?? [],
            theme: res.data.theme ?? "dark",
            isPublic: res.data.isPublic ?? true,
          });
        }
      } catch {
        // New portfolio, use defaults
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const updateField = <K extends keyof PortfolioData>(
    key: K,
    value: PortfolioData[K],
  ) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const addSkill = () => {
    const skill = newSkill.trim();
    if (skill && !form.skills.includes(skill)) {
      updateField("skills", [...form.skills, skill]);
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) => {
    updateField(
      "skills",
      form.skills.filter((s) => s !== skill),
    );
  };

  const addProject = () => {
    updateField("projects", [
      ...form.projects,
      { name: "", description: "", url: "", tech: [] },
    ]);
  };

  const updateProject = (idx: number, field: keyof ProjectItem, value: string | string[]) => {
    const updated = [...form.projects];
    updated[idx] = { ...updated[idx], [field]: value };
    updateField("projects", updated);
  };

  const removeProject = (idx: number) => {
    updateField(
      "projects",
      form.projects.filter((_, i) => i !== idx),
    );
  };

  const addExperience = () => {
    updateField("experience", [
      ...form.experience,
      { company: "", role: "", period: "", description: "" },
    ]);
  };

  const updateExperience = (
    idx: number,
    field: keyof ExperienceItem,
    value: string,
  ) => {
    const updated = [...form.experience];
    updated[idx] = { ...updated[idx], [field]: value };
    updateField("experience", updated);
  };

  const removeExperience = (idx: number) => {
    updateField(
      "experience",
      form.experience.filter((_, i) => i !== idx),
    );
  };

  const handleSave = async () => {
    if (!form.displayName.trim()) {
      toast.error("Display name is required");
      return;
    }
    if (!form.slug.trim()) {
      toast.error("Slug is required for your public URL");
      return;
    }

    setSaving(true);
    try {
      const res = await apiRequestClient("put", "/portfolio", {
        data: form as unknown as Record<string, unknown>,
      });

      if (res.success) {
        toast.success("Portfolio saved!");
      } else {
        toast.error(res.error ?? "Failed to save");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const generateSlug = () => {
    const slug = form.displayName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    updateField("slug", slug);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <BasicLoader color="border-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/dashboard")}
              className="cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Developer Portfolio
              </h1>
              <p className="text-sm text-muted-foreground">
                Build your public developer profile
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {form.slug && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/p/${form.slug}`)}
                className="cursor-pointer"
              >
                <Eye className="h-4 w-4 mr-1" />
                Preview
              </Button>
            )}
            <Button
              size="sm"
              onClick={handleSave}
              disabled={saving}
              className="cursor-pointer"
            >
              {saving ? (
                <BasicLoader />
              ) : (
                <>
                  <Save className="h-4 w-4 mr-1" />
                  Save
                </>
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>Your public-facing details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Display Name *</Label>
                <Input
                  value={form.displayName}
                  onChange={(e) => updateField("displayName", e.target.value)}
                  placeholder="John Doe"
                />
              </div>
              <div className="space-y-2">
                <Label>Slug * (public URL)</Label>
                <div className="flex gap-2">
                  <Input
                    value={form.slug}
                    onChange={(e) =>
                      updateField(
                        "slug",
                        e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                      )
                    }
                    placeholder="john-doe"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={generateSlug}
                    className="cursor-pointer shrink-0"
                  >
                    Auto
                  </Button>
                </div>
                {form.slug && (
                  <p className="text-xs text-muted-foreground">
                    Your portfolio will be at{" "}
                    <span className="font-mono text-primary">/p/{form.slug}</span>
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Title / Tagline</Label>
              <Input
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="Full-Stack Developer | Open Source Enthusiast"
              />
            </div>
            <div className="space-y-2">
              <Label>Bio</Label>
              <Textarea
                value={form.bio}
                onChange={(e) => updateField("bio", e.target.value)}
                placeholder="Tell the world about yourself..."
                className="min-h-[100px] resize-none"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Location</Label>
                <Input
                  value={form.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  placeholder="San Francisco, CA"
                />
              </div>
              <div className="space-y-2">
                <Label>Avatar URL</Label>
                <Input
                  value={form.avatarUrl}
                  onChange={(e) => updateField("avatarUrl", e.target.value)}
                  placeholder="https://github.com/username.png"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Links */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Link2 className="h-5 w-5" />
              Links
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5">
                  <Github className="h-3.5 w-3.5" /> GitHub
                </Label>
                <Input
                  value={form.githubUrl}
                  onChange={(e) => updateField("githubUrl", e.target.value)}
                  placeholder="https://github.com/username"
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5">
                  <Linkedin className="h-3.5 w-3.5" /> LinkedIn
                </Label>
                <Input
                  value={form.linkedinUrl}
                  onChange={(e) => updateField("linkedinUrl", e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5">
                  <Twitter className="h-3.5 w-3.5" /> Twitter / X
                </Label>
                <Input
                  value={form.twitterUrl}
                  onChange={(e) => updateField("twitterUrl", e.target.value)}
                  placeholder="https://twitter.com/username"
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5">
                  <Link2 className="h-3.5 w-3.5" /> Website
                </Label>
                <Input
                  value={form.website}
                  onChange={(e) => updateField("website", e.target.value)}
                  placeholder="https://yourwebsite.com"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Skills */}
        <Card>
          <CardHeader>
            <CardTitle>Skills</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add a skill..."
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
              />
              <Button
                variant="outline"
                onClick={addSkill}
                className="cursor-pointer shrink-0"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {form.skills.map((skill) => (
                <Badge
                  key={skill}
                  variant="default"
                  className="px-3 py-1.5 cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors"
                  onClick={() => removeSkill(skill)}
                >
                  {skill} <Trash2 className="h-3 w-3 ml-1.5" />
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Projects */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Projects</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={addProject}
                className="cursor-pointer"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Project
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {form.projects.map((project, idx) => (
              <div key={idx} className="p-4 border rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    Project {idx + 1}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeProject(idx)}
                    className="cursor-pointer text-destructive h-7"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Input
                    placeholder="Project name"
                    value={project.name}
                    onChange={(e) => updateProject(idx, "name", e.target.value)}
                  />
                  <Input
                    placeholder="URL"
                    value={project.url}
                    onChange={(e) => updateProject(idx, "url", e.target.value)}
                  />
                </div>
                <Textarea
                  placeholder="Description"
                  value={project.description}
                  onChange={(e) =>
                    updateProject(idx, "description", e.target.value)
                  }
                  className="min-h-[60px] resize-none"
                />
                <Input
                  placeholder="Technologies (comma-separated)"
                  value={project.tech.join(", ")}
                  onChange={(e) =>
                    updateProject(
                      idx,
                      "tech",
                      e.target.value.split(",").map((t) => t.trim()).filter(Boolean),
                    )
                  }
                />
              </div>
            ))}
            {form.projects.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No projects yet. Add your best work to showcase.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Experience */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Experience</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={addExperience}
                className="cursor-pointer"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Experience
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {form.experience.map((exp, idx) => (
              <div key={idx} className="p-4 border rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    Experience {idx + 1}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeExperience(idx)}
                    className="cursor-pointer text-destructive h-7"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Input
                    placeholder="Company"
                    value={exp.company}
                    onChange={(e) =>
                      updateExperience(idx, "company", e.target.value)
                    }
                  />
                  <Input
                    placeholder="Role"
                    value={exp.role}
                    onChange={(e) =>
                      updateExperience(idx, "role", e.target.value)
                    }
                  />
                </div>
                <Input
                  placeholder="Period (e.g., Jan 2023 - Present)"
                  value={exp.period}
                  onChange={(e) =>
                    updateExperience(idx, "period", e.target.value)
                  }
                />
                <Textarea
                  placeholder="Description"
                  value={exp.description}
                  onChange={(e) =>
                    updateExperience(idx, "description", e.target.value)
                  }
                  className="min-h-[60px] resize-none"
                />
              </div>
            ))}
            {form.experience.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No experience entries yet. Add your work history.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Theme</Label>
                <Select
                  value={form.theme}
                  onValueChange={(v) => updateField("theme", v)}
                >
                  <SelectTrigger className="cursor-pointer">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {THEMES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Visibility</Label>
                <Select
                  value={form.isPublic ? "public" : "private"}
                  onValueChange={(v) => updateField("isPublic", v === "public")}
                >
                  <SelectTrigger className="cursor-pointer">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3 pb-8">
          <Button
            variant="outline"
            onClick={() => navigate("/dashboard")}
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="cursor-pointer"
          >
            {saving ? <BasicLoader /> : "Save Portfolio"}
          </Button>
        </div>
      </main>
    </div>
  );
}

export default PortfolioEditPage;
