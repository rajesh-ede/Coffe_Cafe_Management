package com.cafeconnect.repository;

import com.cafeconnect.entity.PlatformRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PlatformRecordRepository extends JpaRepository<PlatformRecord, Long> {
    List<PlatformRecord> findByTypeOrderByCreatedAtDesc(String type);
    List<PlatformRecord> findByTypeAndCafeIdOrderByCreatedAtDesc(String type, String cafeId);
    List<PlatformRecord> findByTypeAndUserIdOrderByCreatedAtDesc(String type, String userId);
}
