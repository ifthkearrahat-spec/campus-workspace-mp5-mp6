import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function NoteForm({
  initialTitle = "",
  initialContent = "",
  submitLabel = "Save Note",
  submitting = false,
  onSubmit,
  onCancel,
}) {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [error, setError] = useState("");

  useEffect(() => {
    setTitle(initialTitle);
    setContent(initialContent);
    setError("");
  }, [initialTitle, initialContent]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanContent = content.trim();

    if (!cleanTitle) {
      setError("Please enter a note title.");
      return;
    }
    if (!cleanContent) {
      setError("Please enter note content.");
      return;
    }

    setError("");
    const success = await onSubmit({ title: cleanTitle, content: cleanContent });
    if (success && !initialTitle && !initialContent) {
      setTitle("");
      setContent("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-1.5">
        <label htmlFor="note-title" className="text-sm font-medium text-slate-700">
          Title
        </label>
        <Input
          id="note-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., CSE-2340 Lecture Notes"
          maxLength={120}
          disabled={submitting}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="note-content" className="text-sm font-medium text-slate-700">
          Content
        </label>
        <Textarea
          id="note-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your study note or reminder here..."
          rows={4}
          disabled={submitting}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
