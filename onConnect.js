import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(client);

export const handler = async (event) => {
  const connectionId = event.requestContext.connectionId;

  try {
    await ddb.send(new PutCommand({
      TableName: "Connections",
      Item: {
        connectionId: connectionId,
        joinedAt: new Date().toISOString(),
      },
    }));

    return { statusCode: 200, body: "Connected." };
  } catch (err) {
    console.error("onConnect error:", err);
    return { statusCode: 500, body: "Failed to connect." };
  }
};
