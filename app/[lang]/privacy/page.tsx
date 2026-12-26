import { LegalPage, legalMetadata } from "../LegalPage";

export const generateMetadata = ({ params }: { params: Promise<{ lang: string }> }) => legalMetadata("privacy", params);

export default function Privacy({ params }: { params: Promise<{ lang: string }> }) {
  return <LegalPage kind="privacy" params={params} />;
}
