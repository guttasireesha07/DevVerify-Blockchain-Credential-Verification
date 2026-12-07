
package com.example.devverify.controller;

import com.example.devverify.model.DeveloperRecord;
import com.example.devverify.service.RecordService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/records")
public class RecordController {

    private final RecordService recordService;

    public RecordController(RecordService recordService) {
        this.recordService = recordService;
    }

    // 1. Create a new credential
    @PostMapping
    public ResponseEntity<DeveloperRecord> createRecord(
            @Valid @RequestBody DeveloperRecord record) {

        DeveloperRecord savedRecord =
                recordService.saveRecord(record);

        return ResponseEntity.status(201).body(savedRecord);
    }

    // 2. Get all credentials
    @GetMapping
    public ResponseEntity<List<DeveloperRecord>> getAllRecords() {

        return ResponseEntity.ok(
                recordService.getAllRecords()
        );
    }

    // 3. Get credential by ID
    @GetMapping("/{id}")
    public ResponseEntity<DeveloperRecord> getRecordById(
            @PathVariable Long id) {

        return recordService.getRecordById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 4. Update an existing credential
    @PutMapping("/{id}")
    public ResponseEntity<?> updateRecord(
            @PathVariable Long id,
            @Valid @RequestBody DeveloperRecord updatedRecord) {

        if (recordService.getRecordById(id).isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        try {

            DeveloperRecord savedRecord =
                    recordService.updateRecord(id, updatedRecord);

            return ResponseEntity.ok(savedRecord);

        } catch (Exception e) {

            return ResponseEntity.internalServerError().body(
                    Map.of(
                            "message",
                            "Credential update failed: " + e.getMessage()
                    )
            );
        }
    }

    // 5. Verify database integrity using SHA-256
    @GetMapping("/{id}/verify")
    public ResponseEntity<Map<String, Object>> verifyRecord(
            @PathVariable Long id) {

        if (recordService.getRecordById(id).isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        boolean verified =
                recordService.verifyRecord(id);

        return ResponseEntity.ok(
                Map.of(
                        "recordId", id,
                        "verified", verified,
                        "message", verified
                                ? "Database record is authentic. SHA-256 hash matches."
                                : "Database record integrity check failed."
                )
        );
    }

    // 6. Verify credential on blockchain
    @GetMapping("/{id}/verify-blockchain")
    public ResponseEntity<Map<String, Object>> verifyBlockchainRecord(
            @PathVariable Long id) {

        if (recordService.getRecordById(id).isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        try {

            boolean verified =
                    recordService.verifyBlockchainRecord(id);

            return ResponseEntity.ok(
                    Map.of(
                            "recordId", id,
                            "blockchainVerified", verified,
                            "message", verified
                                    ? "Credential hash matches the blockchain record."
                                    : "Blockchain verification failed."
                    )
            );

        } catch (Exception e) {

            return ResponseEntity.internalServerError().body(
                    Map.of(
                            "recordId", id,
                            "blockchainVerified", false,
                            "message", "Blockchain verification error: "
                                    + e.getMessage()
                    )
            );
        }
    }

    // 7. Delete credential
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRecord(
            @PathVariable Long id) {

        if (recordService.getRecordById(id).isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        recordService.deleteRecord(id);

        return ResponseEntity.noContent().build();
    }
}
