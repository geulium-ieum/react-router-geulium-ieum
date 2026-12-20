import { userContext } from "~/context/userContext";
import type { Route } from "./+types/Home";
import { getSession } from "~/lib/sessions.server";
import { data, Link, redirect, useFetcher } from "react-router";
import { familyGroupService } from "~/lib/services/familyGroup";
import { requireSameOriginPost } from "~/lib/requests.server";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../../ui/dialog";
import { Button } from "../../ui/button";
import { Plus, Users } from "lucide-react";
import { Label } from "../../ui/label";
import { Input } from "../../ui/input";
import { Card } from "../../ui/card";
import { Badge } from "~/components/ui/badge";

export async function loader({ request, context }: Route.LoaderArgs) {
  const user = context.get(userContext);
  const cookie = request.headers.get("Cookie");
  const session = await getSession(cookie);
  const token = session.get("token");
  if (!user || !token) {
    return redirect('/login');
  }
  const { content: familyGroupListContent } = await familyGroupService.get.familyGroupList({
    sort: [{ field: 'updatedAt', direction: 'desc' }],
    token
  });
  const memberContent = await Promise.all(
    familyGroupListContent.map(async (group) => {
      const { content: memberContent } = await familyGroupService.get.familyGroupMemberList({
        id: group.id,
        token
      })
      return {
        ...group,
        members: memberContent
      }
    })
  )
  const memorialContent = await Promise.all(
    familyGroupListContent.map(async (group) => {
      const { content: memorialContent } = await familyGroupService.get.familyGroupMemorialList({
        id: group.id,
        token
      })
      return {
        ...group,
        memorials: memorialContent
      }
    })
  )

  return {
    user,
    memberContent,
    memorialContent
  };
}

export async function action({ request, context }: Route.ActionArgs) {
  requireSameOriginPost(request);
  const session = await getSession(request.headers.get("Cookie"));
  const token = session.get("token");
  if (!context.get(userContext) || !token) {
    return redirect("/login");
  }

  const formData = await request.formData();
  const name = formData.get("name");
  const description = formData.get("description");
  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof description !== "string"
  ) {
    return data({ error: "그룹 이름과 설명을 확인해주세요." }, { status: 400 });
  }

  try {
    await familyGroupService.post.createFamilyGroup({ token, name, description });
    return { ok: true };
  } catch {
    return data({ error: "그룹 생성에 실패했습니다." }, { status: 502 });
  }
}

export default function FamilyGroup({ loaderData }: Route.ComponentProps) {
  const { user, memberContent, memorialContent } = loaderData;

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDescription, setNewGroupDescription] = useState('');

  const fetcher = useFetcher<typeof action>();
  const { data: result, state, reset } = fetcher;

  useEffect(() => {
    if (state !== "idle" || !result) return;
    reset();
    if ("error" in result) {
      toast.error(result.error);
      return;
    }
    setNewGroupName('');
    setNewGroupDescription('');
    setIsCreateDialogOpen(false);
    toast.success('가족 그룹이 생성되었습니다');
  }, [result, state, reset]);

  return (
    <div className="max-w-7xl mx-auto min-h-[calc(100vh-398px)] px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl text-gray-900 mb-2">가족 그룹</h1>
          <p className="text-gray-600">가족 구성원과 함께 추억을 공유하세요</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          {memberContent.length > 0 && (
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                새 그룹 만들기
              </Button>
            </DialogTrigger>
          )}
          <DialogContent>
            <DialogHeader>
              <DialogTitle>새 가족 그룹 만들기</DialogTitle>
              <DialogDescription>
                가족 구성원들과 함께 추모관을 관리할 수 있는 그룹을 만드세요
              </DialogDescription>
            </DialogHeader>
            <fetcher.Form method="post" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="group-name">그룹 이름</Label>
                <Input
                  id="group-name"
                  name="name"
                  placeholder="예: 김씨 가문"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="group-description">설명 (선택)</Label>
                <Input
                  id="group-description"
                  name="description"
                  placeholder="그룹에 대한 간단한 설명"
                  value={newGroupDescription}
                  onChange={(e) => setNewGroupDescription(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  취소
                </Button>
                <Button type="submit" disabled={state !== "idle"}>
                  생성
                </Button>
              </div>
            </fetcher.Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Groups Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {memberContent.map(group => (
          <Link
            key={group.id}
            to={`/family-groups/${group.id}`}
          >
            <Card className="h-full p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-linear-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                {group.ownerId === user?.id && (
                  <Badge className="bg-green-100 text-green-600 rounded-full">
                    관리자
                  </Badge>
                )}
              </div>
              
              <h3 className="text-xl mb-2">{group.name}</h3>
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">{group.description}</p>
              
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <span>멤버 {group.members.length}명</span>
                <span>•</span>
                <span>추모관 {memorialContent.find(memorial => memorial.id === group.id)?.memorials.length}개</span>
              </div>
            </Card>
          </Link>
        ))}

        {memberContent.length === 0 && (
          <div className="col-span-full text-center py-12">
            <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl text-gray-900 mb-2">가족 그룹이 없습니다</h3>
            <p className="text-gray-600 mb-4">첫 번째 가족 그룹을 만들어보세요</p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              새 그룹 만들기
            </Button>
          </div>
        )}
      </div>

      {/* <Footer /> */}
    </div>
  );
}
