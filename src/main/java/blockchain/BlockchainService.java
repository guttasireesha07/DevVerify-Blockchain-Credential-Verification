
package com.example.devverify.blockchain;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import org.web3j.crypto.Credentials;
import org.web3j.tx.RawTransactionManager;

import org.web3j.abi.FunctionEncoder;
import org.web3j.abi.FunctionReturnDecoder;
import org.web3j.abi.TypeReference;

import org.web3j.abi.datatypes.Bool;
import org.web3j.abi.datatypes.Function;
import org.web3j.abi.datatypes.Type;
import org.web3j.abi.datatypes.Utf8String;
import org.web3j.abi.datatypes.generated.Uint256;

import org.web3j.protocol.Web3j;
import org.web3j.protocol.core.DefaultBlockParameterName;
import org.web3j.protocol.core.methods.request.Transaction;
import org.web3j.protocol.core.methods.response.EthCall;
import org.web3j.protocol.core.methods.response.EthSendTransaction;
import org.web3j.protocol.core.methods.response.TransactionReceipt;
import org.web3j.protocol.http.HttpService;
import org.web3j.tx.response.PollingTransactionReceiptProcessor;

import java.math.BigInteger;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Map;

@Service
public class BlockchainService {

    @Value("${blockchain.rpc-url}")
    private String rpcUrl;

    @Value("${blockchain.contract-address}")
    private String contractAddress;

    @Value("${blockchain.private-key}")
    private String privateKey;

    @Value("${blockchain.chain-id}")
    private long chainId;

    private Web3j connectToBlockchain() {
        return Web3j.build(new HttpService(rpcUrl));
    }

    // Store credential hash on blockchain
    public Map<String, Object> storeRecord(
            String developerName,
            String title,
            String recordHash) throws Exception {

        Web3j web3j = connectToBlockchain();

        try {
            Credentials credentials =
                    Credentials.create(privateKey);

            RawTransactionManager transactionManager =
                    new RawTransactionManager(
                            web3j,
                            credentials,
                            chainId
                    );

            Function function = new Function(
                    "storeRecord",
                    Arrays.asList(
                            new Utf8String(developerName),
                            new Utf8String(title),
                            new Utf8String(recordHash)
                    ),
                    Collections.emptyList()
            );

            String encodedFunction =
                    FunctionEncoder.encode(function);

            EthSendTransaction response =
                    transactionManager.sendTransaction(
                            BigInteger.valueOf(2_000_000_000L),
                            BigInteger.valueOf(500_000),
                            contractAddress,
                            encodedFunction,
                            BigInteger.ZERO,
                            false
                    );

            if (response.hasError()) {
                throw new RuntimeException(
                        "Blockchain transaction failed: "
                                + response.getError().getMessage()
                );
            }

            String transactionHash =
                    response.getTransactionHash();

            // Wait for transaction receipt
            PollingTransactionReceiptProcessor processor =
                    new PollingTransactionReceiptProcessor(
                            web3j,
                            1000,
                            30
                    );

            TransactionReceipt receipt =
                    processor.waitForTransactionReceipt(
                            transactionHash
                    );

            if (!receipt.isStatusOK()) {
                throw new RuntimeException(
                        "Blockchain transaction was reverted."
                );
            }

            // Read the updated blockchain record count
            BigInteger recordId = getRecordCount();

            return Map.of(
                    "blockchainRecordId", recordId,
                    "transactionHash", transactionHash,
                    "status", "SUCCESS"
            );

        } finally {
            web3j.shutdown();
        }
    }

    // Verify credential hash on blockchain
    public boolean verifyRecord(
            long recordId,
            String recordHash) throws Exception {

        Web3j web3j = connectToBlockchain();

        try {
            Function function = new Function(
                    "verifyRecord",
                    Arrays.asList(
                            new Uint256(
                                    BigInteger.valueOf(recordId)
                            ),
                            new Utf8String(recordHash)
                    ),
                    Arrays.asList(
                            new TypeReference<Bool>() {}
                    )
            );

            String encodedFunction =
                    FunctionEncoder.encode(function);

            EthCall response = web3j.ethCall(
                    Transaction.createEthCallTransaction(
                            null,
                            contractAddress,
                            encodedFunction
                    ),
                    DefaultBlockParameterName.LATEST
            ).send();

            List<Type> results =
                    FunctionReturnDecoder.decode(
                            response.getValue(),
                            function.getOutputParameters()
                    );

            if (results.isEmpty()) {
                return false;
            }

            return (Boolean) results.get(0).getValue();

        } finally {
            web3j.shutdown();
        }
    }

    // Get total blockchain record count
    public BigInteger getRecordCount() throws Exception {

        Web3j web3j = connectToBlockchain();

        try {
            Function function = new Function(
                    "recordCount",
                    Collections.emptyList(),
                    Arrays.asList(
                            new TypeReference<Uint256>() {}
                    )
            );

            String encodedFunction =
                    FunctionEncoder.encode(function);

            EthCall response = web3j.ethCall(
                    Transaction.createEthCallTransaction(
                            null,
                            contractAddress,
                            encodedFunction
                    ),
                    DefaultBlockParameterName.LATEST
            ).send();

            List<Type> results =
                    FunctionReturnDecoder.decode(
                            response.getValue(),
                            function.getOutputParameters()
                    );

            if (results.isEmpty()) {
                return BigInteger.ZERO;
            }

            return (BigInteger) results.get(0).getValue();

        } finally {
            web3j.shutdown();
        }
    }
}
