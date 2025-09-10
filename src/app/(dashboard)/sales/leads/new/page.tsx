import { LeadForm } from '@/components/leads/lead-form';

export default function NewLeadPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Add New Lead</h1>
        <p className="text-muted-foreground">
          Create a new lead from social media engagement
        </p>
      </div>
      
      <LeadForm />
    </div>
  );
}