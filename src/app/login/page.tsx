import Link from "next/link";

export default function LoginPage() {
    return (
        <main className="p-8">
            <div /*className="bg-[#800080] p-2"*/>
                <h1 className="text-3xl font-bold">Log in to your NUSBuddy account</h1>

                <form className="mt-8 space-y-2 bg-[#222021] p-4 rounded max-w-1/3">
                    <div>
                        <input type="email" placeholder="Your NUS email"/>
                    </div>
                    <div>
                        <input type="password" placeholder="Password"/>
                    </div>
                    <button>Submit</button>
                </form>
                <Link className="mt-6 font-bold" href="/register">
                    Not yet an user?
                </Link>
            </div>
        </main>
    );
}