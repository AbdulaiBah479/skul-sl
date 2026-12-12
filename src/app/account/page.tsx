import AccountHub from "@/components/AccountHub";

export const metadata = { title: "Account" };

export default function Page() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Your account</h1>
      <p className="mb-4 mt-1 text-sm text-muted">Create an account, log in, or switch between people who share this device.</p>
      <AccountHub />
    </div>
  );
}
