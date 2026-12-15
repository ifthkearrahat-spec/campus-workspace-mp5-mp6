import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/firebase";
import { useAuth } from "@/context/AuthContext";
import { formatNoteDate, getFirebaseErrorMessage } from "@/lib/validation";
import PageHeader from "@/components/PageHeader";
import SummaryCard from "@/components/SummaryCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

function sortNotesByDateDesc(items) {
  return [...items].sort((a, b) => {
    const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
    const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
    return timeB - timeA;
  });
}

export default function Dashboard() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboardNotes() {
      if (!db || !user) {
        if (active) setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      try {
        const notesQuery = query(
          collection(db, "notes"),
          where("userId", "==", user.uid)
        );
        const snapshot = await getDocs(notesQuery);
        const list = snapshot.docs.map((docItem) => ({
          id: docItem.id,
          ...docItem.data(),
        }));
        if (active) {
          setNotes(sortNotesByDateDesc(list));
        }
      } catch (err) {
        if (active) {
          setError(getFirebaseErrorMessage(err));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDashboardNotes();
    return () => {
      active = false;
    };
  }, [user]);

  const recentNotes = notes.slice(0, 3);
  const latestNoteDate = notes.length > 0 ? formatNoteDate(notes[0].createdAt) : "No notes yet";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Dashboard"
        description={`Welcome back, ${user?.email}. Here is an overview of your personal workspace.`}
        action={
          <Button asChild>
            <Link to="/notes">Open My Notes</Link>
          </Button>
        }
      />

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Total Personal Notes"
          value={loading ? "..." : notes.length}
          helperText="Saved in your private notes collection"
        />
        <SummaryCard
          label="Latest Note Activity"
          value={loading ? "..." : notes.length > 0 ? "Active" : "Empty"}
          helperText={loading ? "Loading..." : latestNoteDate}
        />
        <SummaryCard
          label="Account Status"
          value="Verified"
          helperText={user?.email}
        />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-base">Recent Notes</CardTitle>
          <Button asChild variant="link" size="sm" className="px-0">
            <Link to="/notes">Manage all notes</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-slate-600">Loading recent notes...</p>
          ) : recentNotes.length === 0 ? (
            <div className="rounded-md border border-dashed p-6 text-center">
              <p className="text-sm text-slate-600">You have not created any notes yet.</p>
              <Button asChild variant="outline" size="sm" className="mt-3">
                <Link to="/notes">Create your first note</Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y">
              {recentNotes.map((note) => (
                <div key={note.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                    <h3 className="text-sm font-medium text-slate-900">{note.title}</h3>
                    <span className="text-xs text-slate-500">
                      {formatNoteDate(note.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">{note.content}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
