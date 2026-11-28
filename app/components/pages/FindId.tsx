import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import type { Route } from "./+types/FindId";
import { userService } from "~/lib/services/user";
import { redirect } from "react-router";
import { Form, useActionData } from "react-router";
import { useState } from "react";
import { Link } from "react-router";

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const name = formData.get("name") as string;
  const phone = formData.get("phone") as string;

  console.log("name", name);
  console.log("phone", phone);

  try {
    const response = (await userService.post.findId({ name, phone })) as {
      maskedEmail?: string;
    };

    if (!response.maskedEmail) {
      return { error: "이름과 전화번호를 입력해주세요." };
    }

    return { email: response.maskedEmail };
  } catch (error) {
    console.error(error);
    return { error: "일치하는 회원 정보를 찾을 수 없습니다." };
  }
}

export default function FindId() {
  const [name, setName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const actionData = useActionData<typeof action>();

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <Card>
        <CardHeader>
          <CardTitle>아이디 찾기</CardTitle>
        </CardHeader>
        <CardContent>
          <Form method="POST" className="flex flex-col gap-4 w-78">
            <Input type="hidden" name="name" value={name} />
            <Input type="hidden" name="phone" value={phone} />
            <Input
              className="mb-2"
              value={name}
              type="text"
              placeholder="이름"
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              className="mb-2"
              value={phone}
              type="text"
              placeholder="010-1234-5678"
              onChange={(e) => setPhone(e.target.value)}
            />
            <Button className="w-full" type="submit" disabled={!name || !phone}>
              찾기
            </Button>
          </Form>
          {actionData?.error && (
            <p className="text-red-500">{actionData.error}</p>
          )}
          {actionData?.email && (
            <div className="flex flex-col gap-2">
              <p className="text-green-500">
                {name} 님의 아이디는 {actionData.email} 입니다.
              </p>
              <Link to="/login">
                <Button className="w-full" type="button" onClick={() => {}}>
                  로그인 하러 가기
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
