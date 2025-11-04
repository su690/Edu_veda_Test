import React, { createContext, useState, useEffect, useContext, useCallback } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const API_BASE = "/api/v1";

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(
    JSON.parse(localStorage.getItem("currentUser")) || null
  );
  const [enrollments, setEnrollments] = useState([]);
  const [notifications, setNotifications] = useState(() => {
    if (currentUser) {
      return JSON.parse(localStorage.getItem(`notifications_${currentUser.id}`)) || [];
    }
    return [];
  });
  const [announcementCount, setAnnouncementCount] = useState(0);


  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("currentUser", JSON.stringify(currentUser));
      // Load user-specific notifications
      const savedNotifications = JSON.parse(localStorage.getItem(`notifications_${currentUser.id}`)) || [];
      setNotifications(savedNotifications);
    } else {
      localStorage.removeItem("currentUser");
    }
  }, [currentUser]);

  useEffect(() => {
    const fetchEnrollments = async () => {
      if (currentUser) {
        try {
          const res = await axios.get(`${API_BASE}/enrollments?userId=${currentUser.id}`);
          setEnrollments(res.data.enrollments || res.data);
        } catch (err) {
          console.error("Error fetching enrollments:", err);
          setEnrollments([]);
        }
      } else {
        setEnrollments([]);
      }
    };
    fetchEnrollments();
  }, [currentUser]);

  const refreshEnrollments = async () => {
    if (currentUser) {
      try {
        const res = await axios.get(`${API_BASE}/enrollments?userId=${currentUser.id}`);
        setEnrollments(res.data.enrollments || res.data);
      } catch (err) {
        console.error("Error refreshing enrollments:", err);
      }
    }
  };

  const login = (user) => {
    setCurrentUser(user);
    localStorage.setItem("currentUser", JSON.stringify(user));
  };

  const logout = () => {
    const unreadNotifications = notifications.filter(n => !n.read);
    localStorage.setItem(`notifications_${currentUser.id}`, JSON.stringify(unreadNotifications));
    setCurrentUser(null);
    localStorage.removeItem("currentUser");
    setEnrollments([]);
    setNotifications([]);
    setAnnouncementCount(0);
    toast.success("Logged out successfully");
  };

  // Save notifications to localStorage whenever they change
  useEffect(() => {
    if (currentUser && notifications.length > 0) {
      localStorage.setItem(`notifications_${currentUser.id}`, JSON.stringify(notifications));
    }
  }, [notifications, currentUser]);

  // Helper function to create a notification
  const createNotification = async (userId, type, title, message, relatedEntityId = null, relatedEntityType = null) => {
    try {
      const newNotification = {
        user_id: userId,
        type,
        title,
        message,
        related_entity_id: relatedEntityId,
        related_entity_type: relatedEntityType,
        read: false,
        timestamp: new Date().toISOString(),
        created_by: currentUser?.id || null,
      };

      const response = await axios.post(`${API_BASE}/notifications`, newNotification);
      
      // If this notification is for the current user, add it to local state
      if (userId === currentUser?.id) {
        setNotifications(prev => [response.data, ...prev]);
      }
      
      return response.data;
    } catch (err) {
      console.error("Error creating notification:", err);
    }
  };

  // Helper function to fetch notifications for current user
  const fetchNotifications = useCallback(async () => {
    if (!currentUser?.id) return;
    
    try {
      const response = await axios.get(`${API_BASE}/notifications?userId=${currentUser.id}`);
      const userNotifications = response.data.notifications || response.data || [];
      setNotifications(userNotifications);
      
      // Update announcement count (for unread announcements)
      const unreadCount = userNotifications.filter(n => !n.read && n.type === 'announcement').length;
      setAnnouncementCount(unreadCount);
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  }, [currentUser?.id]);

  // Fetch notifications on mount and when user changes
  useEffect(() => {
    if (currentUser?.id) {
      fetchNotifications();
    }
  }, [currentUser?.id, fetchNotifications]);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        login,
        logout,
        enrollments,
        setEnrollments,
        refreshEnrollments,
        notifications,
        setNotifications,
        fetchNotifications,
        createNotification,
        announcementCount,
        setAnnouncementCount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export { AppContext };

export const useAppContext = () => {
  return useContext(AppContext);
};


// announcement and progress successfully added
