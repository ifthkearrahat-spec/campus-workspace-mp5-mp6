import { Pencil, Trash2 } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatNoteDate } from "@/lib/validation";

export default function NoteItem({ note, onEdit, onDelete, deleting }) {
  return (
    <Card className="flex flex-col justify-between">
      <CardHeader className="pb-2">
        <CardTitle className="text-base text-slate-900">{note.title}</CardTitle>
        <p className="text-xs text-slate-500">{formatNoteDate(note.createdAt)}</p>
      </CardHeader>
      <CardContent className="flex-1">
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
          {note.content}
        </p>
      </CardContent>
      <CardFooter className="flex justify-end gap-2 border-t pt-3">
        <Button variant="outline" size="sm" onClick={() => onEdit(note)}>
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => onDelete(note)}
          disabled={deleting}
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </Button>
      </CardFooter>
    </Card>
  );
}
