
import { useMemo, useRef, useState } from "react";
import { Button, Dropdown, Spin } from "antd";
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  DownloadOutlined,
  PlusOutlined,
  UploadOutlined,
  WalletOutlined,
  LogoutOutlined,
  UserOutlined,
  MoreOutlined,
} from "@ant-design/icons";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "react-toastify";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { logout } from "../firebase/firebase";
import { useTransactions } from "../hooks/useTransactions";
import {
  exportTransactions,
  parseTransactions,
} from "../utils/csvUtils";

import TransactionModal from "./TransactionModal";
import TransactionTable from "./TransactionTable";
import FinanceChatbot from "./FinanceChatbot";

const money = (value) =>
  `₹${Number(value).toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;

const COLORS = [
  "#6c5ce7",
  "#29b6a6",
  "#f4b860",
  "#ed7b84",
  "#5b9bd5",
  "#9b8afb",
  "#8dbb79",
];

export default function Dashboard({ user }) {
  const {
    transactions,
    loading,
    addTransaction,
    editTransaction,
    removeTransaction,
    importTransactions,
    demoMode,
  } = useTransactions(user);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [insights, setInsights] = useState("");
  const [insightsLoading, setInsightsLoading] = useState(false);

  const fileRef = useRef(null);

  // Calculate income and expenses
  const totals = useMemo(
    () =>
      transactions.reduce(
        (result, item) => {
          result[item.type] += Number(item.amount) || 0;
          return result;
        },
        { income: 0, expense: 0 }
      ),
    [transactions]
  );

  const balance = totals.income - totals.expense;

  // Balance trend chart
  const trendData = useMemo(() => {
    const sorted = [...transactions].sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    let running = 0;
    const grouped = new Map();

    sorted.forEach((item) => {
      running +=
        item.type === "income"
          ? Number(item.amount)
          : -Number(item.amount);

      const label = new Date(
        `${item.date}T00:00:00`
      ).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      });

      grouped.set(label, running);
    });

    return [...grouped.entries()].map(([date, total]) => ({
      date,
      total,
    }));
  }, [transactions]);

  // Expenses by category
  const expenseData = useMemo(() => {
    const grouped = {};

    transactions
      .filter((item) => item.type === "expense")
      .forEach((item) => {
        grouped[item.category] =
          (grouped[item.category] || 0) + Number(item.amount);
      });

    return Object.entries(grouped).map(([name, value]) => ({
      name,
      value,
    }));
  }, [transactions]);

  // Add or edit transaction
  async function saveTransaction(values) {
    try {
      if (editing) {
        await editTransaction(editing.id, values);
      } else {
        await addTransaction(values);
      }

      toast.success(
        editing ? "Transaction updated." : "Transaction added."
      );

      setModalOpen(false);
      setEditing(null);
    } catch (error) {
      toast.error(error.message || "Could not save transaction.");
    }
  }

  // Delete transaction
  async function deleteTransaction(id) {
    try {
      await removeTransaction(id);
      toast.success("Transaction deleted.");
    } catch (error) {
      toast.error(error.message || "Could not delete transaction.");
    }
  }

  // Generate AI insights using Groq API
  async function generateInsights() {
    if (!user) {
      toast.error("Please log in to generate AI insights.");
      return;
    }

    if (transactions.length === 0) {
      toast.error("Add some transactions first.");
      return;
    }

    try {
      setInsightsLoading(true);
      setInsights("");

      const token = await user.getIdToken();

      const response = await fetch(
        "https://fintrackr-ai-backend.onrender.com/api/insights",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ transactions }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Failed to generate insights."
        );
      }

      setInsights(data.insights);
      toast.success("AI insights generated!");
    } catch (error) {
      toast.error(error.message || "Something went wrong.");
    } finally {
      setInsightsLoading(false);
    }
  }

  // Import CSV file
  async function importFile(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      const rows = await parseTransactions(file);
      await importTransactions(rows);

      toast.success(`${rows.length} transactions imported.`);
    } catch (error) {
      toast.error(error.message || "CSV import failed.");
    }

    event.target.value = "";
  }

  // Account actions
  const menuItems = [
    {
      key: "export",
      icon: <DownloadOutlined />,
      label: "Export CSV",
      onClick: () => exportTransactions(transactions),
    },
    {
      key: "import",
      icon: <UploadOutlined />,
      label: "Import CSV",
      onClick: () => fileRef.current?.click(),
    },
    ...(user
      ? [
          { type: "divider" },
          {
            key: "logout",
            icon: <LogoutOutlined />,
            label: "Sign out",
            onClick: async () => {
              try {
                await logout();
              } catch (error) {
                toast.error(error.message);
              }
            },
          },
        ]
      : []),
  ];

  if (loading) {
    return (
      <div className="loading-screen">
        <Spin size="large" />
        <p>Loading your finances...</p>
      </div>
    );
  }

  return (
    <main className="dashboard-shell">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">
            <WalletOutlined />
          </span>
          FinTrackr
        </div>

        <div className="side-label">WORKSPACE</div>

        <div className="side-link active">
          <span>▦</span> Overview
        </div>

        <div className="side-label side-bottom-label">
          YOUR ACCOUNT
        </div>

        <div className="profile-block">
          <span className="avatar">
            <UserOutlined />
          </span>

          <div>
            <strong>
              {user?.displayName || user?.email || "Demo user"}
            </strong>
            <small>
              {user ? "Personal account" : "Demo mode"}
            </small>
          </div>
        </div>
      </aside>

      {/* Main Dashboard */}
      <section className="dashboard-main">

        {/* Header */}
        <header className="topbar">
          <div>
            <span className="eyebrow">OVERVIEW</span>

            <h1>
              Good day
              {user?.displayName
                ? `, ${user.displayName.split(" ")[0]}`
                : ""}{" "}
              <span>✦</span>
            </h1>

            <p>Here's what's happening with your money.</p>
          </div>

          <div className="top-actions">
            <Button
              onClick={generateInsights}
              loading={insightsLoading}
              type="default"
            >
              ✨ AI Insights
            </Button>

            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              hidden
              onChange={importFile}
            />

            <Dropdown
              menu={{ items: menuItems }}
              placement="bottomRight"
              trigger={["click"]}
            >
              <Button icon={<MoreOutlined />} size="large">
                Actions
              </Button>
            </Dropdown>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              size="large"
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              Add transaction
            </Button>
          </div>
        </header>

        {/* Demo Banner */}
        {demoMode && (
          <div className="demo-banner">
            <span>✦</span>
            <div>
              <strong>You're viewing demo data</strong>
              <p>
                Try adding, editing, deleting and importing transactions.
                Connect Firebase when you're ready to save your own
                account data online.
              </p>
            </div>
          </div>
        )}

        {/* AI Financial Insights */}
        {insights && (
          <section className="panel ai-insights-panel">

            <div className="ai-insights-header">
              <div>
                <span className="eyebrow">
                  POWERED BY GROQ AI
                </span>

                <h3>✨ Your Financial Insights</h3>

                <p>
                  Personalized analysis of your spending habits.
                </p>
              </div>

              <span className="ai-status">
                ● AI Generated
              </span>
            </div>

            <div className="ai-insights-content">

              <div className="ai-insight-icon">
                ✦
              </div>

              <div className="ai-markdown">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {insights}
                </ReactMarkdown>
              </div>

            </div>

            <div className="ai-insights-footer">
              ✨ Generated using your latest transactions.
            </div>

          </section>
        )}

        {/* AI Finance Chatbot */}
        {user && (
          <FinanceChatbot
            user={user}
            transactions={transactions}
          />
        )}

        {/* Summary Cards */}
        <div className="summary-grid">

          <article className="summary-card balance-card">
            <div className="summary-top">
              <span>Total balance</span>
              <span className="summary-icon">
                <WalletOutlined />
              </span>
            </div>

            <strong>{money(balance)}</strong>
            <small>Income minus expenses</small>
            <div className="balance-decoration">₹</div>
          </article>

          <article className="summary-card">
            <div className="summary-top">
              <span>Total income</span>
              <span className="summary-icon income-bg">
                <ArrowDownOutlined />
              </span>
            </div>

            <strong>{money(totals.income)}</strong>
            <small className="income-text">
              Money coming in
            </small>
          </article>

          <article className="summary-card">
            <div className="summary-top">
              <span>Total expenses</span>
              <span className="summary-icon expense-bg">
                <ArrowUpOutlined />
              </span>
            </div>

            <strong>{money(totals.expense)}</strong>
            <small className="expense-text">
              Money going out
            </small>
          </article>

        </div>

        {/* Charts */}
        <div className="charts-grid">

          {/* Balance Chart */}
          <section className="panel chart-panel">
            <div className="section-heading">
              <div>
                <h3>Balance overview</h3>
                <p>Your running balance across transactions.</p>
              </div>

              <span className="chart-legend">
                <i /> Balance
              </span>
            </div>

            {trendData.length ? (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart
                  data={trendData}
                  margin={{
                    top: 12,
                    right: 8,
                    left: 0,
                    bottom: 0,
                  }}
                >
                  <defs>
                    <linearGradient
                      id="balanceFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#7165e8"
                        stopOpacity={0.22}
                      />
                      <stop
                        offset="100%"
                        stopColor="#7165e8"
                        stopOpacity={0.01}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 5"
                    vertical={false}
                    stroke="#edf0f5"
                  />

                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fill: "#9299a8",
                      fontSize: 11,
                    }}
                  />

                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fill: "#9299a8",
                      fontSize: 11,
                    }}
                    tickFormatter={(value) => `₹${value}`}
                    width={58}
                  />

                  <Tooltip
                    formatter={(value) => [
                      money(value),
                      "Balance",
                    ]}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #edf0f5",
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="total"
                    stroke="#7165e8"
                    strokeWidth={3}
                    fill="url(#balanceFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-chart">
                Add transactions to see your balance trend.
              </div>
            )}
          </section>

          {/* Expense Pie Chart */}
          <section className="panel chart-panel expense-chart-panel">
            <div className="section-heading">
              <div>
                <h3>Expenses by category</h3>
                <p>Where your money is going.</p>
              </div>
            </div>

            {expenseData.length ? (
              <>
                <div className="pie-wrap">
                  <ResponsiveContainer width="100%" height={190}>
                    <PieChart>
                      <Pie
                        data={expenseData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={57}
                        outerRadius={82}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {expenseData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        formatter={(value) => money(value)}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="legend-list">
                  {expenseData.slice(0, 5).map((item, index) => (
                    <div key={item.name}>
                      <span>
                        <i
                          style={{
                            background:
                              COLORS[index % COLORS.length],
                          }}
                        />
                        {item.name}
                      </span>

                      <strong>{money(item.value)}</strong>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-chart">
                Your expense categories will appear here.
              </div>
            )}
          </section>

        </div>

        {/* Transactions Table */}
        <TransactionTable
          transactions={transactions}
          onEdit={(item) => {
            setEditing(item);
            setModalOpen(true);
          }}
          onDelete={deleteTransaction}
        />

        <footer className="dashboard-footer">
          FinTrackr · Your personal finance overview
        </footer>

      </section>

      {/* Transaction Modal */}
      <TransactionModal
        open={modalOpen}
        editing={editing}
        onCancel={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSave={saveTransaction}
      />

    </main>
  );
}

