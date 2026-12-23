import { useAuth } from "@/auth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib";
import { LogOut } from "lucide-react";
import { Notifications } from "./Notifications";


export function Settings() {
  const { user, profile, signOut } = useAuth()

  return (
    <div className="p-4 space-y-6">
      <section>
        <div className="space-y-3 rounded-2xl border bg-card p-4 shadow-xs">
          <div className="flex flex-row items-center gap-4">
            <Avatar size="lg">
              <AvatarFallback>{getInitials(profile?.display_name)}</AvatarFallback>
            </Avatar>
            <div>
              <span className="mr-1 font-bold">{profile?.display_name}</span>
              <span className="text-muted-foreground">@{profile?.username}</span>
              {profile?.bio && <p>{profile?.bio}</p>}
            </div>
          </div>
        </div>
      </section>

      <Notifications />

      <section className="space-y-3">
        <div className="space-y-3 rounded-2xl border bg-card p-4 shadow-xs">
          {user?.email && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Signed in as</span>
              <span className="truncate font-medium">{user.email}</span>
            </div>
          )}

          <Button
            type="button"
            variant="destructive"
            onClick={signOut}
            className="h-11 w-full"
          >
            <p>Logout</p>
            <LogOut className="mr-2 h-4 w-4" />
          </Button>
        </div>
      </section>
    </div>
  )
}