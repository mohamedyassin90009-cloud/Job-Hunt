import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "../../api/axios";
import { Link } from "react-router-dom";
import { Bell, Home, LogOut, User, Users } from "lucide-react";
import toast from "react-hot-toast";

const Navbar = () => {
  const queryClient = useQueryClient();

  // Auth User Query
  const { data: authUser } = useQuery({ queryKey: ["authUser"] });

  const isLoggedIn = !!authUser;

  // Notifications Query
  const { data: notifications } = useQuery({
    queryKey: ["notifications"],
    queryFn: () =>
      axiosInstance.get("/notifications").then((res) => res.data.notifications),
    enabled: isLoggedIn,
  });

  // Requests Query
  const { data: connectionRequests } = useQuery({
    queryKey: ["connectionRequests"],
    queryFn: () =>
      axiosInstance
        .get("/connections/requests")
        .then((res) => res.data.requests),
    enabled: isLoggedIn,
  });

  const unreadNotifications = notifications?.filter((n) => !n.read).length || 0;
  const pendingRequests = connectionRequests?.length || 0;

  // Logout Mutation
  const { mutate: logout } = useMutation({
    mutationFn: () => axiosInstance.post("/auth/logout"),
    onSuccess: () => {
      toast.success("Logout successfully!");
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
    },
  });

  console.log("notifications:", notifications);
  console.log("connection:", connectionRequests);

  return (
    <nav className="bg-secondary shadow-md sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center py-3">
          <div className="flex items-center space-x-4">
            <Link to="/">
              <img className="h-8 rounded" src="/logo.svg" alt="LinkedIn" />
            </Link>
          </div>
          <div className="flex items-center gap-2 md:gap-6">
            {isLoggedIn ? (
              <>
                <Link
                  to={"/"}
                  className="text-neutral flex flex-col items-center"
                >
                  <Home size={20} />
                  <span className="text-xs hidden md:block">Home</span>
                </Link>
                <Link
                  to="/network"
                  className="text-neutral flex flex-col items-center relative"
                >
                  <Users size={20} />
                  <span className="text-xs hidden md:block">My Network</span>
                  {pendingRequests > 0 && (
                    <span
                      className="absolute -top-1 -right-1 md:right-4 bg-blue-500 text-white text-xs
										rounded-full size-3 md:size-4 flex items-center justify-center"
                    >
                      {pendingRequests}
                    </span>
                  )}
                </Link>
                <Link
                  to="/notifications"
                  className="text-neutral flex flex-col items-center relative"
                >
                  <Bell size={20} />
                  <span className="text-xs hidden md:block">Notifications</span>
                  {unreadNotifications > 0 && (
                    <span
                      className="absolute -top-1 -right-1 md:right-4 bg-blue-500 text-white text-xs
										rounded-full size-3 md:size-4 flex items-center justify-center"
                    >
                      {unreadNotifications}
                    </span>
                  )}
                </Link>
                <Link
                  to={`/profile/${authUser.username}`}
                  className="text-neutral flex flex-col items-center"
                >
                  <User size={20} />
                  <span className="text-xs hidden md:block">Me</span>
                </Link>
                <button
                  className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-800"
                  onClick={() => logout()}
                >
                  <LogOut size={20} />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost">
                  Sign In
                </Link>
                <Link to="/signup" className="btn btn-primary">
                  Join now
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
export default Navbar;
