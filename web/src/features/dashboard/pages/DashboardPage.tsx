import { UserButton } from "@clerk/react";
import { useMe } from "../../auth/hooks";
import { Seo } from "../../../components/Seo";
export function DashboardPage() {
  const { data, error, isPending } = useMe();

  return (
    <main className="mx-auto max-w-xl p-8">
        <Seo title="Dashboard | Indie" noindex />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Indie</h1>
        <UserButton />
      </div>
      {isPending && <p className="mt-6">Loading...</p>}
      {error && <p className="mt-6 text-red-600">{error.message}</p>}
      {data && (
        <pre className="mt-6 rounded bg-gray-100 p-4 text-sm">{JSON.stringify(data, null, 2)}</pre>
      )}
    </main>
  );
}