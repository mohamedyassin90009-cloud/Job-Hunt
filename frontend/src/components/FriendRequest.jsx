import { useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "../api/axios";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

const FriendRequest = ({ request }) => {
  const queryClient = useQueryClient();

  const sender = request?.sender || {};
  const avatar = sender.profilePicture || "/avatar.png";
  const id = request._id;

  // ACCEPT mutation
  const acceptMutation = useMutation({
    mutationFn: () => axiosInstance.put(`/connections/accept/${id}`),
    onSuccess: () => {
      toast.success("Connection request accepted");
      queryClient.invalidateQueries({ queryKey: ["connectionRequests"] });
      queryClient.invalidateQueries({ queryKey: ["connections"] });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.error || "Something went wrong");
    },
  });

  // REJECT mutation
  const rejectMutation = useMutation({
    mutationFn: () => axiosInstance.put(`/connections/reject/${id}`),
    onSuccess: () => {
      toast.success("Connection request rejected");
      queryClient.invalidateQueries({ queryKey: ["connectionRequests"] });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.error || "Something went wrong");
    },
  });

  const isLoading = acceptMutation.isPending || rejectMutation.isPending;

  return (
    <div className="bg-white rounded-lg shadow p-4 flex items-center justify-between transition-all hover:shadow-md">
      <div className="flex items-center gap-4">
        <Link to={`/profile/${sender.username}`}>
          <img
            src={avatar}
            alt={sender.name}
            className="w-16 h-16 rounded-full object-cover"
            loading="lazy"
          />
        </Link>

        <div>
          <Link
            to={`/profile/${sender.username}`}
            className="font-semibold text-lg"
          >
            {sender.name}
          </Link>
          {sender.headline && (
            <p className="text-gray-600">{sender.headline}</p>
          )}
        </div>
      </div>

      <div className="space-x-2">
        <button
          className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition-colors"
          disabled={isLoading}
          onClick={() => acceptMutation.mutate()}
        >
          {acceptMutation.isPending ? "Accepting..." : "Accept"}
        </button>

        <button
          className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors"
          disabled={isLoading}
          onClick={() => rejectMutation.mutate()}
        >
          {rejectMutation.isPending ? "Rejecting..." : "Reject"}
        </button>
      </div>
    </div>
  );
};

export default FriendRequest;
