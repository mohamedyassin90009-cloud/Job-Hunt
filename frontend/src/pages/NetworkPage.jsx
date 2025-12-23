import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "../api/axios";
import Sidebar from "../components/Sidebar";
import { UserPlus } from "lucide-react";
import FriendRequest from "../components/FriendRequest";
import UserCard from "../components/UserCard";

const NetworkPage = () => {
  const { data: authUser } = useQuery({ queryKey: ["authUser"] });

  const { data: requestsRes } = useQuery({
    queryKey: ["connectionRequests"],
    queryFn: () => axiosInstance.get("/connections/requests"),
  });

  const { data: connectionsRes } = useQuery({
    queryKey: ["connections"],
    queryFn: () => axiosInstance.get("/connections"),
  });

  const requests = requestsRes?.data?.requests || [];
  const connections = connectionsRes?.data?.connections || [];

  console.log("requests from network", requests);
  console.log("connections from network", connections);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Sidebar */}
      <div className="col-span-1">
        <Sidebar user={authUser} />
      </div>

      {/* Main Content */}
      <div className="col-span-1 lg:col-span-3">
        <div className="bg-secondary rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold mb-6">My Network</h1>

          {/* Connection Requests */}
          {requests.length > 0 ? (
            <Section title="Connection Requests">
              <div className="space-y-4">
                {requests.map((req) => (
                  <FriendRequest key={req._id} request={req} />
                ))}
              </div>
            </Section>
          ) : (
            <EmptyRequestsMessage />
          )}

          {/* My Connections */}
          {connections.length > 0 && (
            <Section title="My Connections">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {connections.map((c) => (
                  <UserCard key={c._id} user={c} isConnection />
                ))}
              </div>
            </Section>
          )}
        </div>
      </div>
    </div>
  );
};

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-xl font-semibold mb-4">{title}</h2>
    {children}
  </div>
);

const EmptyRequestsMessage = () => (
  <div className="bg-white rounded-lg shadow p-6 text-center mb-8">
    <UserPlus size={48} className="mx-auto text-gray-400 mb-4" />
    <h3 className="text-xl font-semibold mb-2">No Connection Requests</h3>
    <p className="text-gray-600">
      You don’t have any pending connection requests at the moment.
    </p>
    <p className="text-gray-600 mt-2">
      Explore suggested connections below to expand your network!
    </p>
  </div>
);

export default NetworkPage;
