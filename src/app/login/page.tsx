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
                    <button className="font-bold">Submit</button>
                </form>
                <button className="mt-10">Don't have an account?</button>
            </div>
        </main>
    );
}