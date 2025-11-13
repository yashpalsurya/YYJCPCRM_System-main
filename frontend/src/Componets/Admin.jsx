import React, { useEffect, useMemo, useState } from "react";
import { Search, Plus, Edit2, Trash2, Download, Filter, X, Check, Clock, AlertCircle } from "lucide-react";

const mockUsersSeed = [
  { id: 1, fullName: "Yashpal Surya", email: "yashpal@example.com", role: "user", status: "active", lastLogin: "2025-11-12", joinDate: "2024-01-15" },
  { id: 2, fullName: "Ritu Sharma", email: "ritu@example.com", role: "services", status: "active", lastLogin: "2025-11-10", joinDate: "2024-02-20" },
  { id: 3, fullName: "Amit Patel", email: "amit@example.com", role: "admin", status: "active", lastLogin: "2025-11-13", joinDate: "2023-12-01" },
  { id: 4, fullName: "Sneha Gupta", email: "sneha@example.com", role: "user", status: "inactive", lastLogin: "2025-10-15", joinDate: "2024-05-10" },
  { id: 5, fullName: "Vikram Singh", email: "vikram@example.com", role: "admin", status: "active", lastLogin: "2025-11-11", joinDate: "2024-03-05" },
  { id: 6, fullName: "Priya Reddy", email: "priya@example.com", role: "user", status: "active", lastLogin: "2025-11-13", joinDate: "2024-06-12" },
];

export default function AdminPanel() {
  const [currentUser] = useState({ name: "Admin", role: "admin", email: "admin@company.com" });
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState("id");
  const [sortDir, setSortDir] = useState("asc");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({ fullName: "", email: "", role: "user", status: "active" });
  const [errors, setErrors] = useState({});
  const [selectedUsers, setSelectedUsers] = useState(new Set());
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterRole, setFilterRole] = useState("all");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setTimeout(() => setUsers(mockUsersSeed), 150);
  }, []);

  const metrics = useMemo(() => {
    const total = users.length;
    const admins = users.filter((u) => u.role === "admin").length;
    const services = users.filter((u) => u.role === "services").length;
    const active = users.filter((u) => u.status === "active").length;
    return { total, admins, services, active };
  }, [users]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = users.filter((u) => {
      const matchesQuery = !q || u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchesStatus = filterStatus === "all" || u.status === filterStatus;
      const matchesRole = filterRole === "all" || u.role === filterRole;
      return matchesQuery && matchesStatus && matchesRole;
    });

    list = list.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av === bv) return 0;
      const comp = av > bv ? 1 : -1;
      return sortDir === "asc" ? comp : -comp;
    });

    return list;
  }, [users, query, sortKey, sortDir, filterStatus, filterRole]);

  const handleAdd = () => {
    setEditingUser(null);
    setForm({ fullName: "", email: "", role: "user", status: "active" });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleEdit = (u) => {
    setEditingUser(u);
    setForm({ fullName: u.fullName, email: u.email, role: u.role, status: u.status });
    setErrors({});
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = "Full name required";
    if (!form.email.trim()) e.email = "Email required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Invalid email";
    if (!["user", "admin", "services"].includes(form.role)) e.role = "Select role";
    return e;
  };

  const handleSave = (ev) => {
    ev.preventDefault();
    const e = validateForm();
    setErrors(e);
    if (Object.keys(e).length) return;

    if (editingUser) {
      setUsers((prev) => prev.map((u) => (u.id === editingUser.id ? { ...u, ...form } : u)));
    } else {
      const id = users.length ? Math.max(...users.map((u) => u.id)) + 1 : 1;
      const newUser = { id, ...form, lastLogin: new Date().toISOString().slice(0, 10), joinDate: new Date().toISOString().slice(0, 10) };
      setUsers((prev) => [newUser, ...prev]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id) => {
    if (!confirm("Delete this user?")) return;
    setUsers((prev) => prev.filter((u) => u.id !== id));
    setSelectedUsers((prev) => { const s = new Set(prev); s.delete(id); return s; });
  };

  const handleBulkDelete = () => {
    if (selectedUsers.size === 0) return;
    if (!confirm(`Delete ${selectedUsers.size} user(s)?`)) return;
    setUsers((prev) => prev.filter((u) => !selectedUsers.has(u.id)));
    setSelectedUsers(new Set());
  };

  const handleBulkStatusChange = (status) => {
    if (selectedUsers.size === 0) return;
    setUsers((prev) => prev.map((u) => selectedUsers.has(u.id) ? { ...u, status } : u));
    setSelectedUsers(new Set());
  };

  const toggleSelectUser = (id) => {
    const s = new Set(selectedUsers);
    if (s.has(id)) s.delete(id);
    else s.add(id);
    setSelectedUsers(s);
  };

  const toggleSelectAll = () => {
    if (selectedUsers.size === filtered.length) setSelectedUsers(new Set());
    else setSelectedUsers(new Set(filtered.map((u) => u.id)));
  };

  const exportCSV = () => {
    if (!users.length) {
      alert("No users to export");
      return;
    }
    const header = ["id", "fullName", "email", "role", "status", "lastLogin", "joinDate"];
    const rows = [header, ...users.map((u) => [u.id, u.fullName, u.email, u.role, u.status, u.lastLogin, u.joinDate])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `users_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
        <div className="bg-white p-8 rounded-xl shadow-2xl text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-2xl font-bold">Access Denied</h3>
          <p className="text-gray-600 mt-3">You must be an admin to access this panel.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50">
      <aside className="bg-gradient-to-b from-slate-900 to-slate-800 text-white w-72 p-6 fixed md:static inset-y-0 left-0 z-30 border-r border-slate-700">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center font-bold">AP</div>
          <div>
            <div className="text-lg font-bold">Admin Hub</div>
            <div className="text-xs text-slate-400">Control Center</div>
          </div>
        </div>

        <nav className="space-y-2">
          {["dashboard", "users", "services", "settings"].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`w-full text-left px-4 py-3 rounded-lg font-medium transition ${activeTab === tab ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-700"}`}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>

        <div className="mt-8 p-4 bg-slate-700/50 rounded-lg border border-slate-600">
          <div className="text-xs text-slate-400 font-semibold mb-2">QUICK INFO</div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Total Users:</span><span className="font-bold text-blue-400">{metrics.total}</span></div>
            <div className="flex justify-between"><span>Active:</span><span className="font-bold text-green-400">{metrics.active}</span></div>
            <div className="flex justify-between"><span>Admins:</span><span className="font-bold text-orange-400">{metrics.admins}</span></div>
          </div>
        </div>
      </aside>

      <div className="flex-1 md:ml-0">
        <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
          <div className="flex items-center justify-between p-6">
            <h1 className="text-3xl font-bold text-slate-900">{activeTab === "dashboard" ? "Dashboard" : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h1>
            <div className="flex items-center gap-4">
              <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium transition">
                <Download className="w-4 h-4" />
                Export
              </button>
              <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full"></div>
                <div className="text-sm">
                  <div className="font-semibold text-slate-900">{currentUser.name}</div>
                  <div className="text-xs text-slate-500">{currentUser.email}</div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="p-6">
          {activeTab === "dashboard" && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                {[
                  { label: "Total Users", value: metrics.total, color: "from-blue-50 to-blue-100", textColor: "text-blue-700", borderColor: "border-blue-200" },
                  { label: "Active Users", value: metrics.active, color: "from-green-50 to-green-100", textColor: "text-green-700", borderColor: "border-green-200" },
                  { label: "Admins", value: metrics.admins, color: "from-orange-50 to-orange-100", textColor: "text-orange-700", borderColor: "border-orange-200" },
                  { label: "Services", value: metrics.services, color: "from-purple-50 to-purple-100", textColor: "text-purple-700", borderColor: "border-purple-200" },
                ].map((m, i) => (
                  <div key={i} className={`bg-gradient-to-br ${m.color} p-6 rounded-xl border ${m.borderColor}`}>
                    <div className="text-sm font-semibold text-slate-600 mb-2">{m.label}</div>
                    <div className={`text-3xl font-bold ${m.textColor}`}>{m.value}</div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h2 className="font-bold text-lg mb-4 text-slate-900">Recent Users</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-slate-600 border-b border-slate-200 font-semibold">
                        <th className="py-3">Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Last Login</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.slice(0, 6).map((u) => (
                        <tr key={u.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                          <td className="py-3 font-medium text-slate-900">{u.fullName}</td>
                          <td className="text-slate-600">{u.email}</td>
                          <td><span className={`px-3 py-1 rounded-full text-xs font-semibold ${u.role === "admin" ? "bg-orange-100 text-orange-700" : u.role === "services" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"}`}>{u.role}</span></td>
                          <td><span className={`flex items-center gap-1 ${u.status === "active" ? "text-green-600" : "text-slate-400"}`}>{u.status === "active" ? <Check className="w-4 h-4" /> : <Clock className="w-4 h-4" />} {u.status}</span></td>
                          <td className="text-slate-500">{u.lastLogin}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === "users" && (
            <>
              <div className="flex flex-col gap-4 mb-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div className="flex items-center gap-2 flex-1 relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3" />
                    <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search users..." className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1" />
                  </div>
                  <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition">
                    <Filter className="w-4 h-4" />
                    Filters
                  </button>
                  <button onClick={handleAdd} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium">
                    <Plus className="w-4 h-4" />
                    Add User
                  </button>
                </div>

                {showFilters && (
                  <div className="flex flex-col md:flex-row gap-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="flex-1">
                      <label className="text-sm font-semibold text-slate-700 mb-2 block">Role</label>
                      <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg">
                        <option value="all">All Roles</option>
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="services">Services</option>
                      </select>
                    </div>
                    <div className="flex-1">
                      <label className="text-sm font-semibold text-slate-700 mb-2 block">Status</label>
                      <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg">
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button onClick={() => { setFilterRole("all"); setFilterStatus("all"); }} className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-100 transition">Reset</button>
                    </div>
                  </div>
                )}

                {selectedUsers.size > 0 && (
                  <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg flex-wrap">
                    <span className="text-sm font-semibold text-blue-900">{selectedUsers.size} selected</span>
                    <button onClick={() => handleBulkStatusChange("active")} className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition">Mark Active</button>
                    <button onClick={() => handleBulkStatusChange("inactive")} className="px-3 py-1 text-sm bg-slate-600 text-white rounded hover:bg-slate-700 transition">Mark Inactive</button>
                    <button onClick={handleBulkDelete} className="ml-auto px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700 transition">Delete Selected</button>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left text-slate-600 border-b border-slate-200 font-semibold bg-slate-50">
                        <th className="p-4"><input type="checkbox" checked={selectedUsers.size === filtered.length && filtered.length > 0} onChange={toggleSelectAll} className="rounded" /></th>
                        <th className="p-4">Name</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Role</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Joined</th>
                        <th className="p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((u) => (
                        <tr key={u.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                          <td className="p-4"><input type="checkbox" checked={selectedUsers.has(u.id)} onChange={() => toggleSelectUser(u.id)} className="rounded" /></td>
                          <td className="p-4 font-medium text-slate-900">{u.fullName}</td>
                          <td className="p-4 text-slate-600">{u.email}</td>
                          <td className="p-4"><span className={`px-3 py-1 rounded-full text-xs font-semibold ${u.role === "admin" ? "bg-orange-100 text-orange-700" : u.role === "services" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"}`}>{u.role}</span></td>
                          <td className="p-4"><span className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 w-fit ${u.status === "active" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-700"}`}>{u.status === "active" ? <Check className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />} {u.status}</span></td>
                          <td className="p-4 text-slate-500 text-sm">{u.joinDate}</td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              <button onClick={() => handleEdit(u)} className="p-2 hover:bg-blue-50 rounded-lg text-blue-600 transition" title="Edit"><Edit2 className="w-4 h-4" /></button>
                              <button onClick={() => handleDelete(u.id)} className="p-2 hover:bg-red-50 rounded-lg text-red-600 transition" title="Delete"><Trash2 className="w-4 h-4" /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {!filtered.length && (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-slate-400">No users found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === "services" && <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200"><p className="text-slate-600">Services management coming soon...</p></div>}
          {activeTab === "settings" && <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200"><p className="text-slate-600">Settings panel coming soon...</p></div>}
        </main>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-lg text-slate-900">{editingUser ? "Edit User" : "Add New User"}</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 hover:bg-slate-200 rounded transition"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-2 block">Full Name</label>
                <input value={form.fullName} onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))} className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${errors.fullName ? "border-red-300 focus:ring-red-500" : "border-slate-300 focus:ring-blue-500"}`} />
                {errors.fullName && <div className="text-xs text-red-600 mt-1">{errors.fullName}</div>}
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700 mb-2 block">Email</label>
                <input value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} type="email" className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${errors.email ? "border-red-300 focus:ring-red-500" : "border-slate-300 focus:ring-blue-500"}`} />
                {errors.email && <div className="text-xs text-red-600 mt-1">{errors.email}</div>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-2 block">Role</label>
                  <select value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                    <option value="services">Services</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-2 block">Status</label>
                  <select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition font-medium">Cancel</button>
                <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium">{editingUser ? "Update" : "Create"}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}