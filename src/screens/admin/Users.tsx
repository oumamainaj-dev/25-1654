import { useEffect, useState } from "react";
import DashLayout, { DashCard } from "../../components/DashLayout";
import { Button, Chip, Field, inputCls, selectCls } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { useInvites, useStaffList } from "../../hooks/useDashboardData";
import { subscribeAllCustomers, type CustomerProfile } from "../../services/users.service";
import { ROLE_CAPS, STAFF_ROLES, addStaff, createInvite, removeStaff, setInviteStatus, setStaffRole, type StaffRole } from "../../services/staff.service";
import { confirmAction } from "../../lib/confirm";

const CAPS = ["Manage vehicles", "Handle leads", "Manage shipments", "Edit charges", "Issue invoices", "Manage users", "Change settings"];

export default function Users() {
  const { staff: me, user } = useAuth();
  const isOwner = me?.role === "Owner";
  const staff = useStaffList();
  const invites = useInvites(isOwner);
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffRole>("Sales");
  const [msg, setMsg] = useState("");

  useEffect(() => subscribeAllCustomers(setCustomers), []);

  const pending = invites.filter((i) => i.status === "Pending");
  const staffUids = new Set(staff.map((s) => s.uid));

  async function send() {
    setMsg("");
    const e = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(e)) { setMsg("Enter a valid email address."); return; }
    try {
      await createInvite(e, role, me?.email ?? user?.email ?? "owner");
      setEmail("");
      setOpen(false);
      setMsg(`Invite recorded for ${e}. Ask them to create an account at /account with that email, then press “Grant access” beside them below.`);
    } catch {
      setMsg("Could not save the invite. Only Owners can invite staff.");
    }
  }

  async function grant(c: CustomerProfile, r: StaffRole, inviteId?: string) {
    try {
      await addStaff({ uid: c.uid, name: c.name || c.email, email: c.email, role: r });
      if (inviteId) await setInviteStatus(inviteId, "Accepted");
    } catch {
      setMsg("Could not grant access. Only Owners can manage staff.");
    }
  }

  return (
    <DashLayout
      mode="admin"
      title="Users & roles"
      lead="Manage customer accounts, staff access and least-privilege permissions."
      actions={isOwner ? <Button onClick={() => setOpen(!open)}>Invite staff</Button> : undefined}
    >
      {!isOwner ? <p className="mb-4 rounded-md bg-gold-soft p-3 font-mono text-[11px] text-gold">Only Owners can invite staff or change roles. You can view the lists below.</p> : null}
      {msg ? <p className="mb-4 rounded-md bg-paper-deep p-3 text-sm text-ink-soft">{msg}</p> : null}

      {open && isOwner ? (
        <DashCard title="Invite a staff member" className="mb-6">
          <p className="px-5 pt-4 text-xs text-muted">No email is sent automatically. Record the invite, tell the person to create a customer account with this email on the site, then press “Grant access” beside them under Registered customers.</p>
          <div className="flex flex-wrap gap-3 p-5">
            <Field label="Email" className="max-w-sm"><input value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="name@tescoauto.co.ke" type="email" /></Field>
            <Field label="Role"><select value={role} onChange={(e) => setRole(e.target.value as StaffRole)} className={selectCls}>{STAFF_ROLES.filter((r) => r !== "Owner").map((r) => <option key={r}>{r}</option>)}</select></Field>
            <Button className="self-end" onClick={send}>Record invite</Button>
          </div>
        </DashCard>
      ) : null}

      {isOwner && pending.length ? (
        <DashCard title="Pending invites" className="mb-6">
          <div className="divide-y divide-border-soft">
            {pending.map((i) => (
              <div key={i.id} className="flex items-center justify-between px-5 py-3 text-sm">
                <span>{i.email} <Chip tint="bg-gold-soft" text="text-gold">{i.role}</Chip></span>
                <button className="font-mono text-[10px] text-flame" onClick={() => setInviteStatus(i.id, "Revoked")}>Revoke</button>
              </div>
            ))}
          </div>
        </DashCard>
      ) : null}

      <DashCard title="Registered customers">
        {customers.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead className="border-b border-border font-mono text-[10px] uppercase text-muted"><tr><th className="px-5 py-3">Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Wishlist</th><th>Access</th></tr></thead>
              <tbody>
                {customers.map((c) => {
                  const inv = pending.find((i) => i.email === c.email.toLowerCase());
                  const isStaffAlready = staffUids.has(c.uid);
                  return (
                    <tr key={c.uid} className="border-b border-border-soft hover:bg-paper-deep">
                      <td className="px-5 py-3 font-medium">{c.name || "—"}</td>
                      <td>{c.email}</td>
                      <td className="font-mono">{c.phone || "—"}</td>
                      <td className="font-mono text-[10px]">{c.since}</td>
                      <td className="font-mono">{c.wishlist?.length ?? 0}</td>
                      <td>
                        {isStaffAlready ? <Chip tint="bg-acacia-soft" text="text-acacia">Staff</Chip>
                          : isOwner && inv ? <Button size="sm" onClick={() => grant(c, inv.role, inv.id)}>Grant access · {inv.role}</Button>
                          : <Chip tint="bg-paper-deep" text="text-muted">Customer</Chip>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : <div className="p-8 text-center text-sm text-muted">No customer accounts yet — they appear here once someone signs up at /account.</div>}
      </DashCard>

      <DashCard title="Staff roles & permissions" className="mt-6">
        {staff.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-[12px]">
              <thead className="border-b border-border font-mono text-[10px] uppercase text-muted"><tr><th className="px-5 py-3">Staff member</th><th>Role</th>{CAPS.map((x) => <th key={x} className="text-center">{x}</th>)}<th /></tr></thead>
              <tbody>
                {staff.map((s) => (
                  <tr key={s.uid} className="border-b border-border-soft">
                    <td className="px-5 py-3"><p className="font-medium">{s.name}</p><p className="font-mono text-[10px] text-muted">{s.email}</p></td>
                    <td>
                      <select disabled={!isOwner || s.uid === user?.uid} value={s.role} onChange={(e) => setStaffRole(s.uid, e.target.value as StaffRole)} className={selectCls + " h-8 w-28 text-xs"}>
                        {STAFF_ROLES.map((r) => <option key={r}>{r}</option>)}
                      </select>
                    </td>
                    {CAPS.map((c) => <td key={c} className="text-center font-mono text-acacia">{ROLE_CAPS[s.role]?.includes(c) ? "✓" : "—"}</td>)}
                    <td className="pr-5 text-right">{isOwner && s.uid !== user?.uid ? <button className="font-mono text-[10px] text-flame" onClick={async () => { if (await confirmAction(`Remove ${s.name}'s staff access?`, { confirmLabel: "Remove" })) removeStaff(s.uid); }}>Remove</button> : null}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <div className="p-8 text-center text-sm text-muted">No staff records loaded.</div>}
        <p className="border-t border-border-soft px-5 py-3 font-mono text-[10px] text-muted">Owner role manages staff; every staff role can read and write dealership data under the current security rules. The capability ticks describe the intended scope of each role.</p>
      </DashCard>
    </DashLayout>
  );
}