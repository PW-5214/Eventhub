package com.eventhub.dto;

import java.math.BigDecimal;

public class OrganizerDashboardStats {

    private long totalEvents;
    private long pendingEvents;
    private long approvedEvents;
    private long totalBookings;
    private BigDecimal totalRevenue;

    public OrganizerDashboardStats() {
    }

    public OrganizerDashboardStats(long totalEvents, long pendingEvents, long approvedEvents, long totalBookings, BigDecimal totalRevenue) {
        this.totalEvents = totalEvents;
        this.pendingEvents = pendingEvents;
        this.approvedEvents = approvedEvents;
        this.totalBookings = totalBookings;
        this.totalRevenue = totalRevenue;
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

    public BigDecimal getTotalRevenue() {
        return totalRevenue;
    }

    public void setTotalRevenue(BigDecimal totalRevenue) {
        this.totalRevenue = totalRevenue;
    }
}
