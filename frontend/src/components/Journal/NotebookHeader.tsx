"use client";

import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Input } from "@/components/ui/input";
import { Patrick_Hand } from "next/font/google";

const patrickHand = Patrick_Hand({ weight: "400", subsets: ["latin"], display: "swap" });

export default function NotebookHeader({
  title,
  onChangeTitle,
  onSave,
  createdAt,
  canEdit,
}: {
  title: string;
  onSave: () => void;
  onChangeTitle: (title: string) => void;
  createdAt: string;
  canEdit: boolean;
}) {
  return (
    <>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-accent-foreground text-2xl font-bold">{format(parseISO(createdAt), "MMMM d, yyyy")}</h2>
        </div>
        {canEdit && (

          <div className="flex gap-2">
            <Button onClick={onSave} className="bg-teal-600 hover:bg-teal-700">
              <Save size={18} className="mr-1" /> Save
            </Button>
          </div>
        )}

      </div>
      <Input
        type="text"
        value={title}
        onChange={(e) => onChangeTitle(e.target.value)}
        placeholder="Entry Title"
        className={`!w-full mb-4 !py-2 !text-2xl !font-bold !border-none !outline-none text-zinc-800 dark:text-teal-500 ${patrickHand.className}`}
      />
    </>
  );
}