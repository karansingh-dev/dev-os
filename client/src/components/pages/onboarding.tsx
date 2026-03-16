import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { apiRequestClient } from "@/lib/axios";
import { toast } from "sonner";
import { useAuth } from "@/context/auth-context";
import BasicLoader from "../atoms/basic-loader";
import { CheckIcon } from "lucide-react";

const INTEREST_OPTIONS = [
  "Web Development",
  "Mobile Development",
  "Backend Engineering",
  "DevOps & Cloud",
  "Data Science",
  "Machine Learning",
  "System Design",
  "Open Source",
  "Game Development",
  "Cybersecurity",
  "Blockchain",
  "API Development",
];

const SKILL_OPTIONS = [
  "JavaScript",
  "TypeScript",
  "Python",
  "Java",
  "Go",
  "Rust",
  "C++",
  "React",
  "Node.js",
  "Docker",
  "Kubernetes",
  "SQL",
  "Git",
  "AWS",
  "Linux",
  "GraphQL",
];

function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [interests, setInterests] = useState<string[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const toggleItem = (
    item: string,
    list: string[],
    setter: (v: string[]) => void,
  ) => {
    setter(
      list.includes(item) ? list.filter((i) => i !== item) : [...list, item],
    );
  };

  const handleComplete = async () => {
    if (interests.length === 0 || skills.length === 0) {
      toast.error("Please select at least one interest and one skill");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await apiRequestClient("post", "/onboarding", {
        data: { interests, skills },
      });

      if (res.success) {
        toast.success("You're all set!");
        await refreshUser();
        navigate("/dashboard");
      } else {
        toast.error(res.error || "Something went wrong");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-background flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">
            Welcome to DevOS
          </h1>
          <p className="text-muted-foreground text-lg">
            Let's personalize your learning experience
          </p>
        </div>

        <div className="flex justify-center gap-2 mb-4">
          {[0, 1].map((s) => (
            <div
              key={s}
              className={`h-2 w-16 rounded-full transition-colors ${
                s <= step ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>

        {step === 0 && (
          <Card className="shadow-lg animate-in fade-in duration-300">
            <CardHeader>
              <CardTitle className="text-xl">
                What are you interested in?
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Select the areas you'd like to explore. Pick at least one.
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((item) => {
                  const selected = interests.includes(item);
                  return (
                    <Badge
                      key={item}
                      variant={selected ? "default" : "outline"}
                      className={`cursor-pointer px-4 py-2 text-sm transition-all select-none ${
                        selected
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-accent"
                      }`}
                      onClick={() => toggleItem(item, interests, setInterests)}
                    >
                      {selected && <CheckIcon className="h-3 w-3 mr-1" />}
                      {item}
                    </Badge>
                  );
                })}
              </div>
              <Button
                className="w-full h-11 cursor-pointer"
                onClick={() => setStep(1)}
                disabled={interests.length === 0}
              >
                Continue
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 1 && (
          <Card className="shadow-lg animate-in fade-in duration-300">
            <CardHeader>
              <CardTitle className="text-xl">
                What skills do you already have?
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Select the technologies you're familiar with.
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-wrap gap-2">
                {SKILL_OPTIONS.map((item) => {
                  const selected = skills.includes(item);
                  return (
                    <Badge
                      key={item}
                      variant={selected ? "default" : "outline"}
                      className={`cursor-pointer px-4 py-2 text-sm transition-all select-none ${
                        selected
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-accent"
                      }`}
                      onClick={() => toggleItem(item, skills, setSkills)}
                    >
                      {selected && <CheckIcon className="h-3 w-3 mr-1" />}
                      {item}
                    </Badge>
                  );
                })}
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 h-11 cursor-pointer"
                  onClick={() => setStep(0)}
                >
                  Back
                </Button>
                <Button
                  className="flex-1 h-11 cursor-pointer"
                  onClick={handleComplete}
                  disabled={skills.length === 0 || isSubmitting}
                >
                  {isSubmitting ? <BasicLoader /> : "Get Started"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

export default OnboardingPage;
