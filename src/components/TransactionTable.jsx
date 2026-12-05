import { useMemo, useState } from "react";
import { Button, Input, Popconfirm, Select, Table, Tag, Tooltip } from "antd";
import { DeleteOutlined, EditOutlined, SearchOutlined } from "@ant-design/icons";

export default function TransactionTable({ transactions, onEdit, onDelete }) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const filtered = useMemo(() => transactions.filter((item) => {
    const matchesSearch = `${item.title} ${item.category}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (type === "all" || item.type === type);
  }), [transactions, search, type]);

  const columns = [
    {
      title: "TRANSACTION",
      dataIndex: "title",
      sorter: (a, b) => a.title.localeCompare(b.title),
      render: (value, record) => <div className="transaction-name"><span className={`category-dot ${record.type}`} /> <div><strong>{value}</strong><small>{record.category}</small></div></div>
    },
    { title: "DATE", dataIndex: "date", sorter: (a, b) => a.date.localeCompare(b.date), responsive: ["sm"] },
    { title: "TYPE", dataIndex: "type", render: (value) => <Tag color={value === "income" ? "success" : "error"}>{value}</Tag> },
    { title: "AMOUNT", dataIndex: "amount", align: "right", sorter: (a, b) => a.amount - b.amount, render: (value, record) => <strong className={record.type === "income" ? "income-text" : "expense-text"}>{record.type === "income" ? "+" : "−"}₹{Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong> },
    { title: "ACTIONS", key: "actions", align: "right", render: (_, record) => <div className="table-actions"><Tooltip title="Edit"><Button type="text" icon={<EditOutlined />} onClick={() => onEdit(record)} /></Tooltip><Popconfirm title="Delete this transaction?" onConfirm={() => onDelete(record.id)}><Button type="text" danger icon={<DeleteOutlined />} /></Popconfirm></div> }
  ];

  return (
    <section className="panel transactions-panel">
      <div className="section-heading table-heading"><div><h3>Recent transactions</h3><p>Keep an eye on where your money goes.</p></div>
        <div className="table-filters"><Input allowClear prefix={<SearchOutlined />} placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} /><Select value={type} onChange={setType} options={[{ value: "all", label: "All types" }, { value: "income", label: "Income" }, { value: "expense", label: "Expenses" }]} /></div>
      </div>
      <Table rowKey="id" columns={columns} dataSource={filtered} pagination={{ pageSize: 6, showSizeChanger: false }} scroll={{ x: 600 }} locale={{ emptyText: "No transactions found. Add your first transaction!" }} />
    </section>
  );
}