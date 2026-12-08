
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

export default function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#f8faff]">
      <Navbar />

      <div className="mx-auto flex max-w-[1440px]">
        <Sidebar />

        <main className="min-w-0 flex-1 px-3 pb-24 pt-5 sm:px-5 sm:pt-7 md:px-7 md:pb-10 lg:px-9">
          <div className="mx-auto w-full max-w-6xl">
            {children || <Outlet />}
          </div>
        </main>
      </div>
    </div>
  );
}
