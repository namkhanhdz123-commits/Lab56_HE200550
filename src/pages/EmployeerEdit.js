import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card, Form, Button, Spinner } from "react-bootstrap";
import { request } from "../api";

export default function EmployeeEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [original, setOriginal] = useState(null); // giữ dữ liệu gốc (dependents, supervisorId...)
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    empSalary: "",
    depId: "",
    empGender: "Male",
    empBirthdate: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);

  // Prefill dữ liệu
  useEffect(() => {
    Promise.all([request(`/employees/${id}`), request("/departments")])
      .then(([emp, deps]) => {
        setOriginal(emp);
        setDepartments(deps);
        setForm({
          firstName: emp.empName.firstName,
          lastName: emp.empName.lastName,
          empSalary: String(emp.empSalary),
          depId: String(emp.depId),
          empGender: emp.empGender || "Male",
          empBirthdate: emp.empBirthdate || "",
        });
        setLoading(false);
      })
      .catch(() => {
        alert("Employee not found.");
        navigate("/");
      });
  }, [id, navigate]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const err = {};
    if (!form.firstName.trim()) err.firstName = "First name is required.";
    if (!form.lastName.trim()) err.lastName = "Last name is required.";
    const s = Number(form.empSalary);
    if (form.empSalary === "" || isNaN(s) || s <= 0)
      err.empSalary = "Salary must be a number greater than 0.";
    if (!form.depId) err.depId = "Please select a department.";
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    // Gộp vào dữ liệu gốc để KHÔNG mất dependents / supervisorId
    const payload = {
      ...original,
      empName: {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
      },
      empSalary: Number(form.empSalary),
      depId: Number(form.depId),
      empGender: form.empGender,
      empBirthdate: form.empBirthdate,
    };

    try {
      await request(`/employees/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      alert("Employee profile updated successfully!");
      navigate("/");
    } catch {
      alert("Update failed. Please try again.");
    }
  };

  if (loading)
    return (
      <div>
        <Spinner animation="border" size="sm" /> Loading information...
      </div>
    );

  return (
    <Card style={{ maxWidth: 640 }} className="mx-auto">
      <Card.Header className="bg-dark text-white">
        Edit Employee Profile
      </Card.Header>
      <Card.Body>
        <Form onSubmit={onSubmit} noValidate>
          <Form.Group className="mb-3">
            <Form.Label>First Name</Form.Label>
            <Form.Control
              name="firstName"
              value={form.firstName}
              onChange={onChange}
              isInvalid={!!errors.firstName}
            />
            <Form.Control.Feedback type="invalid">
              {errors.firstName}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Last Name</Form.Label>
            <Form.Control
              name="lastName"
              value={form.lastName}
              onChange={onChange}
              isInvalid={!!errors.lastName}
            />
            <Form.Control.Feedback type="invalid">
              {errors.lastName}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Salary (VND)</Form.Label>
            <Form.Control
              name="empSalary"
              type="number"
              value={form.empSalary}
              onChange={onChange}
              isInvalid={!!errors.empSalary}
            />
            <Form.Control.Feedback type="invalid">
              {errors.empSalary}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Department</Form.Label>
            <Form.Select
              name="depId"
              value={form.depId}
              onChange={onChange}
              isInvalid={!!errors.depId}
            >
              <option value="">-- Select department --</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.depName}
                </option>
              ))}
            </Form.Select>
            <Form.Control.Feedback type="invalid">
              {errors.depId}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Gender</Form.Label>
            <Form.Select
              name="empGender"
              value={form.empGender}
              onChange={onChange}
            >
              <option>Male</option>
              <option>Female</option>
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label>Birthdate</Form.Label>
            <Form.Control
              name="empBirthdate"
              type="date"
              value={form.empBirthdate}
              onChange={onChange}
            />
          </Form.Group>

          <Button
            variant="outline-secondary"
            className="me-2"
            onClick={() => navigate("/")}
          >
            Cancel
          </Button>
          <Button variant="dark" type="submit">
            Save Changes
          </Button>
        </Form>
      </Card.Body>
    </Card>
  );
}
