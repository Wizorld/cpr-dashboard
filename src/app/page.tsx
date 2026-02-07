import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, BookOpen, Download, ShieldCheck, LogOut, User } from "lucide-react";
import { auth, signOut } from "@/auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  if (session.user?.role === "ADMIN") {
    redirect("/admin");
  }

  return (
    <main className="min-h-screen bg-neutral-50 flex flex-col items-center p-4 pb-12 sm:p-8">
      {/* ROLE DEBUG - REMOVE LATER */}
      <div className="w-full max-w-md p-2 mb-4 bg-yellow-100 border border-yellow-400 rounded text-xs font-mono text-center">
        DEBUG: Role in Session is &ldquo;{session.user?.role}&rdquo;
      </div>

      {/* Branded Header */}
      <header className="w-full max-w-md flex flex-col items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-neutral-100">
        <div className="w-16 h-16 bg-sha-red rounded-full flex items-center justify-center mb-4 shadow-lg shadow-sha-red/20">
          <Heart className="text-white w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-neutral-900 text-center">CPR-PWA</h1>
        <p className="text-neutral-500 text-sm text-center">Saudi Heart Association Guidelines</p>
        <div className="flex gap-2 mt-4">
          <Badge variant="outline" className="text-sha-green border-sha-green/30 bg-sha-green/5">
            <ShieldCheck className="w-3 h-3 mr-1" /> Verified
          </Badge>
          <Badge variant="outline" className="text-sha-red border-sha-red/30 bg-sha-red/5">
            Official
          </Badge>
        </div>
      </header>

      {/* User Info & Actions Container */}
      <div className="w-full max-w-md space-y-4">
        <Card className="border-none shadow-md overflow-hidden bg-white">
          <CardHeader className="flex flex-row items-center gap-4 pb-4">
            <div className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center">
              <User className="text-neutral-400 w-6 h-6" />
            </div>
            <div className="space-y-1">
              <CardTitle className="text-lg">{session.user?.name || "Trainee"}</CardTitle>
              <CardDescription>{session.user?.email}</CardDescription>
            </div>
            <Badge className="ml-auto bg-neutral-900 capitalize">{session.user?.role.toLowerCase()}</Badge>
          </CardHeader>
          <CardFooter className="pt-0">
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
              className="w-full"
            >
              <Button variant="ghost" className="w-full text-neutral-500 hover:text-sha-red hover:bg-sha-red/5 mt-2">
                <LogOut className="w-4 h-4 mr-2" /> Sign Out
              </Button>
            </form>
          </CardFooter>
        </Card>

        {/* Trainee Info */}
        {session.user?.role === "TRAINEE" && (
          <Card className="border-none shadow-md overflow-hidden bg-white">
            <div className="h-2 bg-neutral-900 w-full" />
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-neutral-900" />
                VR Training Access
              </CardTitle>
              <CardDescription>
                Your activation tokens are managed by your administrator.
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        {/* Admin Panel Link */}
        {session.user?.role === "ADMIN" && (
          <Card className="border-none shadow-md overflow-hidden group hover:shadow-lg transition-all duration-300">
            <div className="h-2 bg-sha-red w-full" />
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-sha-red" />
                Admin Panel
              </CardTitle>
              <CardDescription>
                Manage devices, trainees, subscriptions, and activation tokens.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full bg-sha-red hover:bg-sha-red-dark transition-colors">
                <a href="/admin">Open Admin Panel</a>
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Instructor Dashboard Link */}
        {(session.user?.role === "ADMIN" || session.user?.role === "INSTRUCTOR") && (
          <Card className="border-none shadow-md overflow-hidden group hover:shadow-lg transition-all duration-300">
            <div className="h-2 bg-sha-green w-full" />
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-sha-green" />
                Instructor Panel
              </CardTitle>
              <CardDescription>
                Access real-time telemetry and control VR simulations.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full bg-sha-green hover:bg-sha-green-dark transition-colors">
                <a href="/instructor">Open Dashboard</a>
              </Button>
            </CardContent>
          </Card>
        )}

        <Card className="border-none shadow-md overflow-hidden group hover:shadow-lg transition-all duration-300">
          <div className="h-2 bg-sha-red w-full" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-sha-red" />
              Guidelines
            </CardTitle>
            <CardDescription>
              Access the official SHA CPR guidelines anywhere, even offline.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full bg-sha-red hover:bg-sha-red-dark transition-colors">
              Open Guidelines
            </Button>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md overflow-hidden group hover:shadow-lg transition-all duration-300">
          <div className="h-2 bg-sha-green w-full" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="w-5 h-5 text-sha-green" />
              Offline Access
            </CardTitle>
            <CardDescription>
              Download the guidelines PDF to your device for emergency use.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full border-sha-green text-sha-green hover:bg-sha-green/5">
              Cache PDF
            </Button>
          </CardContent>
        </Card>

        <div className="pt-4 text-center">
          <p className="text-xs text-neutral-400">
            &copy; 2026 Saudi Heart Association. All rights reserved.
          </p>
        </div>
      </div>
    </main>
  );
}
