import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { createUserWithEmailAndPassword, sendEmailVerification, signOut } from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/firebase";
import { useAuth } from "@/context/AuthContext";
import { getFirebaseErrorMessage, isInstitutionalEmail } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function Register() {
  const { isAuthorized, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [registeredEmail, setRegisteredEmail] = useState("");

  if (!loading && isAuthorized) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setRegisteredEmail("");

    if (!isFirebaseConfigured || !auth) {
      setError("Firebase is not configured yet.");
      return;
    }

    const trimmedEmail = email.trim();
    if (!isInstitutionalEmail(trimmedEmail)) {
      setError("Only institutional email addresses ending in .ac.bd (such as student@iiuc.ac.bd) are allowed.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
      await sendEmailVerification(cred.user);
      await signOut(auth);

      setRegisteredEmail(trimmedEmail);
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <Card>
        <CardHeader>
          <CardTitle>Create Institutional Account</CardTitle>
          <CardDescription>
            Register using an academic email ending in ac.bd. Verification is required before access.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {registeredEmail && (
            <Alert variant="success" className="mb-4">
              <AlertTitle>Verification email sent</AlertTitle>
              <AlertDescription>
                We sent a verification link to {registeredEmail}. Open the link in your inbox (or
                spam folder), then{" "}
                <Link to="/login" className="font-medium underline underline-offset-4">
                  sign in here
                </Link>
                .
              </AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="register-email" className="text-sm font-medium text-slate-700">
                Institutional Email
              </label>
              <Input
                id="register-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@iiuc.ac.bd"
                autoComplete="email"
                disabled={submitting}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="register-password" className="text-sm font-medium text-slate-700">
                Password
              </label>
              <Input
                id="register-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                autoComplete="new-password"
                disabled={submitting}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="register-confirm" className="text-sm font-medium text-slate-700">
                Confirm Password
              </label>
              <Input
                id="register-confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                disabled={submitting}
              />
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Creating Account..." : "Register"}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already verified?{" "}
            <Link to="/login" className="font-medium text-slate-900 underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
