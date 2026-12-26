import { LegalPage, legalMetadata } from "../LegalPage";

export const generateMetadata = ({ params }: { params: Promise<{ lang: string }> }) => legalMetadata("terms", params);

export default function Terms({ params }: { params: Promise<{ lang: string }> }) {
  return <LegalPage kind="terms" params={params} />;
}
