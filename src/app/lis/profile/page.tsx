import Link from "next/link";
import ProfileView from "@/components/lis/ProfileView";

export const metadata = { title: "My learning profile" };

export default function Page() {
  return (
    <div>
      <p className="text-sm"><Link href="/lis">← Learning Intelligence</Link></p>
      <h1 className="mt-1 mb-3 text-2xl font-extrabold">My learning profile</h1>
      <ProfileView />
    </div>
  );
}
