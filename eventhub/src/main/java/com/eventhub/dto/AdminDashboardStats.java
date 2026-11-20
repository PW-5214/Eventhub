package com.eventhub.dto;

public class AdminDashboardStats {

    private long totalUsers;
    private long totalOrganizers;
    private long totalAttendees;
    private long totalEvents;
    private long pendingEvents;
    private long approvedEvents;
    private long totalBookings;

    public AdminDashboardStats() {
    }

    public AdminDashboardStats(long totalUsers, long totalOrganizers, long totalAttendees, long totalEvents, long pendingEvents, long approvedEvents, long totalBookings) {
        this.totalUsers = totalUsers;
        this.totalOrganizers = totalOrganizers;
        this.totalAttendees = totalAttendees;
        this.totalEvents = totalEvents;
        this.pendingEvents = pendingEvents;
        this.approvedEvents = approvedEvents;
        this.totalBookings = totalBookings;
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public long getTotalOrganizers() {
        return totalOrganizers;
    }

    public void setTotalOrganizers(long totalOrganizers) {
        this.totalOrganizers = totalOrganizers;
    }

    public long getTotalAttendees() {
        return totalAttendees;
    }

    public void setTotalAttendees(long totalAttendees) {
        this.totalAttendees = totalAttendees;
    }

    public long getTotalEvents() {
        return totalEvents;
    }

    public void setTotalEvents(long totalEvents) {
        this.totalEvents = totalEvents;
    }

    public long getPendingEvents() {
        return pendingEvents;
    }

    public void setPendingEvents(long pendingEvents) {
        this.pendingEvents = pendingEvents;
    }

    public long getApprovedEvents() {
        return approvedEvents;
    }

    public void setApprovedEvents(long approvedEvents) {
        this.approvedEvents = approvedEvents;
    }

    public long getTotalBookings() {
        return totalBookings;
    }

    public void setTotalBookings(long totalBookings) {
        this.totalBookings = totalBookings;
    }
}
