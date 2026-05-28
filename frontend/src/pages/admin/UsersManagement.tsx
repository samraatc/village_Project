import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2, Search, UserPlus } from "lucide-react";
import toast from "react-hot-toast";
import { usersApi, authApi } from "@/api/endpoints";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { Pagination } from "@/components/ui/Pagination";
import { Seo } from "@/components/ui/Seo";
import { useAuth } from "@/hooks/useAuth";
import { useDebounce } from "@/hooks/useDebounce";

const ROLE_OPTS = [
  { value: "user", label: "User" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
  { value: "super_admin", label: "Super admin" },
];

export default function UsersManagement() {
  const queryClient = useQueryClient();
  const { hasRole, user: me } = useAuth();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [newUser, setNewUser] = useState<{
    name: string;
    email: string;
    phone: string;
    password: string;
    role: "user" | "editor" | "admin" | "super_admin";
  }>({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "user",
  });
  const debouncedSearch = useDebounce(search, 350);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-users", { debouncedSearch, role, page }],
    queryFn: () =>
      usersApi.list({
        search: debouncedSearch || undefined,
        role: role || undefined,
        page,
        limit: 20,
      }),
  });

  const updateUser = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, unknown> }) =>
      usersApi.update(id, body as never),
    onSuccess: () => {
      toast.success("User updated");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: () => toast.error("Failed to update user"),
  });

  const removeUser = useMutation({
    mutationFn: (id: string) => usersApi.remove(id),
    onSuccess: () => {
      toast.success("User deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });

  const createUser = useMutation({
    mutationFn: () => authApi.createUser(newUser),
    onSuccess: () => {
      toast.success(`Account created for ${newUser.email}`);
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setCreateOpen(false);
      setNewUser({ name: "", email: "", phone: "", password: "", role: "user" });
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err?.response?.data?.message ?? "Failed to create user");
    },
  });

  return (
    <>
      <Seo title="Admin · Users" noIndex />
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-6 gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-ink">Users</h1>
          <p className="text-sm text-ink-muted">Manage user accounts, roles, and access.</p>
        </div>
        <Button leftIcon={<UserPlus className="w-4 h-4" />} onClick={() => setCreateOpen(true)}>
          Create user
        </Button>
      </header>

      <div className="card p-4 sm:p-5 mb-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="md:col-span-2">
          <Input
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
        <Select
          placeholder="All roles"
          options={ROLE_OPTS}
          value={role}
          onChange={(e) => {
            setPage(1);
            setRole(e.target.value);
          }}
        />
      </div>

      {isLoading ? (
        <Skeleton className="h-64" />
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-cream-100 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {(data?.items ?? []).map((u) => (
                  <tr key={u._id}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink">{u.name}</div>
                      <div className="text-xs text-ink-muted">{u.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <Select
                        options={ROLE_OPTS}
                        value={u.role}
                        disabled={u._id === me?._id || !hasRole("super_admin")}
                        onChange={(e) =>
                          updateUser.mutate({ id: u._id, body: { role: e.target.value } })
                        }
                      />
                    </td>
                    <td className="px-4 py-3">
                      {u.isActive ? (
                        <Badge variant="success">Active</Badge>
                      ) : (
                        <Badge variant="danger">Disabled</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-ink-muted whitespace-nowrap">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          onClick={() =>
                            updateUser.mutate({
                              id: u._id,
                              body: { isActive: !u.isActive },
                            })
                          }
                          className="text-xs px-2 py-1 rounded-lg bg-cream-100 hover:bg-cream-200"
                        >
                          {u.isActive ? "Disable" : "Enable"}
                        </button>
                        {hasRole("super_admin") && u._id !== me?._id && (
                          <button
                            onClick={() =>
                              confirm(`Delete ${u.name}?`) && removeUser.mutate(u._id)
                            }
                            className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {data?.meta && (
        <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onChange={setPage} />
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create new user"
        description="The new account is ready immediately. Share the credentials securely with the user."
        size="md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createUser.mutate();
          }}
          className="space-y-4"
        >
          <Input
            label="Full name"
            required
            value={newUser.name}
            onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
          />
          <Input
            label="Email"
            type="email"
            required
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
          />
          <Input
            label="Phone (optional)"
            value={newUser.phone}
            onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
          />
          <Input
            label="Initial password"
            type="text"
            required
            minLength={8}
            value={newUser.password}
            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
            hint="Minimum 8 characters. Ask the user to change it after first login."
          />
          <Select
            label="Role"
            options={
              hasRole("super_admin")
                ? ROLE_OPTS
                : ROLE_OPTS.filter((r) => r.value !== "super_admin")
            }
            value={newUser.role}
            onChange={(e) =>
              setNewUser({ ...newUser, role: e.target.value as typeof newUser.role })
            }
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={createUser.isPending}>
              Create account
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
