import { useCallback, useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/firebase";
import { useAuth } from "@/context/AuthContext";
import { getFirebaseErrorMessage } from "@/lib/validation";
import PageHeader from "@/components/PageHeader";
import NoteForm from "@/components/NoteForm";
import NoteItem from "@/components/NoteItem";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function sortNotesByDateDesc(items) {
  return [...items].sort((a, b) => {
    const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
    const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
    return timeB - timeA;
  });
}

export default function Notes() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [editingNote, setEditingNote] = useState(null);
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const fetchNotes = useCallback(async () => {
    if (!db || !user) {
      setLoading(false);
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
      setNotes(sortNotesByDateDesc(list));
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const handleCreateNote = async ({ title, content }) => {
    if (!db || !user) return false;
    setSubmitting(true);
    setError("");
    setStatusMessage("");
    try {
      await addDoc(collection(db, "notes"), {
        title,
        content,
        userId: user.uid,
        createdAt: serverTimestamp(),
      });
      await fetchNotes();
      setStatusMessage("Note added to your workspace.");
      return true;
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateNote = async ({ title, content }) => {
    if (!db || !editingNote) return false;
    setSubmitting(true);
    setError("");
    setStatusMessage("");
    try {
      await updateDoc(doc(db, "notes", editingNote.id), {
        title,
        content,
      });
      setEditingNote(null);
      await fetchNotes();
      setStatusMessage("Note updated.");
      return true;
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!db || !noteToDelete) return;
    setDeletingId(noteToDelete.id);
    setError("");
    setStatusMessage("");
    try {
      await deleteDoc(doc(db, "notes", noteToDelete.id));
      setNotes((prev) => prev.filter((item) => item.id !== noteToDelete.id));
      setNoteToDelete(null);
      setStatusMessage("Note deleted.");
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Notes"
        description="Add, update, and organize your personal campus notes."
      />

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {statusMessage && (
        <Alert variant="success">
          <AlertDescription>{statusMessage}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add a New Note</CardTitle>
        </CardHeader>
        <CardContent>
          <NoteForm
            submitLabel="Add Note"
            submitting={submitting}
            onSubmit={handleCreateNote}
          />
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          Saved Notes ({notes.length})
        </h2>

        {loading ? (
          <p className="text-sm text-slate-600">Loading your notes...</p>
        ) : notes.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-slate-600">
              No notes found yet. Use the form above to create your first note.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {notes.map((note) => (
              <NoteItem
                key={note.id}
                note={note}
                onEdit={(selected) => setEditingNote(selected)}
                onDelete={(selected) => setNoteToDelete(selected)}
                deleting={deletingId === note.id}
              />
            ))}
          </div>
        )}
      </section>

      <Dialog
        open={Boolean(editingNote)}
        onOpenChange={(open) => {
          if (!open && !submitting) setEditingNote(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Note</DialogTitle>
            <DialogDescription>
              Update the title or content of your selected note.
            </DialogDescription>
          </DialogHeader>
          {editingNote && (
            <NoteForm
              initialTitle={editingNote.title}
              initialContent={editingNote.content}
              submitLabel="Save Changes"
              submitting={submitting}
              onSubmit={handleUpdateNote}
              onCancel={() => setEditingNote(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(noteToDelete)}
        onOpenChange={(open) => {
          if (!open && !deletingId) setNoteToDelete(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Note</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{noteToDelete?.title}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setNoteToDelete(null)}
              disabled={Boolean(deletingId)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={Boolean(deletingId)}
            >
              {deletingId ? "Deleting..." : "Delete Note"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
