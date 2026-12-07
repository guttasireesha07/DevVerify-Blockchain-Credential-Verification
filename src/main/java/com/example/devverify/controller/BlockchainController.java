
package com.example.devverify.controller;

import com.example.devverify.blockchain.BlockchainService;
import org.springframework.web.bind.annotation.*;

import java.math.BigInteger;
import java.util.Map;

@RestController
@RequestMapping("/api/blockchain")
public class BlockchainController {

    private final BlockchainService blockchainService;

    public BlockchainController(BlockchainService blockchainService) {
        this.blockchainService = blockchainService;
    }

    @GetMapping("/count")
    public Map<String, Object> getRecordCount() throws Exception {

        BigInteger count = blockchainService.getRecordCount();

        return Map.of(
                "blockchainRecordCount", count,
                "message", "Connected to blockchain successfully!"
        );
    }
}
