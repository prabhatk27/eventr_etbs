import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { isAuthenticated, logout } from "../../lib/auth";

const ProfilePage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    date_of_birth: "",
    language_preference: "English",
  });

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/sign-in");
      return;
    }

    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5000/api/users/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data);
          setFormData({
            full_name: data.full_name || "",
            date_of_birth: data.date_of_birth || "",
            language_preference: data.language_preference || "English",
          });
        } else {
          console.error("Failed to fetch profile");
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleUpdate = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        "http://localhost:5000/api/users/complete-profile",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(formData),
        },
      );

      if (res.ok) {
        setUser({ ...user, ...formData });
        setIsEditing(false);
        alert("Profile updated successfully!");
      } else {
        alert("Failed to update profile.");
      }
    } catch (error) {
      console.error(error);
      alert("Error updating profile.");
    }
  };

  if (loading)
    return <div className="p-10 text-center">Loading profile...</div>;

  if (!user) return <div className="p-10 text-center">User not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-orange-500 h-32"></div>
        <div className="px-8 pb-8">
          <div className="relative -top-12 mb-4 flex justify-between items-end">
            <div className="w-24 h-24 bg-gray-300 rounded-full border-4 border-white flex items-center justify-center text-3xl font-bold text-white uppercase shadow-md">
              {user.full_name ? user.full_name[0] : "U"}
            </div>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="mb-8 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors"
              >
                Edit Profile
              </button>
            )}
          </div>

          <div className="flex justify-between items-start">
            <div className="w-full">
              {isEditing ? (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={formData.full_name}
                    onChange={(e) =>
                      setFormData({ ...formData, full_name: e.target.value })
                    }
                    className="w-full border rounded-lg p-2"
                  />
                </div>
              ) : (
                <h1 className="text-2xl font-bold text-gray-900">
                  {user.full_name || "User"}
                </h1>
              )}
              <p className="text-gray-500">{user.email}</p>
              <span className="inline-block mt-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                {user.role}
              </span>
            </div>
          </div>

          <div className="mt-8 border-t pt-8 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-xs uppercase text-gray-400 font-bold tracking-wider">
                  Phone
                </label>
                <p className="font-medium text-gray-700">{user.phone}</p>
              </div>
              <div>
                <label className="text-xs uppercase text-gray-400 font-bold tracking-wider">
                  Date of Birth
                </label>
                {isEditing ? (
                  <input
                    type="date"
                    value={formData.date_of_birth}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        date_of_birth: e.target.value,
                      })
                    }
                    className="w-full border rounded-lg p-2 mt-1"
                  />
                ) : (
                  <p className="font-medium text-gray-700">
                    {user.date_of_birth || "Not set"}
                  </p>
                )}
              </div>
              <div>
                <label className="text-xs uppercase text-gray-400 font-bold tracking-wider">
                  Language Preference
                </label>
                {isEditing ? (
                  <select
                    value={formData.language_preference}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        language_preference: e.target.value,
                      })
                    }
                    className="w-full border rounded-lg p-2 mt-1"
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Marathi">Marathi</option>
                  </select>
                ) : (
                  <p className="font-medium text-gray-700">
                    {user.language_preference || "Not set"}
                  </p>
                )}
              </div>
              <div>
                <label className="text-xs uppercase text-gray-400 font-bold tracking-wider">
                  WhatsApp Verified
                </label>
                <p
                  className={`font-medium ${user.whatsapp_verified ? "text-green-600" : "text-gray-500"}`}
                >
                  {user.whatsapp_verified ? "Yes" : "No"}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 flex gap-4">
            {isEditing ? (
              <>
                <button
                  onClick={handleUpdate}
                  className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors font-medium"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  logout();
                  navigate("/sign-in");
                }}
                className="px-6 py-2 border border-red-500 text-red-500 rounded-lg hover:bg-red-50 transition-colors font-medium"
              >
                Sign Out
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
