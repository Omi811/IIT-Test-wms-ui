import { FormEvent, useCallback, useEffect, useState } from "react";
import { api } from "../api";
import type { User, UserRole } from "../types";

interface Props {
  currentUser: User;
}

export function UsersPage({ currentUser }: Props) {
  const [users, setUsers] = useState<User[]>([]);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("TECHNICIAN");
  const [resetTarget, setResetTarget] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadUsers = useCallback(async () => {
    try {
      setUsers(await api.listUsers());
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to load users.",
      });
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    try {
      await api.createUser({ username: username.trim(), password, role });
      setUsername("");
      setPassword("");
      setFeedback({ type: "success", text: "User created." });
      await loadUsers();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to create user.",
      });
    }
  }

  async function handleRoleChange(u: User, nextRole: UserRole) {
    setFeedback(null);
    try {
      await api.updateUser(u.id, { role: nextRole });
      setFeedback({
        type: "success",
        text: `Updated ${u.username} to ${nextRole}.`,
      });
      await loadUsers();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update role.",
      });
    }
  }

  async function handleDelete(u: User) {
    setFeedback(null);
    try {
      await api.deleteUser(u.id);
      setFeedback({ type: "success", text: `Removed user ${u.username}.` });
      await loadUsers();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to remove user.",
      });
    }
  }

  async function handleResetPassword(e: FormEvent) {
    e.preventDefault();
    if (!resetTarget) return;
    setFeedback(null);
    try {
      const res = await api.resetUserPassword(resetTarget.id, newPassword);
      setFeedback({ type: "success", text: res.message });
      setResetTarget(null);
      setNewPassword("");
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to reset password.",
      });
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>User Administration</h1>
      </div>

      {feedback && (
        <div
          className={`alert ${
            feedback.type === "success" ? "alert-success" : "alert-error"
          }`}
          role="status"
        >
          {feedback.text}
        </div>
      )}

      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>Create User</h2>
        <form
          onSubmit={handleCreate}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "0.75rem",
            alignItems: "end",
          }}
        >
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="new-username">Username</label>
            <input
              id="new-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="new-password">Password (min 8 chars)</label>
            <input
              id="new-password"
              type="password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="new-role">Role</label>
            <select
              id="new-role"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
            >
              <option value="TECHNICIAN">TECHNICIAN</option>
              <option value="AUDITOR">AUDITOR</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary">
            Create User
          </button>
        </form>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>Accounts</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isSelf = u.id === currentUser.id;
                return (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.username}</strong> {isSelf && "(you)"}
                    </td>
                    <td>
                      <select
                        aria-label={`Role for ${u.username}`}
                        value={u.role}
                        disabled={isSelf}
                        onChange={(e) =>
                          handleRoleChange(u, e.target.value as UserRole)
                        }
                      >
                        <option value="TECHNICIAN">TECHNICIAN</option>
                        <option value="AUDITOR">AUDITOR</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          setResetTarget(u);
                          setNewPassword("");
                        }}
                      >
                        Reset Password
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        disabled={isSelf}
                        onClick={() => handleDelete(u)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {resetTarget && (
        <div className="modal-backdrop" onClick={() => setResetTarget(null)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Reset Password for {resetTarget.username}</h2>
            <form onSubmit={handleResetPassword}>
              <div className="form-group">
                <label htmlFor="reset-pw">New Password (min 8 chars)</label>
                <input
                  id="reset-pw"
                  type="password"
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setResetTarget(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
