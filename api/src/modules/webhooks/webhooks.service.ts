import type { verifyWebhook } from "@clerk/express/webhooks";
import { deleteUserByClerkId } from "../auth/auth.repository";
import { syncUserFromClerk } from "../auth/auth.service";

type ClerkEvent = Awaited<ReturnType<typeof verifyWebhook>>;

type ClerkUserData = {
  email_addresses: { id: string; email_address: string; verification: { status: string } | null }[];
  primary_email_address_id: string | null;
};

function verifiedPrimaryEmail(data: ClerkUserData): string | undefined {
  const primary = data.email_addresses.find((e) => e.id === data.primary_email_address_id);
  return primary?.verification?.status === "verified" ? primary.email_address : undefined;
}

export async function handleClerkEvent(event: ClerkEvent): Promise<void> {
  switch (event.type) {
    case "user.created":
    case "user.updated": {
      const email = verifiedPrimaryEmail(event.data);
      if (email) await syncUserFromClerk(event.data.id, email);
      return;
    }
    case "user.deleted": {
      if (event.data.id) await deleteUserByClerkId(event.data.id);
      return;
    }
    default:
      return;
  }
}