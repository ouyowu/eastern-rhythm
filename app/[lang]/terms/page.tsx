import { LegalPage } from "../LegalPage";

export default function Terms({ params }: { params: Promise<{ lang: string }> }) {
  return <LegalPage kind="terms" params={params} />;
}
