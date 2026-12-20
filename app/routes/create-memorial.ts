import { data, redirect } from "react-router";
import * as v from "valibot";
import type { Route } from "./+types/create-memorial";
import { userContext } from "~/context/userContext";
import { requireSameOriginPost } from "~/lib/requests.server";
import { memorialService } from "~/lib/services/memorial";
import { getSession } from "~/lib/sessions.server";

const memorialRegistration = v.object({
  deceasedName: v.pipe(v.string(), v.trim(), v.nonEmpty()),
  birthDate: v.pipe(v.string(), v.isoDate()),
  deathDate: v.pipe(v.string(), v.isoDate()),
  location: v.string(),
  biography: v.string(),
  visibility: v.picklist(["PUBLIC", "PRIVATE"]),
});

export async function action({ request, context }: Route.ActionArgs) {
  requireSameOriginPost(request);
  const session = await getSession(request.headers.get("Cookie"));
  const token = session.get("token");
  if (!context.get(userContext) || !token) {
    return redirect("/login");
  }

  const fields = v.safeParse(
    memorialRegistration,
    Object.fromEntries(await request.formData()),
  );
  if (!fields.success) {
    return data({ error: "필수 항목을 확인해주세요." }, { status: 400 });
  }

  try {
    await memorialService.post.memorial({
      ...fields.output,
      token,
      status: "PENDING",
      photoUrl: "",
    });
    return { ok: true };
  } catch {
    return data({ error: "추모관 등록에 실패했습니다." }, { status: 502 });
  }
}
