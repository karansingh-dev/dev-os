import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useForm, type SubmitHandler } from "react-hook-form";
import { apiRequestClient } from "@/lib/axios";
import BasicLoader from "../atoms/basic-loader";
import { toast } from "sonner";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/auth-context";

type LoginForm = {
  username: string;
  password: string;
};

function LoginPage() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<LoginForm>();

  const navigate = useNavigate();
  const { login } = useAuth();

  const onSubmit: SubmitHandler<LoginForm> = async (data) => {
    try {
      const res = await apiRequestClient<{
        token: string;
        user: { isOnBoarded: boolean };
      }>("post", "/login", { data });

      if (!res.success) {
        toast.error(res.error || "Failed to login");
        reset();
        return;
      }

      toast.success("Welcome back!");
      await login(res.data.token);

      if (!res.data.user.isOnBoarded) {
        navigate("/onboarding");
      } else {
        navigate("/dashboard");
      }
    } catch {
      toast.error("Something went wrong");
      reset();
    }
  };

  return (
    <div className="bg-background flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">DevOS</h1>
          <p className="text-muted-foreground">
            Your developer learning companion
          </p>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Welcome back</CardTitle>
          </CardHeader>

          <CardContent>
            <form
              className="space-y-4"
              id="login-form"
              onSubmit={handleSubmit(onSubmit)}
            >
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  type="text"
                  id="username"
                  placeholder="Enter your username"
                  className="h-11"
                  {...register("username", { required: true })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  type="password"
                  id="password"
                  placeholder="Enter your password"
                  className="h-11"
                  {...register("password", { required: true })}
                />
              </div>

              <Button
                type="submit"
                form="login-form"
                className="w-full h-11 cursor-pointer"
                disabled={isSubmitting}
              >
                {isSubmitting ? <BasicLoader /> : "Log in"}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground mt-4">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="text-primary font-medium hover:underline"
              >
                Sign up
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default LoginPage;
