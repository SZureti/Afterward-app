import { Outlet } from "react-router-dom";
import AppHeader from "./AppHeader";

// Frame shared by every signed-in page
export default function Layout() {
  return (
    <div className="bg-paper min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-6xl p-6">
        <Outlet />
      </main>
    </div>
  );
}
