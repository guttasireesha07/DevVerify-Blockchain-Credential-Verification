
package com.example.devverify.repository;

import com.example.devverify.model.DeveloperRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DeveloperRecordRepository
        extends JpaRepository<DeveloperRecord, Long> {
}
