import { FolderView } from "@/components/folders/folder-view";

export default async function FolderPage({ params }: { params: Promise<{ folderId: string }> }) {
  const { folderId } = await params;
  return <FolderView folderId={folderId} />;
}
