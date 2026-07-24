import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { ApiGatewayManagementApiClient, PostToConnectionCommand } from "@aws-sdk/client-apigatewaymanagementapi";

const client = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(client);

export const handler = async (event) => {
  const domain = event.requestContext.domainName;
  const stage = event.requestContext.stage;

  const body = JSON.parse(event.body);
  const { roomId, sender, message } = body;
  const timestamp = Date.now();

  await ddb.send(new PutCommand({
    TableName: "Messages",
    Item: { roomId, timestamp, sender, message },
  }));

  const connections = await ddb.send(new ScanCommand({
    TableName: "Connections",
  }));

  const apiGw = new ApiGatewayManagementApiClient({
    endpoint: `https://${domain}/${stage}`,
  });

  const payload = JSON.stringify({ sender, message, timestamp, roomId });

  const sendPromises = connections.Items.map(async (conn) => {
    try {
      await apiGw.send(new PostToConnectionCommand({
        ConnectionId: conn.connectionId,
        Data: Buffer.from(payload),
      }));
    } catch (err) {
      console.error(`Failed to send to ${conn.connectionId}:`, err.message);
    }
  });

  await Promise.all(sendPromises);

  return { statusCode: 200, body: "Message sent." };
};
