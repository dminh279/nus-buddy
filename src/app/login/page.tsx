"use client";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useState } from 'react';
import Link from "next/link";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const router = useRouter();

    //login logic
    async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const lowerCaseEmail = email.trim().toLowerCase(); //standardizing email input to lowercase & removing whitespace
    if(!lowerCaseEmail.endsWith("@u.nus.edu")) { //checks if email ends with u.nus.edu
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
    console.log(data);
    alert("Login successful!");
    const userId = data.user.id;

    //if profile has been setup->dashboard, otherwise redirect to profile setup
    const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

    if (profileError) {
        alert(profileError.message);
        return;
    }

    if (profile) { 
        router.push("/dashboard");
    } else {
        alert("Please set up your profile!");
        router.push("/profile");
    }
    }


    return (
        <main className="p-8">
            <div /*className="bg-[#800080] p-2"*/>
                <h1 className="text-3xl font-bold">Log in to your NUSBuddy account!</h1>

                <form onSubmit = {handleLogin} className="mt-8 mb-2 space-y-2 bg-[#222021] p-3 rounded max-w-1/3"/*login form*/>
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
                <Link className="font-bold" href="/register" /* redirects to registration if user does not have an account yet */> 
                    Not yet an user?
                </Link>
            </div>
        </main>
    );
}