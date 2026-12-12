import LisNav from "@/components/LisNav";

export default function LisLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <LisNav />
      {children}
    </>
  );
}
