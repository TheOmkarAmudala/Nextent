import { useEffect, useState } from "react";
import { useAuth } from "../../lib/auth";
import { Notice, shortDate } from "./Bits";

/* Everyone with an account, and who can open the dashboard. */
export default function Users() {
  const { call, user: me } = useAuth();
  const [users, setUsers] = useState(null);
  const [note, setNote] = useState(null);

  useEffect(() => {
    call("/api/admin/users")
      .then((data) => setUsers(data.users))
      .catch((err) => setNote({ bad: true, text: err.message }));
    // Load once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setRole = async (u, role) => {
    try {
      const { user } = await call(`/api/admin/users/${u.id}/role`, { method: "PUT", body: { role } });
      setUsers((list) => list.map((x) => (x.id === user.id ? user : x)));
      setNote({ text: role === "admin" ? `${user.name} can now open the dashboard.` : `${user.name} is a member again.` });
    } catch (err) {
      setNote({ bad: true, text: err.fields?.role ?? err.message });
    }
  };

  return (
    <div className="grid gap-6">
      <Notice note={note} />
      {users === null ? <p className="mu">Loading…</p> : null}
      <ul className="m-0 grid list-none gap-3 p-0" aria-label="Accounts">
        {(users ?? []).map((u) => (
          <li key={u.id} className="panel flex flex-wrap items-center gap-4 p-4">
            <div className="min-w-[200px] flex-1">
              <h3 className="text-lg">
                {u.name} {u.id === me?.id ? <span className="text-sm font-medium text-(--mu)">(you)</span> : null}
              </h3>
              <p className="text-[13px] text-(--mu)">
                {u.email} · joined {shortDate(u.createdAt)}
              </p>
            </div>
            <span className={`tag ${u.role === "admin" ? "tag-accent" : ""}`}>{u.role === "admin" ? "Admin" : "Member"}</span>
            {u.id === me?.id ? null : (
              <button type="button" className="chip" onClick={() => setRole(u, u.role === "admin" ? "member" : "admin")}>
                {u.role === "admin" ? `Make ${u.name} a member` : `Make ${u.name} an admin`}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
