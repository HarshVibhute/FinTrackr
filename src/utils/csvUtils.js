import Papa from "papaparse";

export function exportTransactions(transactions) {
  const csv = Papa.unparse(
    transactions.map(({ title, amount, type, category, date, note }) => ({
      title, amount, type, category, date, note: note || ""
    }))
  );
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "fintrackr-transactions.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function parseTransactions(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: ({ data, errors }) => {
        if (errors.length) return reject(new Error("Could not read the CSV file."));
        const cleaned = data.map((row) => ({
          title: String(row.title || "").trim(),
          amount: Number(row.amount),
          type: String(row.type || "").toLowerCase().trim(),
          category: String(row.category || "Other").trim(),
          date: String(row.date || "").trim(),
          note: String(row.note || "").trim()
        }));
        const valid = cleaned.filter((row) =>
          row.title && Number.isFinite(row.amount) && row.amount > 0 &&
          ["income", "expense"].includes(row.type) && row.date
        );
        if (!valid.length) return reject(new Error("No valid rows found. Check the CSV columns and values."));
        resolve(valid);
      },
      error: reject
    });
  });
}