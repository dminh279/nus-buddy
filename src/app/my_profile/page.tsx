"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

const nusMajors = [
  "Accountancy",
  "Anthropology",
  "Applied Business Analytics",
  "Architecture",
  "Artificial Intelligence",
  "Biomedical Engineering",
  "Business Administration",
  "Business Analytics",
  "Business Artificial Intelligence Systems",
  "Business Economics",
  "Chemical Engineering",
  "Chemistry",
  "Chinese Languages and Cultures",
  "Chinese Studies (Bilingual)",
  "Civil Engineering",
  "Communications and New Media",
  "Computer Engineering",
  "Computer Science",
  "Data Science and Analytics",
  "Data Science and Economics",
  "Dentistry",
  "Economics",
  "Electrical Engineering",
  "Engineering Science",
  "English Language and Linguistics",
  "English Literature",
  "Environmental and Sustainability Engineering",
  "Environmental Studies",
  "Finance",
  "Food Science and Technology",
  "Geography",
  "Geospatial Intelligence",
  "Global Studies",
  "History",
  "Industrial Design",
  "Industrial and Systems Engineering",
  "Information Security",
  "Infrastructure and Project Management",
  "Innovation and Entrepreneurship",
  "Japanese Studies",
  "Landscape Architecture",
  "Law",
  "Leadership and Human Capital Management",
  "Life Sciences",
  "Malay Studies",
  "Marketing",
  "Materials Science and Engineering",
  "Mathematics",
  "Mechanical Engineering",
  "Medicine",
  "Music",
  "Nursing",
  "Operations and Supply Chain Management",
  "Pharmaceutical Science",
  "Pharmacy",
  "Philosophy",
  "Philosophy, Politics and Economics",
  "Physics",
  "Political Science",
  "Psychology",
  "Quantitative Finance",
  "Real Estate",
  "Robotics and Machine Intelligence",
  "Social Work",
  "Sociology",
  "South Asian Studies",
  "Southeast Asian Studies",
  "Statistics",
  "Theatre and Performance Studies",
  "Undeclared / Exploring",
  "Other",
];

type Profile = {
  id: string;
  user_id: string;
  name: string;
  major: string;
  year_of_study: string;
  student_type: string;
  interests: string | null;
  bio: string | null;
  gender: string;
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [major, setMajor] = useState("");
  const [yearOfStudy, setYearOfStudy] = useState("");
  const [studentType, setStudentType] = useState("");
  const [interests, setInterests] = useState("");
  const [bio, setBio] = useState("");
  const [gender, setGender] = useState("");

  function fillForm(profileData: Profile) {
    setMajor(profileData.major || "");
    setYearOfStudy(profileData.year_of_study || "");
    setStudentType(profileData.student_type || "");
    setInterests(profileData.interests || "");
    setBio(profileData.bio || "");
    setGender(profileData.gender || "");
  }

  async function loadProfile() {
    setLoading(true);

    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      alert("You must be logged in to view your profile.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select(
        "id, user_id, name, major, year_of_study, student_type, interests, bio, gender"
      )
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      alert(error.message);
      setLoading(false);
      return;
    }

    setProfile(data);

    if (data) {
      fillForm(data);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadProfile();
  }, []);

  async function handleSaveChanges(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setSaving(true);

    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      alert("You must be logged in to update your profile.");
      setSaving(false);
      return;
    }

    const { data, error } = await supabase
      .from("profiles")
      .update({
        major,
        year_of_study: yearOfStudy,
        student_type: studentType,
        interests,
        bio,
        gender,
      })
      .eq("user_id", user.id)
      .select(
        "id, user_id, name, major, year_of_study, student_type, interests, bio, gender"
      )
      .single();

    if (error) {
      alert(error.message);
      setSaving(false);
      return;
    }

    setProfile(data);
    fillForm(data);
    setIsEditing(false);
    setSaving(false);

    alert("Profile updated successfully.");
  }

  function handleCancelEdit() {
    if (profile) {
      fillForm(profile);
    }

    setIsEditing(false);
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-orange-50">
        <p className="text-2xl font-bold text-gray-900">
          Loading profile...
        </p>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="flex min-h-screen items-start justify-center bg-orange-50 px-6 pt-24 text-gray-900">
        <section className="w-full max-w-xl rounded-3xl bg-white p-7 text-center shadow-sm">
          <h1 className="text-4xl font-bold text-red-800 [font-family:var(--font-baloo-bhai-2)]">
            My Profile
          </h1>

          <h2 className="mt-6 text-2xl font-bold">
            Profile not found
          </h2>

          <p className="mt-2 text-gray-600">
            You have not created your profile yet.
          </p>

          <Link
            href="/my_profile"
            className="mt-6 inline-block rounded-full bg-red-800 px-6 py-3 font-bold text-white hover:bg-red-900"
          >
            Set Up Profile
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-start justify-center bg-orange-50 px-6 py-12 text-gray-900">
      <section className="w-full max-w-xl rounded-3xl bg-white p-7 shadow-sm">
        <h1 className="mb-5 text-center text-4xl font-bold text-red-800 [font-family:var(--font-baloo-bhai-2)]">
          My Profile
        </h1>

        {!isEditing ? (
          <>
            <div className="mb-6 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-100 text-3xl font-bold text-red-800">
                {profile.name.charAt(0).toUpperCase()}
              </div>

              <h2 className="mt-3 text-3xl font-bold">
                {profile.name}
              </h2>

              <p className="mt-1 text-gray-500">
                {profile.major}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ProfileField
                label="Major"
                value={profile.major}
              />

              <ProfileField
                label="Gender"
                value={profile.gender}
              />

              <ProfileField
                label="Year of Study"
                value={profile.year_of_study}
              />

              <ProfileField
                label="Student Type"
                value={profile.student_type}
              />

              <div className="sm:col-span-2">
                <ProfileField
                  label="Interests"
                  value={profile.interests}
                />
              </div>

              <div className="sm:col-span-2">
                <ProfileField
                  label="Bio"
                  value={profile.bio}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="mt-6 w-full rounded-full bg-red-800 px-6 py-3 font-bold text-white hover:bg-red-900"
            >
              Edit Profile
            </button>

            <Link
              href="/dashboard"
              className="mt-3 block w-full rounded-full border border-red-800 px-6 py-3 text-center font-bold text-red-800 hover:bg-red-50"
            >
              Return to Dashboard
            </Link>
          </>
        ) : (
          <form
            onSubmit={handleSaveChanges}
            className="space-y-4"
          >
            <div>
              <label className="mb-1 block text-sm font-bold text-red-800">
                Name
              </label>

              <input
                type="text"
                value={profile.name}
                disabled
                className="w-full cursor-not-allowed rounded-2xl border border-gray-300 bg-gray-100 px-4 py-3 text-gray-500"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-bold text-red-800">
                  Major
                </label>

                <select
                  value={major}
                  onChange={(event) =>
                    setMajor(event.target.value)
                  }
                  required
                  className="w-full rounded-2xl border border-black bg-white px-4 py-3 outline-none focus:border-red-800"
                >
                  <option value="">Select your major</option>

                  {nusMajors.map((majorOption) => (
                    <option
                      key={majorOption}
                      value={majorOption}
                    >
                      {majorOption}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-bold text-red-800">
                  Gender
                </label>

                <select
                  value={gender}
                  onChange={(event) =>
                    setGender(event.target.value)
                  }
                  required
                  className="w-full rounded-2xl border border-black bg-white px-4 py-3 outline-none focus:border-red-800"
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Prefer not to say">
                    Prefer not to say
                  </option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-bold text-red-800">
                  Year of Study
                </label>

                <select
                  value={yearOfStudy}
                  onChange={(event) =>
                    setYearOfStudy(event.target.value)
                  }
                  required
                  className="w-full rounded-2xl border border-black bg-white px-4 py-3 outline-none focus:border-red-800"
                >
                  <option value="">Select year</option>
                  <option value="Year 1">Year 1</option>
                  <option value="Year 2">Year 2</option>
                  <option value="Year 3">Year 3</option>
                  <option value="Year 4">Year 4</option>
                  <option value="Year 5">Year 5</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-bold text-red-800">
                  Student Type
                </label>

                <select
                  value={studentType}
                  onChange={(event) =>
                    setStudentType(event.target.value)
                  }
                  required
                  className="w-full rounded-2xl border border-black bg-white px-4 py-3 outline-none focus:border-red-800"
                >
                  <option value="">
                    Select student type
                  </option>
                  <option value="Local">
                    Local student
                  </option>
                  <option value="International student">
                    International student
                  </option>
                  <option value="Exchange">
                    Exchange student
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-bold text-red-800">
                Interests
              </label>

              <input
                type="text"
                value={interests}
                onChange={(event) =>
                  setInterests(event.target.value)
                }
                placeholder="Interests"
                className="w-full rounded-2xl border border-black px-4 py-3 outline-none focus:border-red-800"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-bold text-red-800">
                Bio
              </label>

              <textarea
                value={bio}
                onChange={(event) =>
                  setBio(event.target.value)
                }
                placeholder="Short bio"
                className="min-h-28 w-full rounded-2xl border border-black px-4 py-3 outline-none focus:border-red-800"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full bg-red-800 px-6 py-3 font-bold text-white hover:bg-red-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={saving}
              className="w-full rounded-full border border-red-800 px-6 py-3 font-bold text-red-800 hover:bg-red-50 disabled:opacity-60"
            >
              Cancel
            </button>
          </form>
        )}
      </section>
    </main>
  );
}

function ProfileField({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  return (
    <div className="h-full rounded-2xl bg-orange-50 px-4 py-3">
      <p className="text-xs font-bold uppercase tracking-wide text-red-800">
        {label}
      </p>

      <p className="mt-1 text-sm leading-6 text-gray-800">
        {value?.trim() || "Not provided"}
      </p>
    </div>
  );
}