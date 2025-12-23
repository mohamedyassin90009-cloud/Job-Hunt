import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "../api/axios";
import { toast } from "react-hot-toast";
import {
  ExternalLink,
  Eye,
  MessageSquare,
  ThumbsUp,
  Trash2,
  UserPlus,
} from "lucide-react";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { formatDistanceToNow } from "date-fns";

const ICON_MAP = {
  like: <ThumbsUp className="text-blue-500" />,
  comment: <MessageSquare className="text-green-500" />,
  connectionAccepted: <UserPlus className="text-purple-500" />,
};

const CONTENT_MAP = {
  like: (u) => (
    <span>
      <strong>{u.name}</strong> liked your post
    </span>
  ),

  comment: (u) => (
    <span>
      <Link to={`/profile/${u.username}`} className="font-bold">
        {u.name}
      </Link>{" "}
      commented on your post
    </span>
  ),

  connectionAccepted: (u) => (
    <span>
      <Link to={`/profile/${u.username}`} className="font-bold">
        {u.name}
      </Link>{" "}
      accepted your connection request
    </span>
  ),
};

const RelatedPost = ({ post }) => {
  if (!post) return null;

  return (
    <Link
      to={`/post/${post._id}`}
      className="mt-2 p-2 bg-gray-50 rounded-md flex items-center space-x-2 hover:bg-gray-100 transition-colors"
    >
      {post.image && (
        <img
          src={post.image.url}
          alt="Post preview"
          className="w-10 h-10 object-cover rounded"
        />
      )}

      <div className="flex-1 overflow-hidden">
        <p className="text-sm text-gray-600 truncate">{post.content}</p>
      </div>

      <ExternalLink size={14} className="text-gray-400" />
    </Link>
  );
};

const NotificationsPage = () => {
  const { data: authUser } = useQuery({ queryKey: ["authUser"] });

  const queryClient = useQueryClient();

  // Correct & clean data fetch:
  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const res = await axiosInstance.get("/notifications");
      return res.data.notifications; // backend correct structure
    },
  });

  // Mark as read
  const markAsRead = useMutation({
    mutationFn: (id) => axiosInstance.patch(`/notifications/${id}/read`),
    onSuccess: () => queryClient.invalidateQueries(["notifications"]),
  });

  // Delete
  const deleteNotification = useMutation({
    mutationFn: (id) => axiosInstance.delete(`/notifications/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(["notifications"]);
      toast.success("Notification deleted");
    },
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Sidebar */}
      <div className="col-span-1 lg:col-span-1">
        <Sidebar user={authUser} />
      </div>

      {/* Main Content */}
      <div className="col-span-1 lg:col-span-3">
        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold mb-6">Notifications</h1>

          {isLoading ? (
            <p>Loading notifications...</p>
          ) : notifications.length > 0 ? (
            <ul>
              {notifications.map((n) => {
                const user = n.relatedUser;
                const Icon = ICON_MAP[n.type];
                const Content = CONTENT_MAP[n.type];

                return (
                  <li
                    key={n._id}
                    className={`bg-white border rounded-lg p-4 my-4 transition-all hover:shadow-md ${
                      !n.read ? "border-blue-500" : "border-gray-200"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      {/* Left */}
                      <div className="flex items-center space-x-4">
                        <Link to={`/profile/${user.username}`}>
                          <img
                            src={user.profilePicture || "/avatar.png"}
                            alt={user.name}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                        </Link>

                        <div>
                          <div className="flex items-center gap-2">
                            <div className="p-1 bg-gray-100 rounded-full">
                              {Icon}
                            </div>

                            <p className="text-sm">{Content(user)}</p>
                          </div>

                          <p className="text-xs text-gray-500 mt-1">
                            {formatDistanceToNow(new Date(n.createdAt), {
                              addSuffix: true,
                            })}
                          </p>

                          <RelatedPost post={n.relatedPost} />
                        </div>
                      </div>

                      {/* Buttons */}
                      <div className="flex gap-2">
                        {!n.read && (
                          <button
                            onClick={() => markAsRead.mutate(n._id)}
                            className="p-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200 transition-colors"
                            aria-label="Mark as read"
                          >
                            <Eye size={16} />
                          </button>
                        )}

                        <button
                          onClick={() => deleteNotification.mutate(n._id)}
                          className="p-1 bg-red-100 text-red-600 rounded hover:bg-red-200 transition-colors"
                          aria-label="Delete notification"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p>No notifications at the moment.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;
