"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const nusMajors = [
  //all majors offered at NUS for the select options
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

export default function ProfilePage() {
  const [name, setName] = useState("");
  const [major, setMajor] = useState("");
  const [yearOfStudy, setYearOfStudy] = useState("");
  const [studentType, setStudentType] = useState("");
  const [interests, setInterests] = useState("");
  const [bio, setBio] = useState("");
  const [gender, setGender] = useState("");

  const router = useRouter();

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const getUser = await supabase.auth.getUser();
    const user = getUser.data.user;
    const userError = getUser.error;

    if (userError || user == null) {
      alert("You must be logged in to set up a profile.");
      return;
    }

    const result = await supabase.from("profiles").upsert(
      {
        user_id: user.id,
        name: name,
        major: major,
        year_of_study: yearOfStudy,
        student_type: studentType,
        interests: interests,
        bio: bio,
        gender: gender,
      },
      {
        onConflict: "user_id",
      }
    );
    const error = result.error;

    if (error) {
      alert(error.message);
      return;
    }

    alert("Profile updated successfully~");
    router.push("/dashboard");
  }

  return (
    <main className="min-h-screen bg-orange-50 p-50 text-gray-900 flex justify-center pt-32">
      <form
        onSubmit={handleSaveProfile}
        className="space-y-5 rounded-3xl bg-white p-7 shadow-sm"
      >
        <h1 className="text-center text-4xl font-bold mb-6 text-red-800 [font-family:var(--font-baloo-bhai-2)]">
          Set up your profile
        </h1>
        <div>
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            className="w-full rounded-2xl border border-black px-4 py-3 outline-none focus:border-red-800"
          />
        </div>
        <select
          value={major}
          onChange={(event) => setMajor(event.target.value)} //mapping each major in the array to an option in the selection
          required
          className="block w-full rounded-2xl border border-black bg-white px-4 py-3 text-gray-900 outline-none focus:border-red-800"
        >
          <option value="">What&apos;s your major?</option>
          {nusMajors.map((major) => (
            <option key={major} value={major}>
              {major}
            </option>
          ))}
        </select>

        <select
          value={gender}
          onChange={(event) => setGender(event.target.value)}
          required
          className="block w-full rounded-2xl border border-black bg-white px-4 py-3 text-gray-900 outline-none focus:border-red-800"
        >
          <option value="">What&apos;s your gender?</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Prefer not to say">Prefer not to say</option>
          <option value="Other">Other</option>
        </select>

        <select
          value={yearOfStudy}
          onChange={(event) => setYearOfStudy(event.target.value)}
          required
          className="block w-full rounded-2xl border border-black bg-white px-4 py-3 text-gray-900 outline-none focus:border-red-800"
        >
          <option value="">Current year of study?</option>
          <option value="Year 1">Year 1</option>
          <option value="Year 2">Year 2</option>
          <option value="Year 3">Year 3</option>
          <option value="Year 4">Year 4</option>
          <option value="Year 5">Year 5</option>
        </select>

        <select
          value={studentType}
          onChange={(event) => setStudentType(event.target.value)}
          required
          className="block w-full rounded-2xl border border-black bg-white px-4 py-3 text-gray-900 outline-none focus:border-red-800"
        >
          <option value="">What type of student are you?</option>
          <option value="Local">Local student</option>
          <option value="International student">International student</option>
          <option value="Exchange">Exchange student</option>
        </select>

        <input
          className="w-full rounded-2xl border border-black px-4 py-3 outline-none focus:border-red-800"
          type="text"
          placeholder="Interests"
          value={interests}
          onChange={(event) => setInterests(event.target.value)}
        />

        <textarea
          className="block min-h-32 w-full rounded-2xl border border-black px-4 py-3 outline-none focus:border-red-800"
          placeholder="Short bio"
          value={bio}
          onChange={(event) => setBio(event.target.value)}
        />

        <button
          type="submit"
          className="w-full rounded-full bg-red-800 px-6 py-3 font-bold text-white hover:bg-red-900"
        >
          Save Profile
        </button>
      </form>
    </main>
  );
}
