import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { axiosInstance } from "../api/axios";
import Sidebar from "../components/Sidebar";
import Post from "../components/Post";

const fetchPost = async (postId) => {
  const res = await axiosInstance.get(`/posts/${postId}`);
  return res.data; // ← return only the data
};

const PostPage = () => {
  const { postId } = useParams();

  const { data: authUser } = useQuery({ queryKey: ["authUser"] });

  const {
    data: post,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["post", postId],
    queryFn: () => fetchPost(postId),
    enabled: !!postId, // prevents running before params load
  });

  console.log("post form post page", post);

  if (isLoading) return <div>Loading post...</div>;

  if (isError)
    return (
      <div className="text-red-600">Failed to load post: {error?.message}</div>
    );

  if (!post) return <div>Post not found</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <div className="hidden lg:block lg:col-span-1">
        <Sidebar user={authUser} />
      </div>

      <div className="col-span-1 lg:col-span-3">
        <Post post={post.post} />
      </div>
    </div>
  );
};

export default PostPage;
