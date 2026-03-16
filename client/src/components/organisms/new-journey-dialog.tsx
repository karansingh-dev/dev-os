import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/card";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Badge } from "../ui/badge";
import { apiRequestClient } from "@/lib/axios";
import BasicLoader from "../atoms/basic-loader";
import { toast } from "sonner";
import { X, Sparkles, ArrowRight, ArrowLeft, Check } from "lucide-react";

interface NewJourneyDialogProps {
  onClose: () => void;
  onCreated: () => void;
}

type Step = "input" | "review-goal" | "review-syllabus" | "creating";

export default function NewJourneyDialog({
  onClose,
  onCreated,
}: NewJourneyDialogProps) {
  const [step, setStep] = useState<Step>("input");
  const [message, setMessage] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const [goal, setGoal] = useState("");
  const [daysToComplete, setDaysToComplete] = useState(30);
  const [syllabus, setSyllabus] = useState<Record<string, string[]> | null>(
    null,
  );

  const handleGenerateGoal = async () => {
    if (!message.trim()) {
      toast.error("Please describe what you want to learn");
      return;
    }

    setIsGenerating(true);
    try {
      const res = await apiRequestClient<{
        goal: string;
        daysToComplete: number;
      }>("post", "/journey/generate-goal", {
        data: { message: message.trim() },
      });

      if (res.success) {
        setGoal(res.data.goal);
        setDaysToComplete(res.data.daysToComplete);
        setStep("review-goal");
      } else {
        toast.error("Failed to generate goal");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateSyllabus = async () => {
    setIsGenerating(true);
    try {
      const res = await apiRequestClient<Record<string, string[]>>(
        "post",
        "/journey/generate-syllabus",
        { data: { goal, daysToComplete } },
      );

      if (res.success) {
        setSyllabus(res.data);
        setStep("review-syllabus");
      } else {
        toast.error("Failed to generate syllabus");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCreate = async () => {
    setStep("creating");
    try {
      const res = await apiRequestClient("post", "/journey", {
        data: { goal, daysToComplete, syllabus },
      });

      if (res.success) {
        toast.success("Journey created!");
        onCreated();
      } else {
        toast.error("Failed to create journey");
        setStep("review-syllabus");
      }
    } catch {
      toast.error("Something went wrong");
      setStep("review-syllabus");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <Card className="relative w-full max-w-2xl mx-4 max-h-[85vh] overflow-hidden shadow-2xl z-10">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                {step === "input" && "Start a New Journey"}
                {step === "review-goal" && "Review Your Goal"}
                {step === "review-syllabus" && "Review Your Syllabus"}
                {step === "creating" && "Creating Journey..."}
              </CardTitle>
              <CardDescription className="mt-1">
                {step === "input" &&
                  "Describe what you want to learn and AI will create a plan for you"}
                {step === "review-goal" &&
                  "Confirm or adjust the generated goal and timeline"}
                {step === "review-syllabus" &&
                  "Here's your day-by-day learning plan"}
                {step === "creating" && "Setting everything up for you..."}
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="cursor-pointer"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Step indicator */}
          <div className="flex gap-2 mt-3">
            {["input", "review-goal", "review-syllabus"].map((s, i) => (
              <div
                key={s}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  ["input", "review-goal", "review-syllabus"].indexOf(step) >= i
                    ? "bg-primary"
                    : "bg-muted"
                }`}
              />
            ))}
          </div>
        </CardHeader>

        <CardContent className="overflow-y-auto max-h-[60vh] space-y-4">
          {/* Step 1: Input */}
          {step === "input" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>What do you want to learn?</Label>
                <Textarea
                  placeholder="e.g., I want to learn React from scratch and build a full-stack app, I want to master Docker and Kubernetes for deployment..."
                  className="min-h-[120px] resize-none"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  autoFocus
                />
              </div>
              <Button
                className="w-full h-11 cursor-pointer"
                onClick={handleGenerateGoal}
                disabled={!message.trim() || isGenerating}
              >
                {isGenerating ? (
                  <>
                    <BasicLoader /> Generating goal...
                  </>
                ) : (
                  <>
                    Generate Goal <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Step 2: Review Goal */}
          {step === "review-goal" && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/50 border space-y-3">
                <div className="space-y-2">
                  <Label>Goal</Label>
                  <Input
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    className="h-11 font-medium"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Days to Complete</Label>
                  <Input
                    type="number"
                    value={daysToComplete}
                    onChange={(e) =>
                      setDaysToComplete(parseInt(e.target.value) || 1)
                    }
                    min={1}
                    max={365}
                    className="h-11 w-32"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 h-11 cursor-pointer"
                  onClick={() => setStep("input")}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
                <Button
                  className="flex-1 h-11 cursor-pointer"
                  onClick={handleGenerateSyllabus}
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <>
                      <BasicLoader /> Generating syllabus...
                    </>
                  ) : (
                    <>
                      Generate Syllabus{" "}
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Review Syllabus */}
          {step === "review-syllabus" && syllabus && (
            <div className="space-y-4">
              <div className="space-y-2 max-h-[40vh] overflow-y-auto pr-1">
                {Object.entries(syllabus).map(([day, topics]) => (
                  <div
                    key={day}
                    className="flex gap-3 p-3 rounded-lg bg-muted/30 border"
                  >
                    <div className="flex-shrink-0 w-16 text-center">
                      <span className="text-xs text-muted-foreground uppercase tracking-wider">
                        Day
                      </span>
                      <p className="text-lg font-bold text-primary">{day}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 items-center">
                      {topics.map((topic, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 h-11 cursor-pointer"
                  onClick={() => setStep("review-goal")}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
                <Button
                  className="flex-1 h-11 cursor-pointer"
                  onClick={handleCreate}
                >
                  <Check className="h-4 w-4 mr-2" />
                  Create Journey
                </Button>
              </div>
            </div>
          )}

          {/* Creating */}
          {step === "creating" && (
            <div className="flex flex-col items-center justify-center py-12">
              <BasicLoader color="border-primary" />
              <p className="text-muted-foreground mt-4">
                Creating your learning journey...
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
