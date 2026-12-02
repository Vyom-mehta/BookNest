"use client";

import React, { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  Pencil,
  Save,
  X,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import Navbar from "@/Components/Navbar/Navbar";
import toast from "react-hot-toast";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

interface User {
  _id: string;
  full_name: string;
  email: string;
  dob: string | null;
  phone: number | string;
  role: string;
}

const API_URL = "http://localhost:5000/user/profile";

const inputClass =
  "w-full bg-[#F6F1E9] border border-[#4F200D]/15 rounded-xl px-4 py-3 text-[#4F200D] focus:outline-none focus:ring-2 focus:ring-[#FFD93D]";

const UserProfilePage: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [editedUser, setEditedUser] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();

  // Fetch the authenticated user's profile
  useEffect(() => {
    const getProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Please log in to view your profile.");
          return;
        }

        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to fetch profile.");
        }

        setUser(data);
        setEditedUser(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    getProfile();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setEditedUser((prev) => (prev ? { ...prev, [name]: value } : prev));
  };

  // Save changes to MongoDB
  const handleSave = async () => {
    if (!editedUser) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(API_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          full_name: editedUser.full_name,
          email: editedUser.email,
          dob: editedUser.dob || "",
          phone: editedUser.phone,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update profile.");
      }

      // API returns { message, user }
      setUser(data.user);
      setEditedUser(data.user);
      setIsEditing(false);
      // setSuccess(data.message || "Profile updated successfully.");
      toast.success("Profile updated successfully.");
    } catch (err) {
      // setError(err instanceof Error ? err.message : "Something went wrong.");
      toast.error("Failed To Update Profile");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditedUser(user);
    setIsEditing(false);
    setError("");
    setSuccess("");
  };

  const formatDate = (date: string | null | undefined) => {
    if (!date) return "";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "";

    return parsed.toISOString().split("T")[0];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F1E9]">
        <Navbar />
        <div className="flex justify-center items-center py-32 text-[#4F200D]">
          <LoaderCircle className="animate-spin w-7 h-7 mr-3" />
          Loading your profile...
        </div>
      </div>
    );
  }

  if (!user || !editedUser) {
    return (
      <div className="min-h-screen bg-[#F6F1E9]">
        <Navbar />
        <div className="max-w-xl mx-auto px-4 py-20 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-[#4F200D]">
            Unable to load profile
          </h1>
          <p className="text-[#4F200D]/70 mt-3">{error}</p>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    const token = localStorage.getItem("token");

    try {
      if (token) {
        await fetch("http://localhost:5000/user/logout", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }
    } catch (error) {
      console.error("Logout request failed:", error);
      toast.error("Logout request failed");
    } finally {
      // Always clear local authentication, even if the API fails.
      localStorage.removeItem("token");

      toast.success("Logged out successfully.");
      router.replace("/Login");
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F1E9]">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-4">
            <UserRound className="w-10 h-10 text-[#FFD93D]" />
            <h1 className="text-4xl sm:text-5xl font-bold text-[#4F200D]">
              My Profile
            </h1>
          </div>
          <p className="text-[#4F200D]/70 text-lg">
            Manage your account and personal information
          </p>
        </div>

        <div className="bg-white/60 backdrop-blur-xl border border-[#4F200D]/10 rounded-3xl shadow-xl overflow-hidden">
          {/* Golden banner */}
          <div className="h-36 bg-gradient-to-r from-[#FFD93D] via-[#FFE777] to-[#FFD93D]" />

          <div className="px-6 sm:px-10 pb-8">
            {/* Profile header */}
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 -mt-12 mb-8">
              <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5">
                <div className="w-28 h-28 rounded-2xl border-4 border-[#F6F1E9] bg-[#4F200D] flex items-center justify-center shadow-lg">
                  <UserRound className="w-14 h-14 text-[#FFD93D]" />
                </div>

                <div className="text-center sm:text-left pb-1">
                  {isEditing ? (
                    <input
                      name="full_name"
                      value={editedUser.full_name}
                      onChange={handleInputChange}
                      placeholder="Full name"
                      className={`${inputClass} text-xl font-bold mb-2`}
                    />
                  ) : (
                    <h2 className="text-3xl font-bold text-[#4F200D]">
                      {user.full_name}
                    </h2>
                  )}

                  <span className="inline-block mt-2 px-3 py-1 bg-[#FFD93D]/40 text-[#4F200D] rounded-full text-sm font-medium capitalize">
                    {user.role}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center sm:items-end  gap-5">
                {!isEditing && (
                  <button
                    onClick={() => {
                      setEditedUser({ ...user });
                      setIsEditing(true);
                      setError("");
                      setSuccess("");
                    }}
                    className="flex items-center justify-center gap-2 px-5 py-3 bg-[#FFD93D] text-[#4F200D] rounded-xl font-semibold hover:bg-[#FFD93D]/80 transition cursor-pointer shadow-md"
                  >
                    <Pencil className="w-4 h-4" />
                    Edit Profile
                  </button>
                )}

                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 px-5 py-3 bg-[#4F200D] text-white rounded-xl font-semibold hover:bg-[#4F200D]/90 transition shadow-md cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </div>

            {/* Feedback */}
            {/* {error && (
              <div
                role="alert"
                className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700"
              >
                {error}
              </div>
            )} */}
            {/* 
            {success && (
              <div
                role="status"
                className="mb-5 p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 flex items-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5" />
                {success}
              </div>
            )} */}

            {/* Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Email */}
              <div className="bg-white/70 border border-[#4F200D]/10 rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2.5 bg-[#FFD93D]/30 rounded-xl">
                    <Mail className="w-5 h-5 text-[#4F200D]" />
                  </div>
                  <h3 className="font-semibold text-[#4F200D]">
                    Email Address
                  </h3>
                </div>

                {isEditing ? (
                  <input
                    name="email"
                    type="email"
                    required
                    value={editedUser.email}
                    onChange={handleInputChange}
                    className={inputClass}
                  />
                ) : (
                  <p className="text-[#4F200D]/75 break-all">{user.email}</p>
                )}
              </div>

              {/* Phone */}
              <div className="bg-white/70 border border-[#4F200D]/10 rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2.5 bg-[#FFD93D]/30 rounded-xl">
                    <Phone className="w-5 h-5 text-[#4F200D]" />
                  </div>
                  <h3 className="font-semibold text-[#4F200D]">Phone Number</h3>
                </div>

                {isEditing ? (
                  <input
                    name="phone"
                    type="tel"
                    required
                    value={editedUser.phone}
                    onChange={handleInputChange}
                    className={inputClass}
                  />
                ) : (
                  <p className="text-[#4F200D]/75">
                    {user.phone || "Not provided"}
                  </p>
                )}
              </div>

              {/* Date of birth */}
              <div className="md:col-span-2 bg-white/70 border border-[#4F200D]/10 rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2.5 bg-[#FFD93D]/30 rounded-xl">
                    <CalendarDays className="w-5 h-5 text-[#4F200D]" />
                  </div>
                  <h3 className="font-semibold text-[#4F200D]">
                    Date of Birth
                  </h3>
                </div>

                {isEditing ? (
                  <input
                    name="dob"
                    type="date"
                    value={formatDate(editedUser.dob)}
                    onChange={handleInputChange}
                    className={inputClass}
                  />
                ) : (
                  <p className="text-[#4F200D]/75">
                    {user.dob
                      ? new Date(user.dob).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                          timeZone: "UTC",
                        })
                      : "Not provided"}
                  </p>
                )}
              </div>
            </div>

            {/* Save / Cancel */}
            {isEditing && (
              <div className="flex flex-col sm:flex-row gap-4 mt-8 pt-6 border-t border-[#4F200D]/10">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-[#FFD93D] text-[#4F200D] rounded-xl font-semibold shadow-md hover:bg-[#FFD93D]/80 disabled:opacity-60 transition"
                >
                  {saving ? (
                    <LoaderCircle className="w-5 h-5 animate-spin" />
                  ) : (
                    <Save className="w-5 h-5" />
                  )}
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  onClick={handleCancel}
                  disabled={saving}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-[#4F200D]/10 text-[#4F200D] rounded-xl font-semibold hover:bg-[#4F200D]/20 disabled:opacity-60 transition"
                >
                  <X className="w-5 h-5" />
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default UserProfilePage;
