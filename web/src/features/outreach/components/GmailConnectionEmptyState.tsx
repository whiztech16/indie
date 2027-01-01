import { GmailLogo, OutreachIllustration } from "./OutreachIllustration";

export type GmailConnectionEmptyStateProps = Readonly<{
  onConnect?: () => void;
  isConnecting?: boolean;
}>;

export function GmailConnectionEmptyState({
  onConnect,
  isConnecting = false,
}: GmailConnectionEmptyStateProps) {
  return (
    <div className="flex min-h-[calc(100vh-10rem)] flex-col items-center justify-center bg-white px-2 pb-14 pt-6 sm:pb-20 md:px-0">
      <OutreachIllustration />

      <h1 className="mt-8 text-center text-[22px] font-semibold leading-tight tracking-[-0.8px] text-[#111111] sm:text-[26px]">
        Connect your Gmail account.
      </h1>

      <p className="mt-[10px] max-w-[380px] text-center text-[14px] font-normal leading-[23px] text-[#737373] sm:text-[15px]">
        Let Indie reach out to music blogs, radio stations and playlist curators on your behalf.
      </p>

      <button
        type="button"
        onClick={onConnect}
        disabled={isConnecting}
        title={onConnect ? undefined : "Gmail connection coming soon"}
        className="mt-[44px] inline-flex h-[56px] w-full max-w-[280px] cursor-pointer items-center justify-center gap-[10px] rounded-full bg-[#171717] text-[16px] font-medium text-white transition-colors hover:bg-[#292929] disabled:cursor-not-allowed disabled:opacity-80"
      >
        <GmailLogo size={24} />
        <span>{isConnecting ? "Connecting..." : "Connect Gmail"}</span>
      </button>

      <p className="mt-4 text-center text-[13px] text-[#737373]">
        Nothing is sent without your approval.
      </p>
    </div>
  );
}
