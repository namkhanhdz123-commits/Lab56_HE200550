import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Row,
  Col,
  Form,
  Table,
  Button,
  Badge,
  Card,
  Alert,
  Spinner,
} from "react-bootstrap";
import { request, fullName, formatVND, projectsOfEmployee } from "../api";

export default function EmployeeList() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [workons, setWorkons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";

  const handleSearch = (value) => {
    // có chữ thì URL thành /?search=abc, xóa hết chữ thì URL về lại /
    setSearchParams(value ? { search: value } : {}, { replace: true });
  };
  const [checked, setChecked] = useState([]); // danh sách id phòng ban (string) đang được tick

  useEffect(() => {
    Promise.all([
      request("/employees"),
      request("/departments"),
      request("/projects"),
      request("/workons"),
    ])
      .then(([e, d, p, w]) => {
        setEmployees(e);
        setDepartments(d);
        setProjects(p);
        setWorkons(w);
      })
      .catch(() =>
        setError("Cannot load data. Is json-server running on port 9999?"),
      )
      .finally(() => setLoading(false));
  }, []);

  const toggleDept = (id) =>
    setChecked((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  // Lọc (search + sidebar) rồi sắp xếp lương giảm dần
  const rows = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return employees
      .filter((e) => {
        const okSearch =
          !kw ||
          e.empName.firstName.toLowerCase().includes(kw) ||
          e.empName.lastName.toLowerCase().includes(kw);
        const okDept =
          checked.length === 0 || checked.includes(String(e.depId));
        return okSearch && okDept;
      })
      .sort((a, b) => b.empSalary - a.empSalary);
  }, [employees, search, checked]);

  const deptName = (depId) =>
    departments.find((d) => String(d.id) === String(depId))?.depName ?? "—";

  const handleDelete = async (emp) => {
    if (!window.confirm(`Delete employee "${fullName(emp)}"?`)) return;
    try {
      await request(`/employees/${emp.id}`, { method: "DELETE" });
      // cập nhật giao diện ngay, không reload trang
      setEmployees((prev) => prev.filter((e) => e.id !== emp.id));
    } catch {
      alert("Delete failed. Please try again.");
    }
  };

  if (loading)
    return (
      <div>
        <Spinner animation="border" size="sm" /> Loading information...
      </div>
    );
  if (error) return <Alert variant="danger">{error}</Alert>;

  return (
    <Row>
      {/* Sidebar lọc phòng ban */}
      <Col md={3} className="mb-3">
        <Card>
          <Card.Header className="bg-dark text-white">
            Departments Filter
          </Card.Header>
          <Card.Body>
            {departments.map((d) => (
              <Form.Check
                key={d.id}
                type="checkbox"
                id={`dep-${d.id}`}
                label={d.depName}
                checked={checked.includes(String(d.id))}
                onChange={() => toggleDept(String(d.id))}
              />
            ))}
          </Card.Body>
        </Card>
      </Col>

      {/* Danh sách nhân viên */}
      <Col md={9}>
        <h4>Employee Directory</h4>
        <Form.Control
          className="mb-3"
          placeholder="Search by employee name (e.g. An, Tran)..."
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
        />

        <Table bordered hover responsive>
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Full Name</th>
              <th>Salary</th>
              <th>Department</th>
              <th>Dependents</th>
              <th>Participating Projects (Total Hours)</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center">
                  No employees found.
                </td>
              </tr>
            )}
            {rows.map((e) => {
              const ps = projectsOfEmployee(e.id, workons, projects);
              return (
                <tr key={e.id}>
                  <td>{e.id}</td>
                  <td>{fullName(e)}</td>
                  <td>{formatVND(e.empSalary)}</td>
                  <td>{deptName(e.depId)}</td>
                  <td className="text-center">
                    <Badge bg="dark">{e.dependents.length}</Badge>
                  </td>
                  <td>
                    {ps.length === 0
                      ? "Has not participated"
                      : ps
                          .map((p) => `${p.name} (${p.hours} hours)`)
                          .join("; ")}
                  </td>
                  <td className="text-nowrap">
                    <Button
                      size="sm"
                      variant="outline-dark"
                      className="me-1"
                      onClick={() => navigate(`/employee/detail/${e.id}`)}
                    >
                      Detail
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-secondary"
                      className="me-1"
                      onClick={() => navigate(`/employee/edit/${e.id}`)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDelete(e)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Col>
    </Row>
  );
}
