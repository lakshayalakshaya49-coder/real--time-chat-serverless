# Real-Time Chat Application using Serverless

## Objective
Build a real-time messaging app using serverless architecture on AWS.

## Architecture

```
Client (HTML/JS)
   |
   v
API Gateway (WebSocket API)
   |
   ├── $connect     -> Lambda: onConnect     -> DynamoDB (Connections table)
   ├── $disconnect  -> Lambda: onDisconnect  -> DynamoDB (Connections table)
   ├── sendMessage  -> Lambda: sendMessage   -> DynamoDB (Messages table)
   |                                          -> broadcasts via API Gateway Management API
   └── $default     -> Lambda: sendMessage (fallback)
```

## Tech Stack
- **AWS Lambda** — serverless compute for connection and message handling
- **API Gateway (WebSocket API)** — real-time bidirectional communication
- **DynamoDB** — NoSQL storage for active connections and chat messages
- **HTML/JavaScript** — frontend client using the native WebSocket API

## DynamoDB Tables

**Connections**
| connectionId (PK) | joinedAt |

**Messages**
| roomId (PK) | timestamp (SK) | sender | message |

## Lambda Functions
- `lambda/onConnect.js` — saves a new connection ID when a client connects
- `lambda/onDisconnect.js` — removes the connection ID when a client disconnects
- `lambda/sendMessage.js` — saves the message and broadcasts it to all connected clients

## Frontend
`frontend/chat.html` — a standalone HTML/JS chat client. Open it directly in a browser,
enter a username and room ID, and connect to the deployed WebSocket API.

## Setup
1. Create two DynamoDB tables: `Connections` (PK: `connectionId`) and `Messages`
   (PK: `roomId`, SK: `timestamp`).
2. Create three Lambda functions using the code in `lambda/`, with IAM permissions
   for DynamoDB and API Gateway Management API.
3. Create a WebSocket API in API Gateway with routes `$connect`, `$disconnect`,
   `$default`, and a custom `sendMessage` route, each integrated with the
   corresponding Lambda function.
4. Deploy the API to a stage (e.g. `production`) to get the WebSocket URL.
5. Update the WebSocket URL in `frontend/chat.html` and open it in a browser.

## How It Works
1. A client opens a WebSocket connection -> triggers `$connect` -> `onConnect`
   saves the connection ID.
2. A client sends a message -> triggers the `sendMessage` route -> the Lambda
   saves the message to DynamoDB and pushes it to every active connection.
3. When a client closes the connection -> triggers `$disconnect` -> `onDisconnect`
   removes the connection ID.
