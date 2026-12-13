import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../auth";

export default function Register() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        username: "",
        email: "",
        first_name: "",
        last_name: "",
        password: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await registerUser(form);
            alert("Registration successful! Please log in.");
            navigate("/login");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-container">
            <form className="auth-card" onSubmit={handleSubmit}>
                <h1>Create Account</h1>
                <p>Join the AI Cybersecurity Framework</p>

                {error && <div className="auth-error">{error}</div>}

                <label>Username</label>
                <input
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                    required
                />

                <label>Email</label>
                <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <label>First Name</label>
                <input
                    name="first_name"
                    value={form.first_name}
                    onChange={handleChange}
                />

                <label>Last Name</label>
                <input
                    name="last_name"
                    value={form.last_name}
                    onChange={handleChange}
                />

                <label>Password (minimum 8 characters)</label>
                <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    minLength={8}
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Creating Account..." : "Register"}
                </button>

                <p>
                    Already have an account? <Link to="/login">Login</Link>
                </p>
            </form>
        </div>
    );
}