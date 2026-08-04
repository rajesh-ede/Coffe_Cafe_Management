package com.cafeconnect.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Flexible persisted record for the operational resources exposed by the platform API. */
@Entity
@Table(name = "platform_records")
public class PlatformRecord {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false) private String type;
    private String cafeId;
    private String userId;
    @Lob @Column(nullable = false) private String payload;
    @Column(nullable = false) private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();
    public Long getId() { return id; } public String getType() { return type; } public void setType(String type) { this.type = type; }
    public String getCafeId() { return cafeId; } public void setCafeId(String cafeId) { this.cafeId = cafeId; }
    public String getUserId() { return userId; } public void setUserId(String userId) { this.userId = userId; }
    public String getPayload() { return payload; } public void setPayload(String payload) { this.payload = payload; }
    public LocalDateTime getCreatedAt() { return createdAt; } public LocalDateTime getUpdatedAt() { return updatedAt; }
    @PreUpdate public void touch() { updatedAt = LocalDateTime.now(); }
}
