import { useState } from "react";
import axios from "axios";
import "./AddEmployee.css";

export default function AddEmployee() {
  const [formData, setFormData] = useState({});

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleFileChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.files[0] });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.keys(formData).forEach((key) => data.append(key, formData[key]));

    try {
      await axios.post("http://localhost:5000/api/employee/add", data);
      alert("Employee added successfully");
    } catch (err) {
      alert("Failed to add employee");
    }
  };

  return (
    <div className="add-employee">
      <div className="page">
        <div className="card">
          <h2>Add Employee</h2>
          <p className="subtitle">Enter employee information</p>

          <form onSubmit={handleSubmit}>
            <h3>Basic Information</h3>
            <div className="grid">
              <input name="name" placeholder="Full Name" onChange={handleChange} required />
              <input name="email" type="email" placeholder="Email Address" onChange={handleChange} required />
              <input name="role" placeholder="Role / Designation" onChange={handleChange} />
              <input name="experience" placeholder="Experience (Years)" onChange={handleChange} />
              <input name="pan" placeholder="PAN Number" onChange={handleChange} />
              <input name="aadhaar" placeholder="Aadhaar Number" onChange={handleChange} />
            </div>

            <textarea
              name="address"
              placeholder="Residential Address"
              onChange={handleChange}
            ></textarea>

           
            <h3>Education Details</h3>
            <div className="grid">
              <input name="school10" placeholder="10th School Name" onChange={handleChange} />
              <input name="percent10" placeholder="10th Percentage" onChange={handleChange} />
              <label>
                10th Marksheet
                <input type="file" name="mark10" onChange={handleFileChange} />
              </label>

              <input name="school12" placeholder="12th School Name" onChange={handleChange} />
              <input name="percent12" placeholder="12th Percentage" onChange={handleChange} />
              <label>
                12th Marksheet
                <input type="file" name="mark12" onChange={handleFileChange} />
              </label>

              <input name="bachelorCollege" placeholder="Bachelor College" onChange={handleChange} />
              <input name="bachelorUniversity" placeholder="Bachelor University" onChange={handleChange} />
              <label>
                Bachelor Marksheet
                <input type="file" name="bachelorMark" onChange={handleFileChange} />
              </label>
            </div>

           
            <h3>Documents Upload</h3>
            <div className="grid">
              <label>
                PAN Card Image
                <input type="file" name="panImage" onChange={handleFileChange} />
              </label>

              <label>
                Aadhaar Card Image
                <input type="file" name="aadhaarImage" onChange={handleFileChange} />
              </label>

              <label>
                Resume / CV
                <input type="file" name="cv" onChange={handleFileChange} />
              </label>

              <label>
                Experience Certificate
                <input type="file" name="experienceCertificate" onChange={handleFileChange} />
              </label>

              <label>
                Employee Photo
                <input type="file" name="userImage" onChange={handleFileChange} />
              </label>
            </div>

            <button type="submit">Save Employee</button>
          </form>
        </div>
      </div>
    </div>
  );
}




