import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth/get-session-user"
import { createServiceRoleClient } from "@/lib/supabase/server"

type MemberResult =
  | { user: { id: string }; error?: never }
  | { error: NextResponse; user?: never }

/**
 * Any signed-in Buddy account can use Learn (Daring Tribe members, staff labels, admins).
 * Must exist in public.users so anonymous auth users cannot fetch signed video URLs.
 */
export async function requireLearnMember(): Promise<MemberResult> {
  const { user, error: authError } = await getSessionUser()

  if (authError || !user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) }
  }

  const admin = createServiceRoleClient()
  const { data: profile } = await admin.from("users").select("id").eq("id", user.id).maybeSingle()

  if (!profile) {
    return {
      error: NextResponse.json({ error: "Member access required" }, { status: 403 }),
    }
  }

  return { user: { id: user.id } }
}
