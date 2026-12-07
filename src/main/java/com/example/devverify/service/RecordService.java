
package com.example.devverify.service;

import com.example.devverify.blockchain.BlockchainService;
import com.example.devverify.model.DeveloperRecord;
import com.example.devverify.repository.DeveloperRecordRepository;
import com.example.devverify.util.HashUtil;

import org.springframework.stereotype.Service;

import java.math.BigInteger;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class RecordService {

    private final DeveloperRecordRepository repository;
    private final BlockchainService blockchainService;

    // Constructor injection
    public RecordService(
            DeveloperRecordRepository repository,
            BlockchainService blockchainService) {

        this.repository = repository;
        this.blockchainService = blockchainService;
    }

    // Generate credential data
    private String generateCredentialData(DeveloperRecord record) {

        return record.getDeveloperName()
                + record.getTitle()
                + record.getDescription()
                + record.getType()
                + record.getIssuer()
                + record.getEvidenceUrl();
    }

    // Save credential in PostgreSQL and blockchain
    public DeveloperRecord saveRecord(DeveloperRecord record) {

        String data = generateCredentialData(record);

        // Generate SHA-256 hash
        String hash = HashUtil.generateHash(data);
        record.setRecordHash(hash);

        // Save credential in PostgreSQL
        DeveloperRecord savedRecord = repository.save(record);

        try {

            // Store credential hash on blockchain
            Map<String, Object> result =
                    blockchainService.storeRecord(
                            savedRecord.getDeveloperName(),
                            savedRecord.getTitle(),
                            savedRecord.getRecordHash()
                    );

            BigInteger blockchainId =
                    (BigInteger) result.get("blockchainRecordId");

            savedRecord.setBlockchainRecordId(
                    blockchainId.longValueExact()
            );

            savedRecord.setBlockchainTransactionHash(
                    (String) result.get("transactionHash")
            );

            savedRecord.setBlockchainStatus(
                    (String) result.get("status")
            );

            return repository.save(savedRecord);

        } catch (Exception e) {

            savedRecord.setBlockchainStatus("FAILED");
            repository.save(savedRecord);

            throw new RuntimeException(
                    "Credential saved in PostgreSQL, but blockchain storage failed: "
                            + e.getMessage(),
                    e
            );
        }
    }

    // Get all credentials
    public List<DeveloperRecord> getAllRecords() {

        return repository.findAll();
    }

    // Get credential by database ID
    public Optional<DeveloperRecord> getRecordById(Long id) {

        return repository.findById(id);
    }

    // Update an existing credential
    public DeveloperRecord updateRecord(
            Long id,
            DeveloperRecord updatedRecord) throws Exception {

        Optional<DeveloperRecord> optionalRecord =
                repository.findById(id);

        if (optionalRecord.isEmpty()) {
            throw new RuntimeException("Credential not found");
        }

        DeveloperRecord existingRecord = optionalRecord.get();

        // Generate updated credential data
        String updatedData =
                generateCredentialData(updatedRecord);

        // Generate new SHA-256 hash
        String updatedHash =
                HashUtil.generateHash(updatedData);

        // Store updated hash on blockchain
        // Previous blockchain transaction remains unchanged
        Map<String, Object> result =
                blockchainService.storeRecord(
                        updatedRecord.getDeveloperName(),
                        updatedRecord.getTitle(),
                        updatedHash
                );

        BigInteger blockchainId =
                (BigInteger) result.get("blockchainRecordId");

        // Update credential details
        existingRecord.setDeveloperName(
                updatedRecord.getDeveloperName()
        );

        existingRecord.setTitle(
                updatedRecord.getTitle()
        );

        existingRecord.setDescription(
                updatedRecord.getDescription()
        );

        existingRecord.setType(
                updatedRecord.getType()
        );

        existingRecord.setIssuer(
                updatedRecord.getIssuer()
        );

        existingRecord.setEvidenceUrl(
                updatedRecord.getEvidenceUrl()
        );

        // Update SHA-256 hash
        existingRecord.setRecordHash(updatedHash);

        // Update blockchain information
        existingRecord.setBlockchainRecordId(
                blockchainId.longValueExact()
        );

        existingRecord.setBlockchainTransactionHash(
                (String) result.get("transactionHash")
        );

        existingRecord.setBlockchainStatus(
                (String) result.get("status")
        );

        // Save updated credential in PostgreSQL
        return repository.save(existingRecord);
    }

    // Verify credential integrity using SHA-256
    public boolean verifyRecord(Long id) {

        Optional<DeveloperRecord> optionalRecord =
                repository.findById(id);

        if (optionalRecord.isEmpty()) {
            return false;
        }

        DeveloperRecord record = optionalRecord.get();

        String data = generateCredentialData(record);

        String currentHash =
                HashUtil.generateHash(data);

        return currentHash.equals(record.getRecordHash());
    }

    // Verify credential against blockchain
    public boolean verifyBlockchainRecord(Long id) throws Exception {

        Optional<DeveloperRecord> optionalRecord =
                repository.findById(id);

        if (optionalRecord.isEmpty()) {
            return false;
        }

        DeveloperRecord record = optionalRecord.get();

        if (record.getBlockchainRecordId() == null
                || record.getBlockchainStatus() == null
                || !record.getBlockchainStatus().equals("SUCCESS")) {

            return false;
        }

        // Verify current database content
        if (!verifyRecord(id)) {
            return false;
        }

        // Compare hash with blockchain record
        return blockchainService.verifyRecord(
                record.getBlockchainRecordId(),
                record.getRecordHash()
        );
    }

    // Delete credential
    public void deleteRecord(Long id) {

        repository.deleteById(id);
    }
}
