import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { sendEmailVerification, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/firebase";
import { useAuth } from "@/context/AuthContext";
import { getFirebaseErrorMessage, isInstitutionalEmail } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function Login() {
  const { isAuthorized, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  if (!loading && isAuthorized) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setNeedsVerification(false);

    if (!isFirebaseConfigured || !auth) {
      setError("Firebase is not configured yet.");
      return;
    }

    const trimmedEmail = email.trim();
    if (!isInstitutionalEmail(trimmedEmail)) {
      setError("Please sign in with a valid institutional email ending in .ac.bd (e.g., student@iiuc.ac.bd).");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
      await cred.user.reload();

      if (!cred.user.emailVerified) {
        await signOut(auth);
        setNeedsVerification(true);
        setError("Your email is not verified yet. Please open the verification link sent to your institutional inbox, then try again.");
        return;
      }

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    setError("");
    setInfo("");

    if (!isFirebaseConfigured || !auth) return;
    const trimmedEmail = email.trim();
    if (!isInstitutionalEmail(trimmedEmail) || !password) {
      setError("Enter your institutional email and password above to resend the verification email.");
      return;
    }

    setResending(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
      await cred.user.reload();
      if (cred.user.emailVerified) {
        navigate("/dashboard", { replace: true });
        return;
      }
      await sendEmailVerification(cred.user);
      await signOut(auth);
      setNeedsVerification(false);
      setInfo("Verification email sent again. Please check your inbox and spam folder before signing in.");
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <Card>
        <CardHeader>
          <CardTitle>Institutional Sign In</CardTitle>
          <CardDescription>
            Sign in with your verified ac.bd email address to open your workspace.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {info && (
              <Alert variant="success">
                <AlertDescription>{info}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <label htmlFor="login-email" className="text-sm font-medium text-slate-700">
                Institutional Email
              </label>
              <Input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@iiuc.ac.bd"
                autoComplete="email"
                disabled={submitting || resending}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="text-sm font-medium text-slate-700">
                Password
              </label>
              <Input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                disabled={submitting || resending}
              />
            </div>

            <Button type="submit" className="w-full" disabled={submitting || resending}>
              {submitting ? "Signing In..." : "Sign In"}
            </Button>

            {needsVerification && (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleResendVerification}
                disabled={resending || submitting}
              >
                {resending ? "Sending..." : "Resend Verification Email"}
              </Button>
            )}
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            New to Campus Workspace?{" "}
            <Link to="/register" className="font-medium text-slate-900 underline underline-offset-4">
              Register here
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
