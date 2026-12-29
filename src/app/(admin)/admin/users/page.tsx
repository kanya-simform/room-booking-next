import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeading } from "@/components/page-heading";
import { AddUserButton, UserActions } from "@/components/user-dialogs";
import { requireAdmin } from "@/lib/auth/current-user";
import { listUsers } from "@/lib/dal/users";

export const metadata: Metadata = { title: "Users" };

async function Content() {
  const admin = await requireAdmin();
  const users = await listUsers();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <AddUserButton />
      </div>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map((user) => (
              <tr key={user.id}>
                <td className="px-4 py-3">
                  <span className="block font-medium">
                    {user.name}
                    {user.id === admin.id && " (you)"}
                  </span>
                  <span className="text-muted-foreground">{user.email}</span>
                </td>
                <td className="px-4 py-3">{user.role === "ADMIN" ? "Admin" : "User"}</td>
                <td className="px-4 py-3">
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden
                      className={`size-2 rounded-full ${user.isActive ? "bg-free" : "bg-muted-foreground"}`}
                    />
                    {user.isActive ? "Active" : "Deactivated"}
                  </span>
                </td>
                <td className="px-4 py-2 text-right">
                  <UserActions user={user} isSelf={user.id === admin.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeading title="Users" description="The people who can sign in and book rooms." />
      <Suspense fallback={<div className="h-56 rounded-xl bg-muted" />}>
        <Content />
      </Suspense>
    </div>
  );
}
