import GovernanceDashboard from '@/features/repository-gateway/governance/GovernanceDashboard';

export const metadata = {
  title: 'MOSS Admin — Governance Dashboard',
  description: 'Repository Gateway Governance Dashboard — Master Index, Version Register, Audit Log, Demo Submission',
};

export default function GovernancePage() {
  return <GovernanceDashboard />;
}
