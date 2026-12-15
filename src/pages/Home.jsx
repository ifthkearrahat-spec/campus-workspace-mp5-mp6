import { Link } from "react-router-dom";
import { ShieldCheck, FileText, Lock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  const { isAuthorized } = useAuth();

  return (
    <div className="space-y-10 py-4">
      <section className="rounded-lg border bg-white p-6 shadow-sm sm:p-10">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          CSE-2340 Campus Portal
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Campus Workspace for Personal Study Notes
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
          An extension of the Secure Login Portal and Notes application. Sign in with your verified
          institutional email address to keep your personal lecture notes and reminders organized
          in one private workspace.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          {isAuthorized ? (
            <Button asChild size="lg">
              <Link to="/dashboard">Go to Dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild size="lg">
                <Link to="/login">Sign In</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/register">Register with Institutional Email</Link>
              </Button>
            </>
          )}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <ShieldCheck className="mb-2 h-5 w-5 text-slate-700" />
            <CardTitle className="text-base">Institutional Access</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">
            Registration and sign-in are restricted to academic email addresses ending in ac.bd,
            such as student@iiuc.ac.bd.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Lock className="mb-2 h-5 w-5 text-slate-700" />
            <CardTitle className="text-base">Verified Accounts</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">
            Every student must verify their institutional email address before entering the
            dashboard or managing notes.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <FileText className="mb-2 h-5 w-5 text-slate-700" />
            <CardTitle className="text-base">Private Cloud Notes</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">
            Create, edit, and remove your personal notes in Firestore with ownership checks tied
            to your account UID.
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
