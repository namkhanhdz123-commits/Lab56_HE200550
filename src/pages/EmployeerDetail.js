import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card, Row, Col, Table, Button, Alert, Spinner } from "react-bootstrap";
import { request, fullName, formatVND, projectsOfEmployee } from "../api";

export default function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState({ status: "loading" });

  useEffect(() => {
    let timer;
    setState({ status: "loading" });

    Promise.all([
      request(`/employees/${id}`),
      request("/departments"),
      request("/projects"),
      request("/workons"),
    ])
      .then(([emp, deps, pros, works]) =>
        setState({ status: "ok", emp, deps, pros, works }),
      )
      .catch(() => {
        // ID sai trên URL -> báo lỗi rồi tự về trang chủ
        setState({ status: "error" });
        timer = setTimeout(() => navigate("/"), 3000);
      });

    return () => clearTimeout(timer);
  }, [id, navigate]);

  if (state.status === "loading")
    return (
      <div>
        <Spinner animation="border" size="sm" /> Loading information...
      </div>
    );

  if (state.status === "error")
    return (
      <Alert variant="danger">
        Employee with ID "{id}" does not exist. Redirecting to the Home Page...
      </Alert>
    );

  const { emp, deps, pros, works } = state;
  const dep = deps.find((d) => String(d.id) === String(emp.depId));
  const ps = projectsOfEmployee(emp.id, works, pros);

  return (
    <Card>
      <Card.Header className="bg-dark text-white">
        Employee Profile: {fullName(emp)}
      </Card.Header>
      <Card.Body>
        <Row className="mb-3">
          <Col md={6}>
            <strong>Employee ID:</strong> {emp.id}
          </Col>
          <Col md={6}>
            <strong>Full Name:</strong> {fullName(emp)}
          </Col>
        </Row>
        <Row className="mb-3">
          <Col md={6}>
            <strong>Gender:</strong> {emp.empGender}
          </Col>
          <Col md={6}>
            <strong>Date of Birth:</strong> {emp.empBirthdate}
          </Col>
        </Row>
        <Row className="mb-4">
          <Col md={6}>
            <strong>Salary:</strong> {formatVND(emp.empSalary)}
          </Col>
          <Col md={6}>
            <strong>Department:</strong> {dep ? dep.depName : "—"}
          </Col>
        </Row>

        <h5>Dependents ({emp.dependents.length})</h5>
        {emp.dependents.length === 0 ? (
          <p>No dependents</p>
        ) : (
          <Table bordered size="sm">
            <thead className="table-dark">
              <tr>
                <th>Full Name</th>
                <th>Date of Birth</th>
                <th>Relationship</th>
              </tr>
            </thead>
            <tbody>
              {emp.dependents.map((d, i) => (
                <tr key={i}>
                  <td>{d.fullName}</td>
                  <td>{d.birthDate}</td>
                  <td>{d.relationship}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}

        <h5 className="mt-4">Assigned Projects</h5>
        {ps.length === 0 ? (
          <p>Has not participated in any project</p>
        ) : (
          <ul>
            {ps.map((p, i) => (
              <li key={i}>
                {p.name} — Assigned hours: {p.hours} hours
              </li>
            ))}
          </ul>
        )}

        <Button variant="dark" onClick={() => navigate("/")}>
          Back to Home
        </Button>
      </Card.Body>
    </Card>
  );
}
