"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const nusMajors = [ //all majors offered at NUS for the select options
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
  "Other"
];


export default function ProfilePage() {
  return (
    <main className="p-8">
      <h1>Set up your profile</h1>

      <form className="space-y-4">
        <input type="text" placeholder="Name" />

        <input type="text" placeholder="Major" />

        <select className="block bg-white text-black">
          <option>Year 1</option>
          <option>Year 2</option>
          <option>Year 3</option>
          <option>Year 4</option>
          <option>Year 5</option>
        </select>

        <select className="block bg-white text-black">
          <option>Local student</option>
          <option>International student</option>
          <option>Exchange student</option>
        </select>

        <input type="text" placeholder="Interests" />

        <textarea placeholder="Short bio" />

        <button type="submit">Save Profile</button>
      </form>
    </main>
  );
}