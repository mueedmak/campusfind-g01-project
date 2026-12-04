import type { Metadata } from "next";
import { pageUser, safeUserSelect } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { PageHeading } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { roleAction } from "@/app/actions";
export const metadata: Metadata = {
  title: "Manage users",
  description: "Administrator-only role management.",
};
export default async function Users() {
  const admin = await pageUser("/admin/users", ["ADMIN"]);
  const users = await prisma.user.findMany({
    select: safeUserSelect,
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="container page-section">
      <PageHeading
        eyebrow="ADMIN ONLY"
        title="The people behind the community."
        description="Assign USER, STAFF, or ADMIN access. You cannot change your own role."
      />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Member</th>
              <th>Email</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  {user.id === admin.id ? (
                    user.role
                  ) : (
                    <ActionForm action={roleAction} label="Update role" compact>
                      <input type="hidden" name="id" value={user.id} />
                      <label>
                        <span className="sr-only">Role for {user.name}</span>
                        <select name="role" defaultValue={user.role}>
                          <option>USER</option>
                          <option>STAFF</option>
                          <option>ADMIN</option>
                        </select>
                      </label>
                    </ActionForm>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
