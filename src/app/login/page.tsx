"use client";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useState } from 'react';
import Link from "next/link";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const router = useRouter();

    async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const lowerCaseEmail = email.trim().toLowerCase();
    if(!lowerCaseEmail.endsWith("@u.nus.edu")) {
        alert("Please use your NUS email ending with @u.nus.edu to log in.");
        return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
        email: lowerCaseEmail,
        password,
    });    

    if (error) {
        alert(error.message);
        return;
    }
    alert("Login successful!");
    console.log(data);
    router.push("/dashboard");
    }


    return (
        <main className="p-8">
            <div /*className="bg-[#800080] p-2"*/>
                <h1 className="text-3xl font-bold">Log in to your NUSBuddy account!</h1>

                <form onSubmit = {handleLogin} className="mt-8 mb-2 space-y-2 bg-[#222021] p-3 rounded max-w-1/3">
                    <div>
                        <input 
                            type="email" 
                            placeholder="Your NUS email" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div>
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            />
                    </div>
                    <button>Submit</button>
                </form>
                <Link className="font-bold" href="/register">
                    Not yet an user?
                </Link>
            </div>
        </main>
    );
}