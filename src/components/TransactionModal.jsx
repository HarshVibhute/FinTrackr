import { useEffect } from "react";
import { DatePicker, Form, Input, InputNumber, Modal, Select } from "antd";
import dayjs from "dayjs";
import { categories } from "../data/demo";

export default function TransactionModal({ open, onCancel, onSave, editing }) {
  const [form] = Form.useForm();
  const type = Form.useWatch("type", form) || editing?.type || "expense";

  useEffect(() => {
    if (open) {
      form.setFieldsValue(editing ? {
        ...editing,
        date: dayjs(editing.date),
        amount: Number(editing.amount)
      } : { type: "expense", category: "Food", date: dayjs() });
    } else form.resetFields();
  }, [open, editing, form]);

  return (
    <Modal
      title={editing ? "Edit transaction" : "Add transaction"}
      open={open}
      okText={editing ? "Save changes" : "Add transaction"}
      onCancel={onCancel}
      onOk={() => form.submit()}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" onFinish={(values) => onSave({
        title: values.title.trim(),
        amount: Number(values.amount),
        type: values.type,
        category: values.category,
        date: values.date.format("YYYY-MM-DD"),
        note: values.note || ""
      })}>
        <Form.Item name="title" label="Description" rules={[{ required: true, message: "Enter a description" }]}>
          <Input placeholder="e.g. Monthly salary" />
        </Form.Item>
        <div className="form-two-col">
          <Form.Item name="amount" label="Amount" rules={[{ required: true, type: "number", min: 0.01, message: "Enter an amount" }]}>
            <InputNumber prefix="₹" min={0.01} precision={2} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="type" label="Type" rules={[{ required: true }]}>
            <Select options={[{ value: "income", label: "Income" }, { value: "expense", label: "Expense" }]} />
          </Form.Item>
        </div>
        <div className="form-two-col">
          <Form.Item name="category" label="Category" rules={[{ required: true }]}>
            <Select options={categories[type].map((item) => ({ value: item, label: item }))} />
          </Form.Item>
          <Form.Item name="date" label="Date" rules={[{ required: true }]}>
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>
        </div>
        <Form.Item name="note" label="Note (optional)"><Input.TextArea rows={2} placeholder="Add a note..." /></Form.Item>
      </Form>
    </Modal>
  );
}