import { create } from "zustand";
import axiosInstance from "../utils/axios";
import toast from "react-hot-toast";

const useAdminStore = create((set) => ({
    adminUser: null,
    isLoggingIn: false,
    isCheckingAdminAuth: false,
    isLoggingOut: false,

    AdminLogin: async (data) => {
        set({ isLoggingIn: true });
        try {
            const response = await axiosInstance.post("/admin/login", data);
            set({ adminUser: response.data });
            toast.success("Admin login successful");
            return response.data;
        } catch (error) {
            toast.error(`Admin login failed. ${error.response?.data?.message}.`);
            throw error; 
        } finally {
            set({ isLoggingIn: false });
        }
    },

    Logout: async () => {
        set({ isLoggingOut: true });
        try {
            const response = await axiosInstance.post("/admin/logout");
            toast.success("Admin logout successful");
            set({ adminUser: null }); 
        } catch (error) {
            // Clear local state even if backend fails
            set({ adminUser: null });
            const msg = error.response?.data?.message || error.message || "Logged out locally";
            // Avoid noisy toasts on 401/404
            if (![401,404].includes(error.response?.status)) {
                toast.error(`Admin logout failed. ${msg}.`);
            }
            // Do not rethrow
        } finally {
            set({ isLoggingOut: false });
        }
    },
    CheckAdminAuth: async () => {
        set({ isCheckingAdminAuth: true});
        try {
            const response = await axiosInstance.get("/admin/check-auth");
            set({ adminUser: response.data }); 
            return response.data; 
        } catch (error) {
            set({ adminUser: null });
            // 401 is expected when not logged in - silently handle it, don't log to console
            // Only log unexpected errors
            if (error.response?.status && error.response.status !== 401) {
                console.error('Admin auth check error:', error.message);
            }
            return null;
        } finally {
            set({ isCheckingAdminAuth: false });
        }
    },
})
);
export default useAdminStore;