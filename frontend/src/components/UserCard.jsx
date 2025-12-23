import { Link } from "react-router-dom";

function UserCard({ user, isConnection }) {
  const {
    username,
    name,
    headline,
    profilePicture,
    connections = [],
  } = user || {};

  const connectionCount = connections.length;
  const avatar = profilePicture || "/avatar.png";

  return (
    <div className="bg-white rounded-lg shadow p-4 flex flex-col items-center transition-all hover:shadow-md">
      <Link to={`/profile/${username}`} className="flex flex-col items-center">
        <img
          src={avatar}
          alt={name}
          className="w-24 h-24 rounded-full object-cover mb-4"
          loading="lazy"
        />

        <h3 className="font-semibold text-lg text-center">{name}</h3>
      </Link>

      {headline && <p className="text-gray-600 text-center">{headline}</p>}

      <p className="text-sm text-gray-500 mt-2">
        {connectionCount} connections
      </p>

      <button
        className={`mt-4 w-full px-4 py-2 rounded-md transition-colors ${
          isConnection
            ? "bg-gray-300 text-gray-700 cursor-default"
            : "bg-primary text-white hover:bg-primary-dark"
        }`}
        disabled={isConnection}
      >
        {isConnection ? "Connected" : "Connect"}
      </button>
    </div>
  );
}

export default UserCard;
