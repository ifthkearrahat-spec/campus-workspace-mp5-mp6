import { Outlet } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { isFirebaseConfigured } from "@/firebase";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import pkg from "../../package.json";

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        {!isFirebaseConfigured && (
          <Alert variant="destructive" className="mb-6">
            <AlertTitle>Firebase configuration missing</AlertTitle>
            <AlertDescription>
              Add your Firebase environment variables to a local .env file based on .env.example before testing authentication and cloud notes.
            </AlertDescription>
          </Alert>
        )}
        <Outlet />
      </main>
      <footer className="border-t bg-white py-4 text-center text-xs text-slate-500">
        Campus Workspace v{pkg.version} - CSE-2340 Software Development I
      </footer>
    </div>
  );
}
