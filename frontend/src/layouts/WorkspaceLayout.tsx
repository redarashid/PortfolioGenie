import { useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { logoutAccount } from "../services/auth.service";
import Sidebar from "../components/Workspace/Sidebar";
import Topbar from "../components/Workspace/Topbar";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutAccount();
    navigate("/logout");
  };

  return (
    <div className="flex min-h-screen flex-col bg-white font-grotesk text-folio-ink">
      <Topbar
        onMenuClick={() => setMenuOpen(true)}
        onLogout={handleLogout}
      />

      <div className="flex flex-1">
        <Sidebar
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          onLogout={handleLogout}
        />
        <main className="flex min-w-0 flex-1 flex-col">{children}</main>
      </div>
    </div>
  );
}
