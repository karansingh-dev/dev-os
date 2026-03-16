import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
} from "../ui/card";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";
import { Badge } from "../ui/badge";
import { Checkbox } from "../ui/checkbox";
import { Textarea } from "../ui/textarea";
import { apiRequestClient } from "@/lib/axios";
import BasicLoader from "../atoms/basic-loader";
import { toast } from "sonner";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  Sparkles,
  BookOpen,
  Video,
  Globe,
  Plus,
  Save,
  Trash2,
  Loader2,
  Share2,
} from "lucide-react";
import ShareContentDialog from "../organisms/share-content-dialog";

interface TaskResource {
  id: string;
  url: string;
  type: "ARTICLE" | "VIDEO" | "WEBSITE";
}

interface Note {
  id: string;
  content: string;
  createdOn: string;
  updatedOn: string;
}

interface JourneyTask {
  id: string;
  topics: string[];
  dayOnwhichItshouldBeCompleted: number;
  isDone: boolean;
  completedOn: string | null;
  taskResource: TaskResource[];
  notes: Note[];
}

interface JourneyDetail {
  id: string;
  goal: string;
  daysToComplete: number;
  createdOn: string;
  tasks: JourneyTask[];
  totalTasks: number;
  completedTasks: number;
  progress: number;
}

function JourneyPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [journey, setJourney] = useState<JourneyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set());
  const [loadingResources, setLoadingResources] = useState<Set<string>>(
    new Set(),
  );
  const [togglingTask, setTogglingTask] = useState<Set<string>>(new Set());
  const [showNoteFor, setShowNoteFor] = useState<string | null>(null);
  const [noteContent, setNoteContent] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [editNoteContent, setEditNoteContent] = useState("");
  const [shareTaskId, setShareTaskId] = useState<string | null>(null);

  const fetchJourney = useCallback(async () => {
    if (!id) return;
    try {
      const res = await apiRequestClient<JourneyDetail>(
        "get",
        `/journey/${id}`,
      );
      if (res.success) {
        setJourney(res.data);
        // Auto-expand the first incomplete day
        const firstIncomplete = res.data.tasks.find((t: JourneyTask) => !t.isDone);
        if (firstIncomplete) {
          setExpandedDays(new Set([firstIncomplete.id]));
        }
      } else {
        toast.error("Journey not found");
        navigate("/dashboard");
      }
    } catch {
      toast.error("Failed to load journey");
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchJourney();
  }, [fetchJourney]);

  const toggleDay = (taskId: string) => {
    setExpandedDays((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  };

  const handleToggleTask = async (taskId: string) => {
    setTogglingTask((prev) => new Set(prev).add(taskId));
    try {
      const res = await apiRequestClient("put", `/task/${taskId}/toggle`);
      if (res.success) {
        await fetchJourney();
      } else {
        toast.error("Failed to update task");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setTogglingTask((prev) => {
        const next = new Set(prev);
        next.delete(taskId);
        return next;
      });
    }
  };

  const handleGenerateResources = async (taskId: string) => {
    setLoadingResources((prev) => new Set(prev).add(taskId));
    try {
      const res = await apiRequestClient(
        "post",
        `/task/${taskId}/resources`,
      );
      if (res.success) {
        await fetchJourney();
        toast.success("Resources generated!");
      } else {
        toast.error("Failed to generate resources");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoadingResources((prev) => {
        const next = new Set(prev);
        next.delete(taskId);
        return next;
      });
    }
  };

  const handleSaveNote = async (taskId: string) => {
    if (!noteContent.trim()) return;
    setSavingNote(true);
    try {
      const res = await apiRequestClient("post", `/task/${taskId}/notes`, {
        data: { content: noteContent.trim() },
      });
      if (res.success) {
        setNoteContent("");
        setShowNoteFor(null);
        await fetchJourney();
        toast.success("Note saved!");
      }
    } catch {
      toast.error("Failed to save note");
    } finally {
      setSavingNote(false);
    }
  };

  const handleUpdateNote = async (noteId: string) => {
    if (!editNoteContent.trim()) return;
    setSavingNote(true);
    try {
      const res = await apiRequestClient("put", `/note/${noteId}`, {
        data: { content: editNoteContent.trim() },
      });
      if (res.success) {
        setEditingNote(null);
        setEditNoteContent("");
        await fetchJourney();
        toast.success("Note updated!");
      }
    } catch {
      toast.error("Failed to update note");
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    try {
      const res = await apiRequestClient("delete", `/note/${noteId}`);
      if (res.success) {
        await fetchJourney();
        toast.success("Note deleted");
      }
    } catch {
      toast.error("Failed to delete note");
    }
  };

  const getResourceIcon = (type: string) => {
    switch (type) {
      case "ARTICLE":
        return <BookOpen className="h-3.5 w-3.5" />;
      case "VIDEO":
        return <Video className="h-3.5 w-3.5" />;
      case "WEBSITE":
        return <Globe className="h-3.5 w-3.5" />;
      default:
        return <ExternalLink className="h-3.5 w-3.5" />;
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <BasicLoader color="border-primary" />
      </div>
    );
  }

  if (!journey) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3 mb-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/dashboard")}
              className="cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex-1">
              <h1 className="text-xl font-bold">{journey.goal}</h1>
              <p className="text-sm text-muted-foreground">
                {journey.daysToComplete} day journey
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Progress value={journey.progress} className="flex-1 h-2" />
            <span className="text-sm font-medium min-w-[3rem] text-right">
              {journey.progress}%
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {journey.completedTasks} of {journey.totalTasks} days completed
          </p>
        </div>
      </header>

      {/* Day-by-day content */}
      <main className="max-w-4xl mx-auto px-6 py-6 space-y-3">
        {journey.tasks.map((task) => {
          const isExpanded = expandedDays.has(task.id);
          const isLoadingRes = loadingResources.has(task.id);
          const isToggling = togglingTask.has(task.id);
          const shareTask = shareTaskId === task.id ? task : null;

          return (
            <Card
              key={task.id}
              className={`transition-all ${
                task.isDone
                  ? "bg-muted/30 border-green-200/50"
                  : isExpanded
                    ? "border-primary/30 shadow-sm"
                    : ""
              }`}
            >
              {/* Day header - clickable to expand */}
              <div
                className="flex items-center gap-3 px-5 py-4 cursor-pointer select-none"
                onClick={() => toggleDay(task.id)}
              >
                <div
                  className="flex-shrink-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isToggling) handleToggleTask(task.id);
                  }}
                >
                  {isToggling ? (
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  ) : (
                    <Checkbox
                      checked={task.isDone}
                      className="h-5 w-5 cursor-pointer"
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-semibold ${task.isDone ? "line-through text-muted-foreground" : ""}`}
                    >
                      Day {task.dayOnwhichItshouldBeCompleted}
                    </span>
                    {task.isDone && (
                      <Badge
                        variant="default"
                        className="bg-green-500/10 text-green-600 border-green-200 text-[10px] px-1.5 py-0"
                      >
                        Done
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {task.topics.map((topic, i) => (
                      <Badge
                        key={i}
                        variant="outline"
                        className={`text-xs ${task.isDone ? "opacity-60" : ""}`}
                      >
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {task.notes.length > 0 && (
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  )}
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              </div>

              {/* Expanded content */}
              {isExpanded && (
                <CardContent className="pt-0 pb-5 px-5 space-y-4 border-t ml-8">
                  {/* Topics detail */}
                  <div className="pt-4">
                    <h4 className="text-sm font-semibold mb-2">
                      Topics to cover
                    </h4>
                    <ul className="space-y-1">
                      {task.topics.map((topic, i) => (
                        <li
                          key={i}
                          className="text-sm text-muted-foreground flex items-center gap-2"
                        >
                          <div className="h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                          {topic}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Resources */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-semibold">Resources</h4>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShareTaskId(task.id)}
                          className="cursor-pointer text-xs h-7"
                        >
                          <Share2 className="h-3 w-3 mr-1" />
                          Generate Content
                        </Button>
                        {task.taskResource.length === 0 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleGenerateResources(task.id)}
                            disabled={isLoadingRes}
                            className="cursor-pointer text-xs h-7"
                          >
                            {isLoadingRes ? (
                              <>
                                <BasicLoader color="border-primary" />
                                Generating...
                              </>
                            ) : (
                              <>
                                <Sparkles className="h-3 w-3 mr-1" />
                                Generate Resources
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </div>

                    {task.taskResource.length > 0 ? (
                      <div className="grid gap-2">
                        {task.taskResource.map((resource) => (
                          <a
                            key={resource.id}
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 p-2.5 rounded-lg border bg-card hover:bg-accent/50 transition-colors text-sm group"
                          >
                            <div
                              className={`p-1.5 rounded ${
                                resource.type === "ARTICLE"
                                  ? "bg-blue-500/10 text-blue-500"
                                  : resource.type === "VIDEO"
                                    ? "bg-red-500/10 text-red-500"
                                    : "bg-green-500/10 text-green-500"
                              }`}
                            >
                              {getResourceIcon(resource.type)}
                            </div>
                            <span className="flex-1 truncate">
                              {resource.url}
                            </span>
                            <Badge variant="outline" className="text-[10px]">
                              {resource.type}
                            </Badge>
                            <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                          </a>
                        ))}
                      </div>
                    ) : (
                      !isLoadingRes && (
                        <p className="text-xs text-muted-foreground">
                          No resources yet. Click "Generate Resources" to get
                          curated learning materials.
                        </p>
                      )
                    )}
                  </div>

                  {/* Notes */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-semibold">Notes</h4>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setShowNoteFor(
                            showNoteFor === task.id ? null : task.id,
                          );
                          setNoteContent("");
                        }}
                        className="cursor-pointer text-xs h-7"
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        Add Note
                      </Button>
                    </div>

                    {/* New note form */}
                    {showNoteFor === task.id && (
                      <div className="space-y-2 mb-3">
                        <Textarea
                          placeholder="Write your notes here... What did you learn? Any key takeaways?"
                          className="min-h-[80px] resize-none text-sm"
                          value={noteContent}
                          onChange={(e) => setNoteContent(e.target.value)}
                          autoFocus
                        />
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setShowNoteFor(null);
                              setNoteContent("");
                            }}
                            className="cursor-pointer text-xs h-7"
                          >
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleSaveNote(task.id)}
                            disabled={!noteContent.trim() || savingNote}
                            className="cursor-pointer text-xs h-7"
                          >
                            {savingNote ? (
                              <BasicLoader />
                            ) : (
                              <>
                                <Save className="h-3 w-3 mr-1" />
                                Save
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Existing notes */}
                    {task.notes.length > 0 ? (
                      <div className="space-y-2">
                        {task.notes.map((note) => (
                          <div
                            key={note.id}
                            className="p-3 rounded-lg border bg-card"
                          >
                            {editingNote === note.id ? (
                              <div className="space-y-2">
                                <Textarea
                                  className="min-h-[60px] resize-none text-sm"
                                  value={editNoteContent}
                                  onChange={(e) =>
                                    setEditNoteContent(e.target.value)
                                  }
                                  autoFocus
                                />
                                <div className="flex gap-2 justify-end">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setEditingNote(null)}
                                    className="cursor-pointer text-xs h-7"
                                  >
                                    Cancel
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={() => handleUpdateNote(note.id)}
                                    disabled={savingNote}
                                    className="cursor-pointer text-xs h-7"
                                  >
                                    <Save className="h-3 w-3 mr-1" />
                                    Update
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <p className="text-sm whitespace-pre-wrap">
                                  {note.content}
                                </p>
                                <div className="flex items-center justify-between mt-2">
                                  <span className="text-[10px] text-muted-foreground">
                                    {new Date(
                                      note.updatedOn,
                                    ).toLocaleDateString("en-US", {
                                      month: "short",
                                      day: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </span>
                                  <div className="flex gap-1">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="cursor-pointer h-6 w-6 p-0"
                                      onClick={() => {
                                        setEditingNote(note.id);
                                        setEditNoteContent(note.content);
                                      }}
                                    >
                                      <FileText className="h-3 w-3" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="cursor-pointer h-6 w-6 p-0 text-destructive hover:text-destructive"
                                      onClick={() =>
                                        handleDeleteNote(note.id)
                                      }
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  </div>
                                </div>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      showNoteFor !== task.id && (
                        <p className="text-xs text-muted-foreground">
                          No notes yet. Add notes to track your learnings.
                        </p>
                      )
                    )}
                  </div>
                </CardContent>
              )}

              {shareTask && (
                <ShareContentDialog
                  taskId={shareTask.id}
                  day={shareTask.dayOnwhichItshouldBeCompleted}
                  topics={shareTask.topics}
                  onClose={() => setShareTaskId(null)}
                />
              )}
            </Card>
          );
        })}
      </main>
    </div>
  );
}

export default JourneyPage;
