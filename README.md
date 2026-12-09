# DevVerify – Blockchain-Based Developer Credential Verification Platform

A decentralized platform for securely storing, managing, and verifying developer skills, projects, and credentials using Java Spring Boot and blockchain technology.

## Project Overview

DevVerify is designed to improve the trustworthiness of developer credentials by combining a web application, a relational database, and blockchain-based hash verification.

The platform allows developer credential information to be submitted and managed through a React frontend. The backend processes the information, generates a SHA-256 hash, stores the record in PostgreSQL, and records the hash on a blockchain through Web3j.

This helps detect unauthorized changes to credential information by comparing the current record hash with the hash stored on the blockchain.

## Objectives

- Develop a platform to manage developer skills, projects, and credentials.
- Generate a unique SHA-256 hash for credential information.
- Store credential details in PostgreSQL.
- Store credential hashes on a blockchain.
- Verify whether credential information has been modified.
- Provide a user-friendly interface for managing credentials.

## Key Features

- Add developer credentials.
- View saved credentials.
- Edit existing credentials.
- Delete credentials from the application database.
- Generate SHA-256 hashes.
- Store credential hashes on the blockchain.
- Verify credential integrity using blockchain records.
- Display blockchain storage status and transaction information.

**Note:** Deleting a database record does not erase its previously confirmed blockchain transaction. Blockchain records are designed to be immutable.

## Technologies Used

| Technology | Purpose |
|---|---|
| Java 17 | Backend programming |
| Spring Boot | Backend application framework |
| Spring Data JPA | Database operations |
| PostgreSQL | Credential database |
| React.js | Frontend development |
| Vite | Frontend development server |
| JavaScript | Frontend functionality |
| Axios | Frontend-to-backend communication |
| Bootstrap | UI styling |
| Lucide React | Icons |
| Solidity | Smart contract development |
| Ganache | Local blockchain network |
| Web3j | Java and blockchain integration |
| SHA-256 | Credential hash generation |
| Maven | Backend dependency and build management |
| Git and GitHub | Version control and project hosting |

## System Architecture

```text
             USER
               |
               v
       REACT FRONTEND
         (Vite + Axios)
               |
               v
       SPRING BOOT BACKEND
               |
        +------+------+
        |             |
        v             v
    PostgreSQL     SHA-256
    Database       Hashing
                      |
                      v
                 WEB3J LIBRARY
                      |
                      v
                GANACHE BLOCKCHAIN
                      |
                      v
                SOLIDITY CONTRACT
```

## Project Workflow

1. The user enters developer credential details through the React frontend.
2. Axios sends the information to the Spring Boot REST API.
3. The backend validates and processes the submitted information.
4. The backend generates a SHA-256 hash from the credential fields.
5. Credential details and the generated hash are saved in PostgreSQL.
6. Web3j communicates with the deployed Solidity smart contract.
7. The hash is stored on the Ganache blockchain.
8. The backend updates the record with the blockchain record ID, transaction hash, and storage status.
9. During verification, the system compares the newly generated hash with the blockchain-stored hash.

## Project Structure

```text
developer-verification-platform/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   ├── main.jsx
│   │   └── api.js
│   ├── package.json
│   └── index.html
│
├── src/
│   └── main/
│       ├── java/
│       │   └── com/example/devverify/
│       │       ├── controller/
│       │       ├── service/
│       │       ├── repository/
│       │       ├── model/
│       │       └── blockchain/
│       │
│       └── resources/
│           └── application.properties
│
├── pom.xml
├── .gitignore
└── README.md
```

*The folder structure above is an overview; adjust package and file names to match the actual source code in your repository.*

## Software Requirements

- Java JDK 17
- Apache Maven
- Node.js and npm
- PostgreSQL
- Ganache
- Remix IDE for smart contract deployment
- IntelliJ IDEA or another Java IDE
- Git

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/guttasireesha07/DevVerify-Blockchain-Credential-Verification.git
```

Open the downloaded project folder.

### 2. Configure PostgreSQL

Create a PostgreSQL database:

```sql
CREATE DATABASE devverify;
```

Configure the database username and password using environment variables.

### 3. Configure Blockchain

1. Start Ganache.
2. Use the local RPC URL: `http://127.0.0.1:7545`.
3. Deploy the `DeveloperVerification` Solidity contract.
4. Configure the deployed contract address and blockchain credentials through environment variables.
5. Ensure the configured chain ID matches the Ganache network.

### 4. Configure Backend

Set the required environment variables before running the backend:

```text
DB_PASSWORD=your_database_password
GANACHE_PRIVATE_KEY=your_local_ganache_private_key
BLOCKCHAIN_CONTRACT_ADDRESS=your_deployed_contract_address
```

Do not upload private keys, passwords, or wallet recovery phrases to GitHub.

Check `application.properties` to ensure that the application reads the appropriate environment variables.

### 5. Run the Spring Boot Backend

From the project root directory:

```bash
mvn spring-boot:run
```

Backend URL:

```text
http://localhost:8080
```

### 6. Run the React Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL displayed by Vite, usually:

```text
http://localhost:5173
```

## REST API Endpoints

Base URL: `http://localhost:8080`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/records` | Create a credential |
| GET | `/api/records` | Retrieve all credentials |
| GET | `/api/records/{id}` | Retrieve a credential by ID |
| PUT | `/api/records/{id}` | Update a credential |
| DELETE | `/api/records/{id}` | Delete a credential |
| GET | `/api/records/{id}/verify` | Verify credential hash |
| GET | `/api/records/{id}/verify-blockchain` | Verify against blockchain |
| GET | `/api/blockchain/count` | Get blockchain record count |

## Smart Contract

The project uses a Solidity smart contract named `DeveloperVerification`.

The contract supports operations such as:

- `storeRecord()` – stores credential-related information and its hash.
- `recordCount()` – returns the number of stored blockchain records.
- `records()` – retrieves a stored record.
- `verifyRecord()` – checks whether a supplied hash matches a stored record.

The smart contract is deployed to Ganache for local development and testing.

## Security Considerations

- Keep database passwords and private keys outside the Git repository.
- Use environment variables for sensitive configuration.
- Ganache is used as a local development blockchain, not as a production network.
- A matching hash demonstrates data integrity against the stored hash; it does not independently prove that the original credential or issuer is genuine.

## Future Enhancements

- QR-code-based credential verification.
- Role-based access control for developers and verifiers.
- Issuer authentication and approval.
- Activity history and audit tracking.
- Deployment to a public or permissioned blockchain.
- Improved production security and testing.

## Project Team

**Team Leader**

- Gutta Sireesha – 23BFA32039

**Team Members**

- Aduru Sumana Sree – 23BFA32002
- Garnimitta Sai Sree – 23BFA32031
- S Mounika – 23BFA32065

**Project Guide:** Mrs. K. Jeevana Sagari, M.Tech. (Ph.D.)

**Department:** Computer Science and Engineering (Data Science)

**College:** Sri Venkateswara College of Engineering, Tirupati.

## Conclusion

DevVerify combines Java Spring Boot, React, PostgreSQL, and blockchain technology to provide a system for managing developer credentials and checking their integrity.

By storing credential details in a database and anchoring their cryptographic hashes on a blockchain, the project demonstrates how blockchain technology can support more transparent and tamper-evident credential verification.

## GitHub Repository

[DevVerify – Blockchain Credential Verification Platform](https://github.com/guttasireesha07/DevVerify-Blockchain-Credential-Verification)