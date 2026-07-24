import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, DeleteCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(client);

export const handler = async (event) => {
  const connectionId = event.requestContext.connectionId;

  try {
    await ddb.send(new DeleteCommand({
      TableName: "Connections",
      Key: {
        connectionId: connectionId,
      },
    }));

    return { statusCode: 200, body: "Disconnected." };
  } catch (err) {
    console.error("onDisconnect error:", err);
    return { statusCode: 500, body: "Failed to disconnect." };
  }
};
