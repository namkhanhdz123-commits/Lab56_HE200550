export const API = "http://localhost:9999";

export async function request(path, options) {
  const res = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.status === 204 ? null : res.json();
}

// Họ + tên: empName.lastName + empName.firstName
export const fullName = (e) => `${e.empName.lastName} ${e.empName.firstName}`;

export const formatVND = (n) =>
  new Intl.NumberFormat("vi-VN").format(n) + " VND";

// Function 4: ghép workons + projects
// -> [{ name: "Website Development", hours: 30 }, ...]
// (id trong DB là chuỗi, empId/proId là số nên so sánh bằng String)
export function projectsOfEmployee(empId, workons, projects) {
  return workons
    .filter((w) => String(w.empId) === String(empId))
    .map((w) => {
      const p = projects.find((x) => String(x.id) === String(w.proId));
      return { name: p ? p.proName : "Unknown project", hours: w.workHours };
    });
}
