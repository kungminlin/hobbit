import { useAuth } from "@/auth";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";


export function Settings() {
  const { user, signOut } = useAuth()

  return (
    <div className="p-4 space-y-6">

      {/* 3. Account & Sign Out Section */}
      <section className="space-y-3">
        <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Account
        </h2>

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
            <LogOut className="mr-2 h-4 w-4" />
          </Button>
        </div>
      </section>
    </div>
  )
}