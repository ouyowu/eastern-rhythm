import { LegalPage } from "../LegalPage";

export default function Privacy({ params }: { params: Promise<{ lang: string }> }) {
  return <LegalPage kind="privacy" params={params} />;
}
