import { RenalLessonContent } from "@/components/renal-lesson-content";
import { renalLessons, renalLessonHref } from "@/content/renal-course";
import { searchMetadata } from "@/lib/search-metadata";
export const dynamicParams = false;
export function generateStaticParams() { return renalLessons.map(({ slug }) => ({ slug })); }
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) { return searchMetadata(renalLessonHref((await params).slug)); }
export default async function RenalLessonPage({ params }: Props) { return <RenalLessonContent slug={(await params).slug}/>; }
