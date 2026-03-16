import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { apiRequestClient } from "@/lib/axios";
import BasicLoader from "../atoms/basic-loader";
import { toast } from "sonner";
import {
  X,
  Copy,
  Check,
  RefreshCw,
  Linkedin,
  Twitter,
  Sparkles,
} from "lucide-react";

interface ShareContentDialogProps {
  taskId: string;
  day: number;
  topics: string[];
  onClose: () => void;
}

export default function ShareContentDialog({
  taskId,
  day,
  topics,
  onClose,
}: ShareContentDialogProps) {
  const [linkedin, setLinkedin] = useState("");
  const [twitter, setTwitter] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [copiedLinkedin, setCopiedLinkedin] = useState(false);
  const [copiedTwitter, setCopiedTwitter] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setCopiedLinkedin(false);
    setCopiedTwitter(false);
    try {
      const res = await apiRequestClient<{
        linkedin: string;
        twitter: string;
      }>("post", `/task/${taskId}/generate-content`);

      if (res.success) {
        setLinkedin(res.data.linkedin);
        setTwitter(res.data.twitter);
        setHasGenerated(true);
      } else {
        toast.error("Failed to generate content");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async (text: string, platform: "linkedin" | "twitter") => {
    try {
      await navigator.clipboard.writeText(text);
      if (platform === "linkedin") {
        setCopiedLinkedin(true);
        setTimeout(() => setCopiedLinkedin(false), 2000);
      } else {
        setCopiedTwitter(true);
        setTimeout(() => setCopiedTwitter(false), 2000);
      }
      toast.success("Copied to clipboard!");
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <Card className="relative w-full max-w-2xl mx-4 max-h-[85vh] overflow-hidden shadow-2xl z-10">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Build In Public
              </CardTitle>
              <CardDescription className="mt-1">
                Generate a shareable post about Day {day} — {topics.join(", ")}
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
        </CardHeader>

        <CardContent className="overflow-y-auto max-h-[65vh] space-y-5">
          {/* Generate / Regenerate button */}
          {!hasGenerated ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="p-3 rounded-full bg-primary/10 mb-4">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <p className="text-muted-foreground mb-1 text-sm">
                Generate a post from your topics and notes for this day.
              </p>
              <p className="text-muted-foreground mb-5 text-xs">
                Share your learning journey on LinkedIn or Twitter/X.
              </p>
              <Button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <BasicLoader /> Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Content
                  </>
                )}
              </Button>
            </div>
          ) : (
            <>
              {/* LinkedIn */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded bg-blue-600/10">
                      <Linkedin className="h-4 w-4 text-blue-600" />
                    </div>
                    <span className="text-sm font-semibold">LinkedIn</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(linkedin, "linkedin")}
                    className="cursor-pointer text-xs h-7"
                  >
                    {copiedLinkedin ? (
                      <>
                        <Check className="h-3 w-3 mr-1 text-green-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 mr-1" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
                <div className="p-4 rounded-lg border bg-muted/30 text-sm whitespace-pre-wrap leading-relaxed max-h-[200px] overflow-y-auto">
                  {linkedin}
                </div>
              </div>

              {/* Twitter */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded bg-foreground/10">
                      <Twitter className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-semibold">Twitter / X</span>
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                      {twitter.length}/280
                    </Badge>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(twitter, "twitter")}
                    className="cursor-pointer text-xs h-7"
                  >
                    {copiedTwitter ? (
                      <>
                        <Check className="h-3 w-3 mr-1 text-green-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 mr-1" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
                <div className="p-4 rounded-lg border bg-muted/30 text-sm whitespace-pre-wrap leading-relaxed">
                  {twitter}
                </div>
              </div>

              {/* Regenerate */}
              <div className="flex justify-center pt-2">
                <Button
                  variant="outline"
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="cursor-pointer"
                >
                  {isGenerating ? (
                    <>
                      <BasicLoader color="border-primary" /> Regenerating...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Regenerate
                    </>
                  )}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
