import { redirect } from "next/navigation";
import { searchMetadata } from "@/lib/search-metadata";
export const metadata=searchMetadata("/flashcards");
export default function FlashcardsPage(){redirect("/study/session?mode=flashcards");}
