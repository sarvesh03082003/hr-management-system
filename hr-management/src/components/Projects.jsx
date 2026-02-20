import { useEffect, useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import "./Projects.css";

export default function Projects() {
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({
    project_name: "",
    leader_id: "",
    duration: "",
  });
  const [filters, setFilters] = useState({ search: "" });
  const [assignState, setAssignState] = useState({});

  useEffect(() => {
    fetchEmployees();
    fetchProjects();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/employee");
      setEmployees(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/projects");
      setProjects(res.data);

      const init = {};
      res.data.forEach((p) => {
        init[p.id] = { employee_id: "", role: "" };
      });
      setAssignState(init);
    } catch (err) {
      console.error(err);
    }
  };
  const isEmployeeBusy = (employeeId) => {
    return projects.some(
      (p) =>
        p.status === "Active" &&
        p.members?.some((m) => m.id === employeeId)
    );
  };

  const createProject = async () => {
    if (!form.project_name || !form.leader_id || !form.duration) {
      toast.error("Fill all fields");
      return;
    }

    try {
      await axios.post("http://localhost:5000/api/projects", {
        project_name: form.project_name,
        project_leader: form.leader_id,
        duration: form.duration,
      });

      toast.success("Project created");
      setForm({ project_name: "", leader_id: "", duration: "" });
      fetchProjects();
    } catch (err) {
      toast.error("Project creation failed");
    }
  };

  const assignEmployee = async (projectId) => {
    const { employee_id, role } = assignState[projectId];

    if (!employee_id || !role) {
      toast.error("Select employee & role");
      return;
    }

    try {
      await axios.post(
        `http://localhost:5000/api/projects/${projectId}/assign`,
        { employee_id, role }
      );

      toast.success("Employee assigned");
      fetchProjects();

      setAssignState({
        ...assignState,
        [projectId]: { employee_id: "", role: "" },
      });
    } catch (err) {
      toast.error(err.response?.data?.message || "Assignment failed");
    }
  };

  const filteredProjects = projects.filter((p) =>
    p.project_name.toLowerCase().includes(filters.search.toLowerCase())
  );

  return (
    <div className="projects-container">
      <Toaster position="top-right" />

      <h2>📂 Project Management</h2>

      <input
        className="project-search"
        placeholder="🔍 Search Projects..."
        value={filters.search}
        onChange={(e) =>
          setFilters({ ...filters, search: e.target.value })
        }
      />
      <div className="project-form">
        <input
          placeholder="Project Name"
          value={form.project_name}
          onChange={(e) =>
            setForm({ ...form, project_name: e.target.value })
          }
        />

        <select
          value={form.leader_id}
          onChange={(e) =>
            setForm({ ...form, leader_id: e.target.value })
          }
        >
          <option value="">Select Leader</option>
          {employees.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>

        <input
          placeholder="Duration (e.g. 3 Months)"
          value={form.duration}
          onChange={(e) =>
            setForm({ ...form, duration: e.target.value })
          }
        />

        <button onClick={createProject}>➕ Create</button>
      </div>

      {filteredProjects.map((project) => (
        <div key={project.id} className="project-card">
          <h3>
            {project.project_name}
            {project.status === "Completed" && (
              <span className="completed-badge"> ✅ Completed</span>
            )}
          </h3>

          <p><b>Duration:</b> {project.duration}</p>

          <div className="assign-row">
            <select
              value={assignState[project.id]?.employee_id || ""}
              onChange={(e) =>
                setAssignState({
                  ...assignState,
                  [project.id]: {
                    ...assignState[project.id],
                    employee_id: e.target.value,
                  },
                })
              }
              disabled={project.status === "Completed"}
            >
              <option value="">Select Employee</option>
              {employees.map((e) => (
                <option
                  key={e.id}
                  value={e.id}
                  disabled={isEmployeeBusy(e.id)}
                >
                  {e.name} {isEmployeeBusy(e.id) ? "⛔ Busy" : ""}
                </option>
              ))}
            </select>

            <input
              placeholder="Role"
              value={assignState[project.id]?.role || ""}
              onChange={(e) =>
                setAssignState({
                  ...assignState,
                  [project.id]: {
                    ...assignState[project.id],
                    role: e.target.value,
                  },
                })
              }
              disabled={project.status === "Completed"}
            />

            <button
              onClick={() => assignEmployee(project.id)}
              disabled={project.status === "Completed"}
            >
              Assign
            </button>
          </div>

          <div className="assigned-list">
            {project.members?.map((emp) => (
              <div key={emp.id} className="employee-card">
                <img
                  src={`http://localhost:5000/uploads/${emp.profile_photo}`}
                  alt=""
                />
                <p>{emp.name}</p>
                <small>
                  {emp.project_role} <br />
                  ⏳ Busy until:{" "}
                  {project.end_date
                    ? new Date(project.end_date).toLocaleDateString()
                    : "N/A"}
                </small>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}


