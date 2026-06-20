import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import "./SignupPage.css";


const SignupPage = () => {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    role: "CUSTOMER",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    dob: "",
    gender: "",
    highestQual: "",
    institution: "",
    passingYear: "",
    specialization: "",
    emplymntStatus: "",
    skills: "",
    idProofType: "",
    idProofNum: "",
    fullAddress: "",
    city: "",
    state: "",
    pincode: "",
    country: ""
  });

  const [errors, setErrors] = useState({});
  const [submitMessage, setSubmitMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) newErrors.firstName = "First name required";
    if (!formData.lastName.trim()) newErrors.lastName = "Last name required";
    if (!formData.email.trim()) newErrors.email = "Email required";
    if (!formData.phone.trim()) newErrors.phone = "Phone required";
    if (!formData.password) newErrors.password = "Password required";
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitMessage("");

    if (!validateForm()) {
      setSubmitMessage("Please fix the errors above.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        role: formData.role,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        dateOfBirth: formData.dob || null,
        gender: formData.gender || null,
        highestQualification: formData.highestQual?.trim() || null,
        institutionName: formData.institution?.trim() || null,
        yearOfPassing: formData.passingYear
          ? Number(formData.passingYear)
          : null,
        specialization: formData.specialization?.trim() || null,
        currentEmploymentStatus: formData.emplymntStatus?.trim() || null,
        skills: formData.skills?.trim() || null,
        idProofType: formData.idProofType?.trim() || null,
        idProofNumber: formData.idProofNum?.trim() || null,
        address: formData.fullAddress?.trim() || null,
        city: formData.city?.trim() || null,
        state: formData.state?.trim() || null,
        pincode: formData.pincode
          ? Number(formData.pincode)
          : null,
        country: formData.country?.trim() || null
      };

      const response = await fetch(
        "http://localhost:8080/api/auth/register",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setSubmitMessage("❌ " + data.message);
        return;
      }

      setSubmitMessage("✅ Registration successful! Redirecting...");

    // 🔥 Redirect to create password page with email
      setTimeout(() => {
      navigate("/reset-password", {
      state: { email: formData.email }
      });
    }, 1000);


    } catch (error) {
      setSubmitMessage("❌ Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="signup-page">
      <Header />

      <main className="signup-main">
        <div className="signup-container">
          <h1>Create Account</h1>

          <form onSubmit={handleSubmit}>

            <select id="signup-role" name="role" value={formData.role} onChange={handleChange} autoComplete="off">
              <option value="CUSTOMER">Customer</option>
              <option value="CAFE_OWNER">Cafe Owner</option>
              <option value="CHEF">Chef</option>
              <option value="WAITER">Waiter</option>
            </select>

            <input type="text" id="signup-firstName" name="firstName" autoComplete="given-name" placeholder="First Name"
              value={formData.firstName} onChange={handleChange} required />

            <input type="text" id="signup-lastName" name="lastName" autoComplete="family-name" placeholder="Last Name"
              value={formData.lastName} onChange={handleChange} required />

            <input type="email" id="signup-email" name="email" autoComplete="email" placeholder="Email"
              value={formData.email} onChange={handleChange} required />

            <input type="tel" id="signup-phone" name="phone" autoComplete="tel" placeholder="Phone"
              value={formData.phone} onChange={handleChange} required />

            <input type="date" id="signup-dob" name="dob" autoComplete="bday"
              value={formData.dob} onChange={handleChange} />

            <input id="signup-gender" name="gender" autoComplete="sex" placeholder="Gender"
              value={formData.gender} onChange={handleChange} />

            <input id="signup-highestQual" name="highestQual" autoComplete="off" placeholder="Highest Qualification"
              value={formData.highestQual} onChange={handleChange} />

            <input id="signup-institution" name="institution" autoComplete="organization" placeholder="Institution"
              value={formData.institution} onChange={handleChange} />

            <input type="number" id="signup-passingYear" name="passingYear" autoComplete="off"
              placeholder="Passing Year"
              value={formData.passingYear}
              onChange={handleChange} />

            <input id="signup-specialization" name="specialization" autoComplete="off" placeholder="Specialization"
              value={formData.specialization} onChange={handleChange} />

            <input id="signup-emplymntStatus" name="emplymntStatus" autoComplete="off" placeholder="Employment Status"
              value={formData.emplymntStatus} onChange={handleChange} />

            <input id="signup-skills" name="skills" autoComplete="off" placeholder="Skills"
              value={formData.skills} onChange={handleChange} />

            <input id="signup-idProofType" name="idProofType" autoComplete="off" placeholder="ID Proof Type"
              value={formData.idProofType} onChange={handleChange} />

            <input id="signup-idProofNum" name="idProofNum" autoComplete="off" placeholder="ID Proof Number"
              value={formData.idProofNum} onChange={handleChange} />

            <input id="signup-fullAddress" name="fullAddress" autoComplete="street-address" placeholder="Full Address"
              value={formData.fullAddress} onChange={handleChange} />

            <input id="signup-city" name="city" autoComplete="address-level2" placeholder="City"
              value={formData.city} onChange={handleChange} />

            <input id="signup-state" name="state" autoComplete="address-level1" placeholder="State"
              value={formData.state} onChange={handleChange} />

            <input type="number" id="signup-pincode" name="pincode" autoComplete="postal-code"
              placeholder="Pincode"
              value={formData.pincode}
              onChange={handleChange} />

            <input id="signup-country" name="country" autoComplete="country-name" placeholder="Country"
              value={formData.country} onChange={handleChange} />

            <input type="password" id="signup-password" name="password" autoComplete="new-password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange} required />

            <input type="password" id="signup-confirmPassword" name="confirmPassword" autoComplete="new-password"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange} required />

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Account"}
            </button>

            {submitMessage && (
              <p className="submit-message">{submitMessage}</p>
            )}

          </form>

          <p>
            Already have an account? <Link to="/login">Login</Link>
          </p>

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SignupPage;
