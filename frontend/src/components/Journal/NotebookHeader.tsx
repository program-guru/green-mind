"use client";

import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import { format } from "date-fns";

export default function NotebookHeader({
  title,
  onSave,
  onCancel,
  isCreating = false,
}: {
  title: string;
  onSave: () => void;
  onCancel?: () => void;
  isCreating?: boolean;
}) {
  return (
    <div className="mb-6 flex justify-between items-center">
      <div>
        <h2 className="text-3xl font-bold">{isCreating ? "New Journal Entry" : "Edit Journal"}</h2>
        <p className="text-zinc-500">Today, {format(new Date(), "MMMM d, yyyy")}</p>
      </div>
      <div className="flex gap-2">
        {onCancel && <Button onClick={onCancel} variant="outline">Cancel</Button>}
        <Button onClick={onSave} className="bg-teal-600 hover:bg-teal-700">
          <Save size={18} className="mr-1"/> Save
        </Button>
      </div>
    </div>
  );
}