import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Flame, Target } from "lucide-react";
import { ApiError, apiPost } from "@/lib/api";
import { beginSession } from "@/lib/session";
import type { UserOut } from "@/lib/types";
import { Logo } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const DEMO_EMAIL = "demo@kalamrobot.in";
const DEMO_PASSWORD = "demo1234";

function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    const body = err.body as { detail?: unknown } | null;
    if (typeof body?.detail === "string") return body.detail;
    if (Array.isArray(body?.detail) && body.detail.length > 0) {
      const first = body.detail[0] as { msg?: string };
      return first.msg ?? "Invalid input";
    }
  }
  return "Something went wrong — try again";
}

export default function Login() {
  const navigate = useNavigate();
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");

  const login = useMutation({
    mutationFn: (body: { email: string; password: string }) => apiPost<UserOut>("/auth/login", body),
    onSuccess: async (user) => {
      await beginSession();
      toast.success(`Welcome back, ${user.name}!`);
      navigate("/dashboard");
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const signup = useMutation({
    mutationFn: (body: { name: string; email: string; password: string }) =>
      apiPost<UserOut>("/auth/signup", body),
    onSuccess: async (user) => {
      await beginSession();
      toast.success(`Welcome to KalamRobot, ${user.name}! Day 1 of 365 starts now.`);
      navigate("/dashboard");
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  return (
    <div className="grid min-h-svh grid-cols-1 lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-b from-[#0369A1] to-[#0F172A] p-12 text-white lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{ backgroundImage: "radial-gradient(#7DD3FC 1px, transparent 1px)", backgroundSize: "26px 26px" }}
        />
        <div className="relative">
          <span className="font-heading text-3xl">
            Kalam<span className="text-sky-300">Robot</span>
          </span>
        </div>
        <div className="relative space-y-6">
          <p className="font-heading text-4xl leading-snug">
            “Sheelam Param Bhushanam”<br />
            <span className="text-lg text-sky-200">— character is the highest ornament</span>
          </p>
          <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur" data-testid="auth-targets-preview">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-sky-200">
              <Target className="size-4" /> A daily target preview
            </p>
            <ul className="mt-3 space-y-2 text-sm text-sky-50">
              <li className="flex items-center gap-2"><Flame className="size-4 text-amber-300" /> Read 3 current-affair items</li>
              <li className="flex items-center gap-2"><Flame className="size-4 text-amber-300" /> Attempt 10 PYQ MCQs</li>
              <li className="flex items-center gap-2"><Flame className="size-4 text-amber-300" /> Write 1 GS Mains answer</li>
            </ul>
          </div>
        </div>
        <p className="relative text-xs text-sky-200/80">Discipline × Pattern Intelligence</p>
      </div>

      {/* Form panel */}
      <div className="flex flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden">
            <Logo />
          </div>
          <h1 className="mt-8 font-heading text-3xl tracking-tight text-slate-900">Begin your ascent.</h1>
          <p className="mt-1 text-sm text-slate-500">Streaks, targets and pattern intelligence — saved to your account.</p>

          <Tabs defaultValue="login" className="mt-8">
            <TabsList className="grid w-full grid-cols-2" data-testid="auth-tabs">
              <TabsTrigger value="login" data-testid="auth-tab-login">Login</TabsTrigger>
              <TabsTrigger value="signup" data-testid="auth-tab-signup">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-email">Email</Label>
                <Input
                  id="login-email"
                  data-testid="login-email-input"
                  type="email"
                  placeholder="aspirant@example.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password">Password</Label>
                <Input
                  id="login-password"
                  data-testid="login-password-input"
                  type="password"
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
              </div>
              <Button
                data-testid="login-submit-button"
                className="w-full rounded-full bg-sky-600 hover:bg-sky-700"
                size="lg"
                disabled={login.isPending}
                onClick={() => login.mutate({ email: loginEmail, password: loginPassword })}
              >
                {login.isPending ? "Signing in…" : "Login"}
              </Button>
              <Button
                data-testid="login-demo-fill-button"
                variant="outline"
                className="w-full rounded-full border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                onClick={() => {
                  setLoginEmail(DEMO_EMAIL);
                  setLoginPassword(DEMO_PASSWORD);
                }}
              >
                Fill demo account
              </Button>
            </TabsContent>

            <TabsContent value="signup" className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="signup-name">Your name</Label>
                <Input
                  id="signup-name"
                  data-testid="signup-name-input"
                  placeholder="Kalam's next aspirant"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-email">Email</Label>
                <Input
                  id="signup-email"
                  data-testid="signup-email-input"
                  type="email"
                  placeholder="aspirant@example.com"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-password">Password (min 8 characters)</Label>
                <Input
                  id="signup-password"
                  data-testid="signup-password-input"
                  type="password"
                  placeholder="••••••••"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                />
              </div>
              <Button
                data-testid="signup-submit-button"
                className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700"
                size="lg"
                disabled={signup.isPending}
                onClick={() => signup.mutate({ name: signupName, email: signupEmail, password: signupPassword })}
              >
                {signup.isPending ? "Creating…" : "Create account"}
              </Button>
            </TabsContent>
          </Tabs>

          <p className="mt-6 text-center text-xs text-slate-400">
            By continuing you agree to keep the streak alive. <Link to="/" className="text-sky-600 hover:underline">Back to home</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
