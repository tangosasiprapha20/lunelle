export function downloadText(filename, content, mime = "text/plain") {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function toCsv(headers, rows) {
  const escape = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const lines = [
    headers.map(escape).join(","),
    ...rows.map((row) => headers.map((h) => escape(row[h])).join(",")),
  ];
  return `\uFEFF${lines.join("\n")}`;
}

export function exportCsv(filename, headers, rows) {
  downloadText(filename, toCsv(headers, rows), "text/csv");
}

export function exportExcel(filename, headers, rows) {
  exportCsv(filename.replace(/\.csv$/i, ".csv"), headers, rows);
}

export function exportPdf(title, headers, rows) {
  const tableHead = headers.map((h) => `<th>${h}</th>`).join("");
  const tableBody = rows
    .map(
      (row) =>
        `<tr>${headers.map((h) => `<td>${row[h] ?? ""}</td>`).join("")}</tr>`
    )
    .join("");
  const html = `<!doctype html><html lang="th"><head><meta charset="utf-8"/><title>${title}</title>
    <style>
      body{font-family:Sarabun,Tahoma,sans-serif;padding:24px;color:#0f172a}
      h1{font-size:18px}
      table{border-collapse:collapse;width:100%;font-size:12px}
      th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left}
      th{background:#e8f4f6}
    </style></head><body>
    <h1>${title}</h1>
    <p>วันที่พิมพ์: ${new Date().toLocaleString("th-TH")}</p>
    <table><thead><tr>${tableHead}</tr></thead><tbody>${tableBody}</tbody></table>
    </body></html>`;
  const w = window.open("", "_blank");
  if (!w) return;
  w.document.write(html);
  w.document.close();
  w.focus();
  w.print();
}

export function readImages(fileList, limit = 4) {
  const files = Array.from(fileList || []).slice(0, limit);
  return Promise.all(
    files.map(
      (file) =>
        new Promise((resolve, reject) => {
          if (!file.type.startsWith("image/")) {
            reject(new Error("กรุณาเลือกไฟล์รูปภาพเท่านั้น"));
            return;
          }
          if (file.size > 2 * 1024 * 1024) {
            reject(new Error("ขนาดรูปต้องไม่เกิน 2 MB ต่อไฟล์"));
            return;
          }
          const reader = new FileReader();
          reader.onload = () =>
            resolve({ name: file.name, dataUrl: reader.result });
          reader.onerror = () => reject(new Error("อ่านไฟล์ไม่สำเร็จ"));
          reader.readAsDataURL(file);
        })
    )
  );
}
