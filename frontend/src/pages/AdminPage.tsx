import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpDown,
  Building2,
  CheckCircle2,
  CreditCard,
  Crown,
  Database,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Filter,
  Gift,
  Heart,
  HelpCircle,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  LucideIcon,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Table2,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';

import {
  AdminAnalyticsData,
  AdminAnalyticsView,
} from '../components/AdminAnalyticsView';

interface ColumnInfo {
  name: string;
  dataType: string;
  columnType: string;
  nullable: boolean;
  isPrimary: boolean;
  isAutoIncrement: boolean;
  defaultValue: string | null;
}

interface TableInfo {
  name: string;
  rowCount: number;
  columns: ColumnInfo[];
}

interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: string;
}

const TOKEN_STORAGE_KEY = 'flatx_admin_token';
const COLUMN_TYPES = ['VARCHAR', 'TEXT', 'INT', 'BIGINT', 'DECIMAL', 'BOOLEAN', 'DATE', 'DATETIME', 'JSON'];

const TABLE_META: Record<string, { label: string; group: string; icon: LucideIcon }> = {
  listings: { label: 'Properties & Flats', group: 'Inventory', icon: Building2 },
  users_leads: { label: 'Users & Leads', group: 'Users', icon: Users },
  user_profiles: { label: 'Profiles & KYC', group: 'Users', icon: UserCheck },
  saved_listings: { label: 'Saved Flats', group: 'Engagement', icon: Heart },
  pro_plans: { label: 'Pro Plans', group: 'Revenue', icon: Crown },
  pro_subscriptions: { label: 'Pro Subscriptions', group: 'Revenue', icon: CreditCard },
  messages: { label: 'User Messages', group: 'Engagement', icon: MessageSquare },
  referrals: { label: 'Referrals & Rewards', group: 'Growth', icon: Gift },
  listing_reports: { label: 'Listing Reports', group: 'Moderation', icon: AlertTriangle },
  reviews: { label: 'User Reviews', group: 'Content', icon: Star },
  faqs: { label: 'FAQs', group: 'Content', icon: HelpCircle },
  admin_users: { label: 'Admin Accounts', group: 'System', icon: ShieldCheck },
};

function formatCellValue(colName: string, raw: unknown): React.ReactNode {
  if (raw === null || raw === undefined || raw === '') {
    return <span className="text-[#98A2B3]">—</span>;
  }
  if (
    colName === 'is_active' ||
    colName === 'is_featured' ||
    colName === 'is_highlighted' ||
    colName === 'is_read'
  ) {
    const active = Number(raw) === 1 || raw === true;
    const trueLabel =
      colName === 'is_read' ? 'Read' : colName === 'is_featured' ? 'Featured' : colName === 'is_highlighted' ? 'Popular' : 'Active';
    const falseLabel =
      colName === 'is_read' ? 'Unread' : colName === 'is_featured' ? 'Standard' : colName === 'is_highlighted' ? 'Standard' : 'Inactive';
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
          active ? 'bg-[#ECFDF3] text-[#046A28]' : 'bg-[#F2F4F7] text-[#475467]'
        }`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-[#22C55E]' : 'bg-[#98A2B3]'}`} />
        {active ? trueLabel : falseLabel}
      </span>
    );
  }
  if (colName === 'status' || colName === 'verification_status' || colName === 'payment_status') {
    const val = String(raw);
    const positive = ['active', 'verified', 'credited', 'delivered', 'resolved'].includes(val.toLowerCase());
    const danger = ['open', 'not verified', 'rejected', 'cancelled'].includes(val.toLowerCase());
    return (
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
          positive
            ? 'bg-[#ECFDF3] text-[#046A28]'
            : danger
            ? 'bg-[#FEF2F2] text-[#B91C1C]'
            : 'bg-[#FAF6F2] text-[#92400E]'
        }`}
      >
        {val}
      </span>
    );
  }
  if (
    (colName === 'rent' ||
      colName === 'deposit' ||
      colName === 'price_inr' ||
      colName === 'amount_inr' ||
      colName === 'reward_inr') &&
    !Number.isNaN(Number(raw))
  ) {
    return <span className="font-semibold tabular-nums">₹{Number(raw).toLocaleString('en-IN')}</span>;
  }
  if ((colName === 'created_at' || colName === 'updated_at') && typeof raw === 'string') {
    const d = new Date(raw);
    if (!Number.isNaN(d.getTime())) {
      return <span className="text-[#667085] tabular-nums">{d.toLocaleDateString('en-IN')}</span>;
    }
  }
  return String(raw);
}

export function AdminPage() {
  const [token, setToken] = useState<string>(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);

  // Login form state
  const [email, setEmail] = useState('admin@flatx.com');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Schema & records state
  const [activeView, setActiveView] = useState<'dashboard' | 'table'>('dashboard');
  const [analytics, setAnalytics] = useState<AdminAnalyticsData | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [dbName, setDbName] = useState('flatx_db');
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [selectedTable, setSelectedTable] = useState<string>('listings');
  const [columns, setColumns] = useState<ColumnInfo[]>([]);
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [totalRows, setTotalRows] = useState(0);
  const [loadingData, setLoadingData] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Filter & Sort state (sent directly to MySQL)
  const [search, setSearch] = useState('');
  const [filterCol, setFilterCol] = useState('');
  const [filterVal, setFilterVal] = useState('');
  const [sortBy, setSortBy] = useState('id');
  const [sortDir, setSortDir] = useState<'ASC' | 'DESC'>('DESC');
  const [page, setPage] = useState(1);
  const limit = 20;

  // Modals
  const [recordModal, setRecordModal] = useState<{
    mode: 'create' | 'edit';
    recordId?: number;
    values: Record<string, string>;
  } | null>(null);

  const [createTableModal, setCreateTableModal] = useState(false);
  const [newTableName, setNewTableName] = useState('');
  const [newTableCols, setNewTableCols] = useState<
    { name: string; type: string; nullable: boolean; defaultValue: string }[]
  >([{ name: 'title', type: 'VARCHAR', nullable: false, defaultValue: '' }]);

  const [addColModal, setAddColModal] = useState(false);
  const [newCol, setNewCol] = useState({
    name: '',
    type: 'VARCHAR',
    nullable: true,
    defaultValue: '',
  });

  const authHeaders = useCallback(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  const handleLogout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken('');
    setAdminUser(null);
    setTables([]);
    setRows([]);
  }, []);

  const fetchTables = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/admin/tables', { headers: authHeaders() });
      if (res.status === 401) {
        handleLogout();
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load tables');
      setDbName(data.database);
      setTables(data.tables || []);
      if (
        data.tables?.length > 0 &&
        !data.tables.some((t: TableInfo) => t.name === selectedTable)
      ) {
        setSelectedTable(data.tables[0].name);
      }
    } catch (err) {
      setBannerMsg({ type: 'error', text: (err as Error).message });
    }
  }, [token, authHeaders, handleLogout, selectedTable]);

  const fetchRecords = useCallback(async () => {
    if (!token || !selectedTable) return;
    setLoadingData(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sortBy,
        sortDir,
      });
      if (search.trim()) params.set('search', search.trim());
      if (filterCol && filterVal.trim()) {
        params.set('filterCol', filterCol);
        params.set('filterVal', filterVal.trim());
      }

      const res = await fetch(
        `/api/admin/records/${encodeURIComponent(selectedTable)}?${params.toString()}`,
        { headers: authHeaders() }
      );
      if (res.status === 401) {
        handleLogout();
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to query records');
      setColumns(data.columns || []);
      setRows(data.rows || []);
      setTotalRows(Number(data.total || 0));
    } catch (err) {
      setBannerMsg({ type: 'error', text: (err as Error).message });
    } finally {
      setLoadingData(false);
    }
  }, [token, selectedTable, page, sortBy, sortDir, search, filterCol, filterVal, authHeaders, handleLogout]);

  // Verify stored token on mount
  useEffect(() => {
    if (!token) return;
    fetch('/api/admin/me', { headers: authHeaders() })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Session expired'))))
      .then((data) => {
        setAdminUser(data.admin);
      })
      .catch(() => {
        handleLogout();
      });
  }, [token, authHeaders, handleLogout]);

  const fetchAnalytics = useCallback(async () => {
    if (!token) return;
    setAnalyticsLoading(true);
    try {
      const res = await fetch('/api/admin/analytics', { headers: authHeaders() });
      if (res.status === 401) {
        handleLogout();
        return;
      }
      const data = await res.json();
      if (res.ok) setAnalytics(data);
    } catch {
      // ignore transient error
    } finally {
      setAnalyticsLoading(false);
    }
  }, [token, authHeaders, handleLogout]);

  useEffect(() => {
    if (adminUser) {
      fetchTables();
      fetchAnalytics();
    }
  }, [adminUser, fetchTables, fetchAnalytics]);

  useEffect(() => {
    if (adminUser && selectedTable) {
      fetchRecords();
    }
  }, [adminUser, selectedTable, fetchRecords]);

  const parseJsonSafe = async (res: Response) => {
    const text = await res.text();
    if (!text.trim()) {
      throw new Error(
        res.ok
          ? 'Empty response from server.'
          : 'Backend API is not responding. Make sure Laragon MySQL and `npm run server` are running.'
      );
    }
    try {
      return JSON.parse(text);
    } catch {
      throw new Error('Invalid JSON response from server.');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok) throw new Error(data.error || 'Login failed');
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setToken(data.token);
      setAdminUser(data.admin);
    } catch (err) {
      setLoginError((err as Error).message);
    } finally {
      setLoginLoading(false);
    }
  };

  const openCreateModal = () => {
    const initial: Record<string, string> = {};
    for (const col of columns) {
      if (col.isAutoIncrement || col.name === 'created_at' || col.name === 'updated_at') continue;
      initial[col.name] = col.defaultValue ?? '';
    }
    setRecordModal({ mode: 'create', values: initial });
  };

  const openEditModal = (row: Record<string, unknown>) => {
    const values: Record<string, string> = {};
    for (const col of columns) {
      if (col.isAutoIncrement || col.name === 'created_at' || col.name === 'updated_at') continue;
      const v = row[col.name];
      values[col.name] = v === null || v === undefined ? '' : String(v);
    }
    setRecordModal({ mode: 'edit', recordId: Number(row.id), values });
  };

  const handleSaveRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recordModal) return;
    try {
      const url =
        recordModal.mode === 'create'
          ? `/api/admin/records/${encodeURIComponent(selectedTable)}`
          : `/api/admin/records/${encodeURIComponent(selectedTable)}/${recordModal.recordId}`;

      const res = await fetch(url, {
        method: recordModal.mode === 'create' ? 'POST' : 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ data: recordModal.values, autoCreateColumns: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save record');

      setRecordModal(null);
      setBannerMsg({
        type: 'success',
        text:
          recordModal.mode === 'create'
            ? `New record inserted into "${selectedTable}"`
            : `Record #${recordModal.recordId} updated in "${selectedTable}"`,
      });
      await fetchRecords();
      await fetchTables();
    } catch (err) {
      setBannerMsg({ type: 'error', text: (err as Error).message });
    }
  };

  const handleDeleteRecord = async (id: unknown) => {
    if (!window.confirm(`Delete record #${id} from "${selectedTable}"?`)) return;
    try {
      const res = await fetch(
        `/api/admin/records/${encodeURIComponent(selectedTable)}/${id}`,
        { method: 'DELETE', headers: authHeaders() }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete record');
      setBannerMsg({ type: 'success', text: `Record #${id} deleted from "${selectedTable}".` });
      await fetchRecords();
      await fetchTables();
    } catch (err) {
      setBannerMsg({ type: 'error', text: (err as Error).message });
    }
  };

  const handleCreateTable = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/tables', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          tableName: newTableName.trim(),
          columns: newTableCols.filter((c) => c.name.trim()),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create table');

      setTables(data.tables || []);
      setSelectedTable(newTableName.trim());
      setPage(1);
      setSearch('');
      setFilterCol('');
      setFilterVal('');
      setCreateTableModal(false);
      setNewTableName('');
      setNewTableCols([{ name: 'title', type: 'VARCHAR', nullable: false, defaultValue: '' }]);
      setBannerMsg({ type: 'success', text: data.message });
    } catch (err) {
      setBannerMsg({ type: 'error', text: (err as Error).message });
    }
  };

  const handleAddColumn = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(
        `/api/admin/tables/${encodeURIComponent(selectedTable)}/columns`,
        {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify(newCol),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add column');

      setTables(data.tables || []);
      setAddColModal(false);
      setNewCol({ name: '', type: 'VARCHAR', nullable: true, defaultValue: '' });
      setBannerMsg({ type: 'success', text: data.message });
      await fetchRecords();
    } catch (err) {
      setBannerMsg({ type: 'error', text: (err as Error).message });
    }
  };

  // ==================== STANDALONE LOGIN SCREEN ====================
  if (!adminUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FAF6F2] via-white to-[#ECFDF3]/50 flex flex-col justify-center items-center px-4 py-12 relative">
        <Link
          to="/"
          className="absolute top-6 left-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E6DDD3] text-xs font-semibold text-[#051320] hover:border-[#154E33] hover:text-[#154E33] shadow-xs transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to FlatX</span>
        </Link>

        <div className="w-full max-w-[440px] rounded-[24px] bg-white border border-[#E6DDD3] shadow-[0_24px_70px_rgba(15,23,42,0.1)] p-7 sm:p-9">
          <div className="text-center mb-6">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-[#154E33] text-white flex items-center justify-center mb-3 shadow-md">
              <KeyRound className="w-5 h-5" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[#051320]">
              FlatX Admin Portal
            </h1>
            <p className="text-xs sm:text-sm text-[#475467] mt-1">
              Sign in with email &amp; password to manage Laragon MySQL
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#051320] mb-1.5">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@flatx.com"
                className="w-full px-4 py-3 text-sm bg-white border border-[#D0D5DD] rounded-xl text-[#051320] focus:outline-none focus:border-[#154E33] focus:ring-2 focus:ring-[#154E33]/20"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-[#051320] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full px-4 py-3 pr-11 text-sm bg-white border border-[#D0D5DD] rounded-xl text-[#051320] focus:outline-none focus:border-[#154E33] focus:ring-2 focus:ring-[#154E33]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#051320] cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <p className="text-xs font-medium text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3.5 px-5 rounded-xl bg-[#154E33] hover:bg-[#046A28] disabled:opacity-60 text-white text-sm font-semibold shadow-md transition-all cursor-pointer"
            >
              {loginLoading ? 'Signing in...' : 'Sign In to Admin Dashboard'}
            </button>
          </form>

          <div className="mt-5 p-3 rounded-xl bg-[#FAF6F2] border border-[#E6DDD3] text-[11px] text-[#475467]">
            <div className="font-semibold text-[#051320] mb-0.5">Default Local Credentials:</div>
            <div>
              Email: <code className="font-mono text-[#154E33]">admin@flatx.com</code> · Password:{' '}
              <code className="font-mono text-[#154E33]">FlatX@2026</code>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(totalRows / limit));
  const hasActiveFilters = Boolean(search.trim() || (filterCol && filterVal.trim()));

  // ==================== FULL-SCREEN PREMIUM ADMIN DASHBOARD ====================
  return (
    <div className="min-h-screen bg-[#FAF6F2] text-[#051320] flex flex-col lg:flex-row">
      {/* Left Sidebar: Sticky Full-Height Forest-Green SaaS Navigation */}
      <aside className="w-full lg:w-68 shrink-0 lg:sticky lg:top-0 lg:h-screen bg-[#0D2E1E] text-white flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#184830]">
        <div className="p-5 flex-1 min-h-0 flex flex-col gap-4 overflow-hidden">
          {/* Brand Header */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/15 flex items-center justify-center">
                <Database className="w-4 h-4 text-emerald-300" />
              </div>
              <div>
                <div className="font-display text-base font-bold tracking-tight">FlatX Admin</div>
                <div className="text-[11px] text-emerald-200/80 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Laragon · {dbName}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Primary Action: Create Table */}
          <button
            type="button"
            onClick={() => setCreateTableModal(true)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-[#051320] text-xs font-bold shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Table</span>
          </button>

          {/* Primary Navigation: Admin Dashboard */}
          <button
            type="button"
            onClick={() => {
              setActiveView('dashboard');
              fetchAnalytics();
            }}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeView === 'dashboard'
                ? 'bg-white text-[#051320] shadow-sm'
                : 'bg-white/10 text-emerald-50 hover:bg-white/15'
            }`}
          >
            <LayoutDashboard className={`w-4 h-4 shrink-0 ${activeView === 'dashboard' ? 'text-[#154E33]' : 'text-emerald-300'}`} />
            <span>Admin Dashboard</span>
          </button>

          {/* Tables List — Fills full remaining sidebar height */}
          <div className="flex-1 min-h-0 flex flex-col space-y-2">
            <div className="flex items-center justify-between px-1 shrink-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-200/70">
                MySQL Tables ({tables.length})
              </span>
              <button
                type="button"
                onClick={fetchTables}
                title="Refresh schema from MySQL"
                className="p-1 rounded-md hover:bg-white/10 text-emerald-200 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            <nav
              data-lenis-prevent
              className="flex-1 min-h-0 space-y-1 overflow-y-auto flatx-scrollbar pr-1"
            >
              {tables.map((t) => {
                const active = activeView === 'table' && t.name === selectedTable;
                const TableIcon = TABLE_META[t.name]?.icon || Table2;
                return (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => {
                      setActiveView('table');
                      setSelectedTable(t.name);
                      setPage(1);
                      setSearch('');
                      setFilterCol('');
                      setFilterVal('');
                      setSortBy('id');
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      active
                        ? 'bg-white text-[#051320] shadow-sm'
                        : 'text-emerald-50/85 hover:bg-white/10'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <TableIcon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#154E33]' : 'text-emerald-300'}`} />
                      <span className="truncate">
                        {TABLE_META[t.name]?.label || t.name}
                      </span>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] tabular-nums shrink-0 ${
                        active ? 'bg-[#ECFDF1] text-[#046A28]' : 'bg-white/10 text-emerald-100'
                      }`}
                    >
                      {t.columns.length} cols
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Bottom Admin User & Quick Links */}
        <div className="p-4 border-t border-white/10 space-y-2.5 bg-black/15">
          <div className="px-2">
            <div className="text-[10px] uppercase tracking-wider text-emerald-200/65 font-semibold">
              Signed in as
            </div>
            <div className="text-xs font-semibold text-white truncate">{adminUser.email}</div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-white transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              <span>Live Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-red-500/80 text-[11px] font-semibold text-white transition-colors cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-5">
        {/* Top KPI Strip */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white border border-[#E6DDD3] rounded-2xl p-4 flex items-center gap-3 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-[#ECFDF1] text-[#046A28] flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-[#667085]">Total Tables</div>
              <div className="font-display text-xl font-bold text-[#051320] tabular-nums">
                {tables.length}
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E6DDD3] rounded-2xl p-4 flex items-center gap-3 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-[#ECFDF1] text-[#046A28] flex items-center justify-center shrink-0">
              <Table2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-[#667085] truncate">
                {selectedTable} Rows
              </div>
              <div className="font-display text-xl font-bold text-[#051320] tabular-nums">
                {totalRows}
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E6DDD3] rounded-2xl p-4 flex items-center gap-3 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-[#FAF6F2] text-[#154E33] flex items-center justify-center shrink-0">
              <Filter className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-[#667085]">Active Columns</div>
              <div className="font-display text-xl font-bold text-[#051320] tabular-nums">
                {columns.length}
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E6DDD3] rounded-2xl p-4 flex items-center gap-3 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-[#ECFDF3] text-[#15803D] flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-[#667085]">MySQL Engine</div>
              <div className="text-xs font-bold text-[#046A28] truncate">
                Connected · 3306
              </div>
            </div>
          </div>
        </div>

        {/* A-to-Z Website Modules Quick Switcher */}
        <div className="bg-white border border-[#E6DDD3] rounded-2xl p-4 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#051320]">
              FlatX Website Modules (A–Z)
            </span>
            <span className="text-[11px] text-[#667085]">
              Click any module to view &amp; manage live MySQL records
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {tables.map((t) => {
              const meta = TABLE_META[t.name];
              const active = activeView === 'table' && t.name === selectedTable;
              return (
                <button
                  key={`pill-${t.name}`}
                  type="button"
                  onClick={() => {
                    setActiveView('table');
                    setSelectedTable(t.name);
                    setPage(1);
                    setSearch('');
                    setFilterCol('');
                    setFilterVal('');
                    setSortBy('id');
                  }}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#154E33] text-white border-[#154E33] shadow-xs'
                      : 'bg-[#FAF6F2] text-[#051320] border-[#E6DDD3] hover:border-[#154E33]'
                  }`}
                >
                  <span>{meta?.label || t.name}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-[#046A28]'
                    }`}
                  >
                    {t.rowCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Status Toast */}
        {bannerMsg && (
          <div
            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-xs sm:text-sm font-medium border ${
              bannerMsg.type === 'success'
                ? 'bg-[#ECFDF3] border-[#A6F4C5] text-[#046A28]'
                : 'bg-[#FEF2F2] border-[#FECACA] text-[#DC2626]'
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{bannerMsg.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setBannerMsg(null)}
              className="cursor-pointer opacity-70 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {activeView === 'dashboard' ? (
          <AdminAnalyticsView
            analytics={analytics}
            loading={analyticsLoading}
            onRefresh={fetchAnalytics}
            onSelectTable={(tableName) => {
              setSelectedTable(tableName);
              setActiveView('table');
              setPage(1);
              setSearch('');
              setFilterCol('');
              setFilterVal('');
              setSortBy('id');
            }}
          />
        ) : (
        /* Main Table Card */
        <div className="bg-white border border-[#E6DDD3] rounded-2xl shadow-xs p-5 space-y-5">
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E6DDD3]">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="font-display text-xl font-bold text-[#051320]">{selectedTable}</h1>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#ECFDF1] text-[#046A28] tabular-nums">
                  {totalRows} records
                </span>
              </div>
              <p className="text-xs text-[#667085] mt-0.5">
                Live Laragon MySQL CRUD, filtering &amp; automatic schema sync
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setAddColModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF6F2] hover:bg-[#F0E6DA] border border-[#E6DDD3] text-xs font-semibold text-[#051320] cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-[#154E33]" />
                <span>Add Column</span>
              </button>
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#154E33] hover:bg-[#046A28] text-white text-xs font-semibold shadow-xs cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Record</span>
              </button>
            </div>
          </div>

          {/* Search & Filter Toolbar (wraps cleanly, zero overflow) */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[210px]">
              <Search className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search across all columns in MySQL..."
                className="w-full h-10 pl-9 pr-3 text-xs bg-[#FAF6F2]/60 border border-[#D0D5DD] rounded-xl focus:outline-none focus:border-[#154E33]"
              />
            </div>

            <div className="relative w-full sm:w-44">
              <Filter className="w-3.5 h-3.5 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={filterCol}
                onChange={(e) => {
                  setFilterCol(e.target.value);
                  setPage(1);
                }}
                className="w-full h-10 pl-8 pr-3 text-xs bg-[#FAF6F2]/60 border border-[#D0D5DD] rounded-xl focus:outline-none focus:border-[#154E33]"
              >
                <option value="">Filter Column...</option>
                {columns.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <input
              type="text"
              value={filterVal}
              disabled={!filterCol}
              onChange={(e) => {
                setFilterVal(e.target.value);
                setPage(1);
              }}
              placeholder={filterCol ? `Match ${filterCol}...` : 'Filter value'}
              className="w-full sm:w-44 h-10 px-3 text-xs bg-[#FAF6F2]/60 border border-[#D0D5DD] rounded-xl disabled:opacity-50 focus:outline-none focus:border-[#154E33]"
            />

            <div className="flex items-center gap-2 shrink-0">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-10 px-3 text-xs bg-[#FAF6F2]/60 border border-[#D0D5DD] rounded-xl focus:outline-none focus:border-[#154E33]"
              >
                {columns.map((c) => (
                  <option key={c.name} value={c.name}>
                    Sort: {c.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setSortDir((d) => (d === 'ASC' ? 'DESC' : 'ASC'))}
                className="h-10 px-3 rounded-xl border border-[#D0D5DD] bg-white hover:bg-[#FAF6F2] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-[#154E33]" />
                <span>{sortDir}</span>
              </button>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setFilterCol('');
                  setFilterVal('');
                  setPage(1);
                }}
                className="h-10 px-3 rounded-xl text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer shrink-0"
              >
                Clear
              </button>
            )}
          </div>

          {/* Data Grid with Sticky Actions Column */}
          <div className="overflow-x-auto max-h-[58vh] overflow-y-auto flatx-scrollbar border border-[#E6DDD3] rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 z-20 bg-[#FAF6F2] border-b border-[#E6DDD3] text-[#475467]">
                <tr>
                  <th className="sticky left-0 z-30 bg-[#FAF6F2] py-3 px-3.5 font-bold uppercase tracking-wider whitespace-nowrap shadow-[2px_0_6px_rgba(5,19,32,0.05)]">
                    Actions
                  </th>
                  {columns.map((col) => (
                    <th
                      key={col.name}
                      className="py-3 px-3.5 font-bold uppercase tracking-wider whitespace-nowrap"
                    >
                      {col.name}
                      <span className="ml-1 text-[10px] font-normal text-[#98A2B3]">
                        ({col.dataType})
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DDD3]">
                {loadingData ? (
                  <tr>
                    <td colSpan={columns.length + 1} className="py-12 text-center text-[#667085]">
                      Querying Laragon MySQL...
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length + 1} className="py-12 text-center text-[#667085]">
                      No records matched in "{selectedTable}".
                    </td>
                  </tr>
                ) : (
                  rows.map((row, idx) => (
                    <tr key={String(row.id ?? idx)} className="group hover:bg-[#FAF6F2]/75">
                      <td className="sticky left-0 z-10 bg-white group-hover:bg-[#FAF6F2] py-2.5 px-3.5 whitespace-nowrap shadow-[2px_0_6px_rgba(5,19,32,0.04)]">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(row)}
                            title="Edit record"
                            className="p-1.5 rounded-lg bg-[#ECFDF1] text-[#046A28] hover:bg-[#154E33] hover:text-white transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRecord(row.id)}
                            title="Delete record"
                            className="p-1.5 rounded-lg bg-[#FEF2F2] text-[#DC2626] hover:bg-[#DC2626] hover:text-white transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                      {columns.map((col) => (
                        <td
                          key={col.name}
                          className="py-2.5 px-3.5 text-[#051320] max-w-[230px] truncate"
                          title={String(row[col.name] ?? '')}
                        >
                          {formatCellValue(col.name, row[col.name])}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-1 text-xs text-[#475467]">
              <span>
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-[#D0D5DD] disabled:opacity-40 cursor-pointer"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-lg border border-[#D0D5DD] disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
        )}
      </main>

      {/* ==================== CREATE / EDIT RECORD MODAL ==================== */}
      {recordModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg max-h-[85vh] overflow-y-auto flatx-scrollbar bg-white rounded-2xl border border-[#E6DDD3] shadow-2xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6DDD3] mb-4">
              <h3 className="font-display text-base font-bold text-[#051320]">
                {recordModal.mode === 'create'
                  ? `Add Record to "${selectedTable}"`
                  : `Edit Record #${recordModal.recordId} in "${selectedTable}"`}
              </h3>
              <button
                type="button"
                onClick={() => setRecordModal(null)}
                className="p-1 rounded-lg hover:bg-[#FAF6F2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveRecord} className="space-y-3.5">
              {Object.entries(recordModal.values).map(([colName, val]) => (
                <div key={colName}>
                  <label className="block text-xs font-semibold text-[#051320] mb-1">
                    {colName}
                  </label>
                  <input
                    type="text"
                    value={val}
                    onChange={(e) =>
                      setRecordModal((prev) =>
                        prev
                          ? { ...prev, values: { ...prev.values, [colName]: e.target.value } }
                          : null
                      )
                    }
                    className="w-full px-3.5 py-2 text-xs bg-white border border-[#D0D5DD] rounded-xl focus:outline-none focus:border-[#154E33]"
                  />
                </div>
              ))}

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRecordModal(null)}
                  className="px-4 py-2 rounded-xl border border-[#D0D5DD] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#154E33] hover:bg-[#046A28] text-white text-xs font-semibold cursor-pointer"
                >
                  {recordModal.mode === 'create' ? 'Save to MySQL' : 'Update Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== CREATE NEW TABLE MODAL ==================== */}
      {createTableModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xl max-h-[85vh] overflow-y-auto flatx-scrollbar bg-white rounded-2xl border border-[#E6DDD3] shadow-2xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6DDD3] mb-4">
              <h3 className="font-display text-base font-bold text-[#051320]">
                Auto-Create New MySQL Table
              </h3>
              <button
                type="button"
                onClick={() => setCreateTableModal(false)}
                className="p-1 rounded-lg hover:bg-[#FAF6F2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTable} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#051320] mb-1">
                  Table Name (e.g. bookings, testimonials, inquiries)
                </label>
                <input
                  type="text"
                  required
                  value={newTableName}
                  onChange={(e) => setNewTableName(e.target.value)}
                  placeholder="e.g. property_inquiries"
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-[#D0D5DD] rounded-xl focus:outline-none focus:border-[#154E33]"
                />
                <p className="text-[11px] text-[#667085] mt-1">
                  <code>id</code>, <code>created_at</code>, and <code>updated_at</code> are added automatically.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#051320]">Columns</span>
                  <button
                    type="button"
                    onClick={() =>
                      setNewTableCols((prev) => [
                        ...prev,
                        { name: '', type: 'VARCHAR', nullable: true, defaultValue: '' },
                      ])
                    }
                    className="text-xs font-semibold text-[#154E33] hover:underline cursor-pointer"
                  >
                    + Add Column
                  </button>
                </div>

                {newTableCols.map((col, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="column_name"
                      value={col.name}
                      onChange={(e) =>
                        setNewTableCols((prev) =>
                          prev.map((c, i) => (i === idx ? { ...c, name: e.target.value } : c))
                        )
                      }
                      className="col-span-5 px-2.5 py-2 text-xs border border-[#D0D5DD] rounded-lg"
                    />
                    <select
                      value={col.type}
                      onChange={(e) =>
                        setNewTableCols((prev) =>
                          prev.map((c, i) => (i === idx ? { ...c, type: e.target.value } : c))
                        )
                      }
                      className="col-span-4 px-2 py-2 text-xs border border-[#D0D5DD] rounded-lg"
                    >
                      {COLUMN_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Default"
                      value={col.defaultValue}
                      onChange={(e) =>
                        setNewTableCols((prev) =>
                          prev.map((c, i) =>
                            i === idx ? { ...c, defaultValue: e.target.value } : c
                          )
                        )
                      }
                      className="col-span-2 px-2 py-2 text-xs border border-[#D0D5DD] rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setNewTableCols((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="col-span-1 p-1.5 text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateTableModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#D0D5DD] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#154E33] hover:bg-[#046A28] text-white text-xs font-semibold cursor-pointer"
                >
                  Create Table in MySQL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== ADD COLUMN MODAL ==================== */}
      {addColModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-[#E6DDD3] shadow-2xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6DDD3] mb-4">
              <h3 className="font-display text-base font-bold text-[#051320]">
                Add / Update Column on "{selectedTable}"
              </h3>
              <button
                type="button"
                onClick={() => setAddColModal(false)}
                className="p-1 rounded-lg hover:bg-[#FAF6F2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddColumn} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#051320] mb-1">
                  Column Name
                </label>
                <input
                  type="text"
                  required
                  value={newCol.name}
                  onChange={(e) => setNewCol((c) => ({ ...c, name: e.target.value }))}
                  placeholder="e.g. phone_number"
                  className="w-full px-3.5 py-2 text-xs border border-[#D0D5DD] rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#051320] mb-1">
                  Data Type
                </label>
                <select
                  value={newCol.type}
                  onChange={(e) => setNewCol((c) => ({ ...c, type: e.target.value }))}
                  className="w-full px-3.5 py-2 text-xs border border-[#D0D5DD] rounded-xl"
                >
                  {COLUMN_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#051320] mb-1">
                  Default Value (optional)
                </label>
                <input
                  type="text"
                  value={newCol.defaultValue}
                  onChange={(e) => setNewCol((c) => ({ ...c, defaultValue: e.target.value }))}
                  placeholder="Leave blank for NULL"
                  className="w-full px-3.5 py-2 text-xs border border-[#D0D5DD] rounded-xl"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddColModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#D0D5DD] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#154E33] hover:bg-[#046A28] text-white text-xs font-semibold cursor-pointer"
                >
                  Add Column in MySQL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
