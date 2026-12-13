
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getProfile, updateProfile, logoutUser } from "../auth";

export default function Profile() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState({
        username: "",
        first_name: "",
        last_name: "",
        email: "",
    });

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadProfile() {
            try {
                const data = await getProfile();
                setProfile(data);
            } catch (err) {
                logoutUser();
                navigate("/login");
            } finally {
                setLoading(false);
            }
        }

        loadProfile();
    }, [navigate]);

    function handleChange(e) {
        setProfile({
            ...profile,
            [e.target.name]: e.target.value,
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage("");
        setError("");

        try {
            const updated = await updateProfile({
                first_name: profile.first_name,
                last_name: profile.last_name,
                email: profile.email,
            });

            setProfile(updated);
            setMessage("Profile updated successfully!");
        } catch (err) {
            setError(err.message);
        }
    }

    if (loading) return <p>Loading profile...</p>;

    return (
        <div className="auth-container">
            <form className="auth-card" onSubmit={handleSubmit}>
                <h1>Edit Profile</h1>
                <p>Manage your account information</p>

                {message && <p style={{ color: "green" }}>{message}</p>}
                {error && <p className="auth-error">{error}</p>}

                <label>Username</label>
                <input value={profile.username} disabled />

                <label>First Name</label>
                <input
                    name="first_name"
                    value={profile.first_name}
                    onChange={handleChange}
                />

                <label>Last Name</label>
                <input
                    name="last_name"
                    value={profile.last_name}
                    onChange={handleChange}
                />

                <label>Email</label>
                <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleChange}
                    required
                />

                <button type="submit">Save Changes</button>

                <Link to="/">Back to Dashboard</Link>
            </form>
        </div>
    );
}
