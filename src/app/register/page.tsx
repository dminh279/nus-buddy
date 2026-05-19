"use client";
import { supabase } from "@/lib/supabase";
import { useState } from 'react';

export default function RegisterPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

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
    alert("Account created successfully! Please check your NUS email to verify your account.");
    console.log(data);
    }

    return (
        <main className="p-8">
            <h1 className="text-3xl font-bold" /* simple registration form */>Create your NUSBuddy account!</h1 >
            <form onSubmit={handleRegister} className="mt-8 mb-2 space-y-2 bg-[#222021] p-3 rounded max-w-1/3">
                <div>
                    <input
                        type = "email"
                        placeholder = "Your NUS email"
                        value = {email}
                        onChange={(event) => setEmail(event.target.value)}
                    />
                </div>
                <div>
                    <input
                        type = "password"
                        placeholder="Password"
                        value = {password}
                        onChange = {(event) => setPassword(event.target.value)}
                    />
                </div>
                <button>
                    Register
                </button>
            </form>
        </main>
    )    
}