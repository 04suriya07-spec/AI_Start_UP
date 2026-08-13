import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import NavbarServer from "@/components/shared/NavbarServer";

export default function PurchaseSuccessPage() {
  return (
    <>
      <NavbarServer />
      <main className="flex flex-1 items-center justify-center bg-black min-h-screen px-4">
        <div className="max-w-md w-full text-center">
          <div className="mb-6 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-500/20">
              <CheckCircle className="h-10 w-10 text-green-400" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white">Purchase Successful!</h1>
          <p className="mt-3 text-slate-400">
            You now have full access to this project. Head to your library to download it.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Button className="bg-violet-600 hover:bg-violet-700" render={<Link href="/dashboard/buyer" />}>
              Go to My Library
            </Button>
            <Button variant="outline" className="border-white/20 text-white hover:bg-white/10" render={<Link href="/projects" />}>
              Browse More
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}
