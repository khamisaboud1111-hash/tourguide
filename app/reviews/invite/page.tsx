import { createClient } from "@/lib/supabase/server";
import InvitedReviewForm from "@/components/InvitedReviewForm";
import { getLang, tServer } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function InviteReviewPage({ searchParams }: { searchParams: { token?: string } }) {
  const lang = getLang();
  const token = typeof searchParams.token === "string" ? searchParams.token : "";
  const supabase = await createClient();
  const { data, error } = token
    ? await supabase.rpc("get_review_invitation", { p_token: token })
    : { data: null, error: null };
  const invite = Array.isArray(data) ? data[0] : null;

  if (!invite || error) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-card">
          <h1 className="font-display text-2xl font-semibold text-stone-900">{tServer("invalidReviewLinkTitle", lang)}</h1>
          <p className="mt-2 text-sm text-stone-600">{tServer("invalidReviewLinkBody", lang)}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10 md:py-14">
      <InvitedReviewForm
        token={token}
        tourTitle={invite.tour_title}
        customerName={invite.customer_name}
      />
    </div>
  );
}
