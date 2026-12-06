import { PageHeader } from "@/components/app-shell/page-header";
import { MethodContent } from "@/components/data/method-content";

export default function DataPage() {
  return (
    <div className="mx-auto max-w-[1280px]">
      <PageHeader title="Data and method" sub="What Knock knows, where each fact came from, and how sure we are of each email." />
      <MethodContent />
    </div>
  );
}
