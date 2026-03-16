import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useForm, type SubmitHandler } from "react-hook-form";
import { apiRequestClient } from "@/lib/axios";
import BasicLoader from "../atoms/basic-loader";
import { toast } from "sonner";
import { useNavigate, Link } from "react-router-dom";

type SignupForm = {
  username: string;
  password: string;
};

function SignupPage() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<SignupForm>();

  const navigate = useNavigate();

  const onSubmit: SubmitHandler<SignupForm> = async (data) => {
    try {
      const res = await apiRequestClient("post", "/signup", { data });

      if (!res.success) {
        toast.error(res.error || "Failed to create account");
        reset();
        return;
      }

      toast.success("Account created! Please log in.");
      navigate("/login");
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
            Start your developer learning journey
          </p>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Create an account</CardTitle>
          </CardHeader>

          <CardContent>
            <form
              className="space-y-4"
              id="signup-form"
              onSubmit={handleSubmit(onSubmit)}
            >
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  type="text"
                  id="username"
                  placeholder="Choose a username"
                  className="h-11"
                  {...register("username", { required: true })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  type="password"
                  id="password"
                  placeholder="Choose a password"
                  className="h-11"
                  {...register("password", { required: true })}
                />
              </div>

              <Button
                type="submit"
                form="signup-form"
                className="w-full h-11 cursor-pointer"
                disabled={isSubmitting}
              >
                {isSubmitting ? <BasicLoader /> : "Sign up"}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground mt-4">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-primary font-medium hover:underline"
              >
                Log in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default SignupPage;
