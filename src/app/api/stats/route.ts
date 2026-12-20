import { getParentSessionAccountId, isParentSession } from "@/lib/auth";
import { countParentAccounts, findParentAccountById } from "@/lib/db/parent-users";
import { readStore } from "@/lib/store";
import { TRUSTED_CHANNELS } from "@/lib/channels";

export async function GET() {
  const store = await readStore();
  const parent = await isParentSession();
  const accountId = await getParentSessionAccountId();
  const account = accountId ? await findParentAccountById(accountId) : null;
  const approved = store.videos.filter((video) => video.decision === "approved").length;
  const review = store.videos.filter((video) => video.decision === "review").length;
  const rejected = store.videos.filter((video) => video.decision === "rejected").length;
  const hasParentAccount = (await countParentAccounts()) > 0;

  return Response.json({
    approved,
    review,
    rejected,
    total: store.videos.length,
    lastScan: store.lastScan || null,
    settings: store.settings,
    pinIsDefault: parent ? store.pinIsDefault : undefined,
    apiEnabled: Boolean(process.env.YOUTUBE_API_KEY),
    channels: TRUSTED_CHANNELS.length,
    parent,
    hasParentAccount,
    parentAccount:
      parent && account
        ? { fullName: account.fullName, email: account.email }
        : undefined,
  });
}
