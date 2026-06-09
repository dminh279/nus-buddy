"use client";
import { supabase } from "@/lib/supabase";
import { useState } from 'react';
import Link from "next/link";

export default function RegisterPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    //alert("submit reached");

    const lowerCaseEmail = email.trim().toLowerCase(); //standardizing email input to lowercase & removing whitespace
    if(!lowerCaseEmail.endsWith("@u.nus.edu")) {
        alert("Please use your NUS email to register.");
        return;
    }

    const { data, error } = await supabase.auth.signUp({
        email : lowerCaseEmail,
        password,
    });    

    if (error) {
        alert(error.message);
        return;
    }
    alert("If this email is not registered, a confirmation email will be sent to your email. Otherwise, please proceed to log in.");
    console.log(data);
    }

    return (
        <main className="min-h-screen bg-orange-50 p-8 text-gray-900 flex justify-center pt-32">
            <div className="w-full max-w-md">
                <form onSubmit={handleRegister} className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
                    <h1 className="text-center text-4xl font-bold text-red-800 [font-family:var(--font-baloo-bhai-2)]" /* simple registration form */>Create your account!</h1 >
                    
                    <div>
                        <input
                            type = "email"
                            placeholder = "Your NUS email"
                            value = {email}
                            onChange={(event) => setEmail(event.target.value)}
                            className="w-full rounded-2xl border border-black px-4 py-3 outline-none focus:border-red-800"
                        />
                    </div>
                    <div>
                        <input
                            type = "password"
                            placeholder="Password"
                            value = {password}
                            onChange = {(event) => setPassword(event.target.value)}
                            className="w-full rounded-2xl border border-black px-4 py-3 outline-none focus:border-red-800"
                        />
                    </div>
                    <button type="submit" className="w-full rounded-full bg-red-800 px-6 py-3 font-bold text-white hover:bg-red-900">
                        Register
                    </button>

                    <p className="text-center text-sm font-semibold text-gray-500">
                        Already have an account?{" "}
                        <Link className="font-bold text-red-800 hover:underline" href="/login">
                            Log in
                        </Link>
                    </p>
                </form>
            </div>
        </main>
    )    
}