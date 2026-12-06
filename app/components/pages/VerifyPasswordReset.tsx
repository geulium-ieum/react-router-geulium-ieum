import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { useState, useEffect } from "react";
import type { Route } from "./+types/FindPassword";
import { userService } from "~/lib/services/user";
import { redirect } from "react-router";
import { Form } from "react-router";

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const code = formData.get("code") as string;
  const email = formData.get("email") as string;
  const newPassword = formData.get("newPassword") as string;

  try {
    await userService.post.verifyChangePassword({ code, email, newPassword });
    return redirect("/login");
  } catch (error) {
    console.error(error);
    // return redirect('/login');
  }
}

export default function VerifyPasswordReset() {
  const [email, setEmail] = useState<string>("");
  const [code, setCode] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <Card>
        <CardHeader>
          <CardTitle>비밀번호 재설정</CardTitle>
        </CardHeader>
        <CardContent>
          <Form method="POST" className="flex flex-col gap-4 w-78">
            <Input type="hidden" name="email" value={email} />
            <Input type="hidden" name="code" value={code} />
            <Input type="hidden" name="newPassword" value={newPassword} />
            <Input
              className="mb-2 bg-white"
              type="text"
              placeholder="이메일 주소"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              className="mb-2 bg-white"
              type="text"
              placeholder="인증 코드"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <Input
              className="mb-2 bg-white"
              type="password"
              placeholder="새 비밀번호"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Button
              className="w-full"
              type="submit"
              disabled={!email || !newPassword || !code}
            >
              비밀번호 변경
            </Button>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
