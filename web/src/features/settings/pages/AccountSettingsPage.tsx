import { Seo } from "../../../components/Seo";
import { AccountForm } from "../components/AccountForm";
import { useArtistAccount } from "../hooks";

export function AccountSettingsPage() {
  const { data, error, isPending, refetch } = useArtistAccount();

  if (isPending) {
    return (
      <div className="max-w-4xl space-y-6" aria-busy="true" aria-label="Loading account">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-panel" />
        <div className="h-10 w-80 animate-pulse rounded-lg bg-panel" />
        <div className="grid gap-5 md:grid-cols-3">
          <div className="h-12 animate-pulse rounded-xl bg-panel" />
          <div className="h-12 animate-pulse rounded-xl bg-panel" />
          <div className="h-12 animate-pulse rounded-xl bg-panel" />
        </div>
        <div className="h-32 animate-pulse rounded-xl bg-panel" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div role="alert" className="py-8">
        <p className="text-sm text-body">Could not load your account details.</p>
        <button
          type="button"
          onClick={() => {
            void refetch();
          }}
          className="mt-3 cursor-pointer text-sm font-semibold underline"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <>
      <Seo title="Account | Settings | Indie" noindex />
      <AccountForm profile={data} />
    </>
  );
}
