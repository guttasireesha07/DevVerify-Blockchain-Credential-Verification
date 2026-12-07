
package com.example.devverify.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

@Entity
@Table(name = "developer_records")
public class DeveloperRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Developer name is required")
    @Size(max = 100, message = "Developer name cannot exceed 100 characters")
    private String developerName;

    @NotBlank(message = "Credential title is required")
    @Size(max = 150, message = "Title cannot exceed 150 characters")
    private String title;

    @Column(length = 2000)
    private String description;

    @NotBlank(message = "Credential type is required")
    private String type;

    @NotBlank(message = "Issuer is required")
    private String issuer;

    private String evidenceUrl;

    // SHA-256 credential hash
    private String recordHash;

    // Blockchain details
    private Long blockchainRecordId;

    @Column(length = 100)
    private String blockchainTransactionHash;

    private String blockchainStatus;

    private LocalDateTime createdAt;

    public DeveloperRecord() {
    }

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getDeveloperName() {
        return developerName;
    }

    public void setDeveloperName(String developerName) {
        this.developerName = developerName;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getIssuer() {
        return issuer;
    }

    public void setIssuer(String issuer) {
        this.issuer = issuer;
    }

    public String getEvidenceUrl() {
        return evidenceUrl;
    }

    public void setEvidenceUrl(String evidenceUrl) {
        this.evidenceUrl = evidenceUrl;
    }

    public String getRecordHash() {
        return recordHash;
    }

    public void setRecordHash(String recordHash) {
        this.recordHash = recordHash;
    }

    public Long getBlockchainRecordId() {
        return blockchainRecordId;
    }

    public void setBlockchainRecordId(Long blockchainRecordId) {
        this.blockchainRecordId = blockchainRecordId;
    }

    public String getBlockchainTransactionHash() {
        return blockchainTransactionHash;
    }

    public void setBlockchainTransactionHash(String blockchainTransactionHash) {
        this.blockchainTransactionHash = blockchainTransactionHash;
    }

    public String getBlockchainStatus() {
        return blockchainStatus;
    }

    public void setBlockchainStatus(String blockchainStatus) {
        this.blockchainStatus = blockchainStatus;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
