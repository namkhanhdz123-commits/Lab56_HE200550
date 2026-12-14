import { Routes, Route, Link, NavLink } from "react-router-dom";
import { Container, Navbar, Nav } from "react-bootstrap";
import EmployeeList from "./pages/EmployeerList";
import EmployeeDetail from "./pages/EmployeerDetail";
import EmployeeEdit from "./pages/EmployeerEdit";

export default function App() {
  return (
    <>
      <Navbar bg="dark" variant="dark" className="mb-4">
        <Container>
          <Navbar.Brand as={Link} to="/">
            Employee System
          </Navbar.Brand>
          <Nav className="ms-auto">
            <Nav.Link as={NavLink} to="/" end>
              Home Page
            </Nav.Link>
          </Nav>
        </Container>
      </Navbar>

      <Container>
        <Routes>
          <Route path="/" element={<EmployeeList />} />
          <Route path="/employee/detail/:id" element={<EmployeeDetail />} />
          <Route path="/employee/edit/:id" element={<EmployeeEdit />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </Container>
    </>
  );
}
