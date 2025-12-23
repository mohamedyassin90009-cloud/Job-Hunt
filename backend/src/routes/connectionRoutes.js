import express from "express";
import protectRoute from "../middleware/authMiddleware.js";
import {
  sendConnectionRequest,
  acceptConnectionRequest,
  rejectConnectionRequest,
  getConnectionRequests,
  getUserConnections,
  removeConnection,
  getConnectionStatus,
} from "../controllers/connectionController.js";

const router = express.Router();

// Send, Accept, Reject Connection Requests
router.post("/request/:userId", protectRoute, sendConnectionRequest);
router.put("/accept/:requestId", protectRoute, acceptConnectionRequest);
router.put("/reject/:requestId", protectRoute, rejectConnectionRequest);

// Get all connection requests & connections
router.get("/requests", protectRoute, getConnectionRequests);
router.get("/", protectRoute, getUserConnections);

// Remove a connection
router.delete("/:userId", protectRoute, removeConnection);

// Get connection status (connected, pending, received, not_connected)
router.get("/status/:userId", protectRoute, getConnectionStatus);

export default router;
