import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/card";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";
import { Badge } from "../ui/badge";
import { apiRequestClient } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
import BasicLoader from "../atoms/basic-loader";
import NewJourneyDialog from "../organisms/new-journey-dialog";
import {
  BookOpen,
  Target,
  Trophy,
  Plus,
  ChevronRight,
  LogOut,
  Sparkles,
} from "lucide-react";

interface JourneyTask {
  id: string;
  topics: string[];
  dayOnwhichItshouldBeCompleted: number;
  isDone: boolean;
}

interface Journey {
  id: string;
  goal: string;
  daysToComplete: number;
  createdOn: string;
  tasks: JourneyTask[];
  totalTasks: number;
  completedTasks: number;
  progress: number;
}

interface DashboardStats {
  totalJourneys: number;
  activeJourneys: number;
  completedJourneys: number;
  totalTasks: number;
  completedTasks: number;
  overallProgress: number;
}

function DashBoardPage() {
  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showNewJourney, setShowNewJourney] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const fetchData = useCallback(async () => {
    try {
      const [journeysRes, statsRes] = await Promise.all([
        apiRequestClient<Journey[]>("get", "/journeys"),
        apiRequestClient<DashboardStats>("get", "/dashboard/stats"),
      ]);

      if (journeysRes.success) setJourneys(journeysRes.data);
      if (statsRes.success) setStats(statsRes.data);
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleLogout = () => {
    logout();
    navigate("/login");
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
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sparkles className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">DevOS</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              Hey, <span className="font-medium text-foreground">{user?.username}</span>
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="cursor-pointer"
            >
              <LogOut className="h-4 w-4 mr-1" />
              Log out
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <BookOpen className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      {stats.totalJourneys}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Total Journeys
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-500/10">
                    <Target className="h-5 w-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      {stats.activeJourneys}
                    </p>
                    <p className="text-sm text-muted-foreground">Active</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-500/10">
                    <Trophy className="h-5 w-5 text-green-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      {stats.completedTasks}/{stats.totalTasks}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Tasks Done
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <p className="text-2xl font-bold">
                      {stats.overallProgress}%
                    </p>
                    <p className="text-sm text-muted-foreground mb-2">
                      Overall Progress
                    </p>
                    <Progress value={stats.overallProgress} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Journey List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Your Journeys</h2>
            <Button
              onClick={() => setShowNewJourney(true)}
              className="cursor-pointer"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Journey
            </Button>
          </div>

          {journeys.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="p-4 rounded-full bg-muted mb-4">
                  <BookOpen className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-1">
                  No journeys yet
                </h3>
                <p className="text-muted-foreground mb-4 max-w-sm">
                  Start your first learning journey. Tell us what you want to
                  learn and we'll create a personalized plan for you.
                </p>
                <Button
                  onClick={() => setShowNewJourney(true)}
                  className="cursor-pointer"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create your first journey
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {journeys.map((journey) => (
                <Card
                  key={journey.id}
                  className="group cursor-pointer hover:shadow-md transition-all hover:border-primary/30"
                  onClick={() => navigate(`/journey/${journey.id}`)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-lg">
                          {journey.goal}
                        </CardTitle>
                        <CardDescription>
                          {journey.daysToComplete} days plan
                        </CardDescription>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {journey.completedTasks} of {journey.totalTasks} days
                        completed
                      </span>
                      <span className="font-medium">{journey.progress}%</span>
                    </div>
                    <Progress value={journey.progress} className="h-2" />
                    <div className="flex gap-1.5 flex-wrap">
                      {journey.progress === 100 ? (
                        <Badge
                          variant="default"
                          className="bg-green-500/10 text-green-600 border-green-200"
                        >
                          Completed
                        </Badge>
                      ) : journey.completedTasks > 0 ? (
                        <Badge
                          variant="default"
                          className="bg-blue-500/10 text-blue-600 border-blue-200"
                        >
                          In Progress
                        </Badge>
                      ) : (
                        <Badge variant="outline">Not Started</Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      {showNewJourney && (
        <NewJourneyDialog
          onClose={() => setShowNewJourney(false)}
          onCreated={() => {
            setShowNewJourney(false);
            fetchData();
          }}
        />
      )}
    </div>
  );
}

export default DashBoardPage;
