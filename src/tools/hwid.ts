import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { RemnawaveClient } from '../client/index.js';
import { toolResult, toolError } from './helpers.js';

export function registerHwidTools(
    server: McpServer,
    client: RemnawaveClient,
    readonly: boolean,
) {
    server.tool(
        'hwid_devices_list',
        'List HWID devices for a specific user',
        {
            userId: z.number().describe('User numeric ID'),
        },
        async ({ userId }) => {
            try {
                const result = await client.getUserHwidDevices(userId);
                return toolResult(result);
            } catch (e) {
                return toolError(e);
            }
        },
    );

    server.tool(
        'hwid_devices_list_all',
        'List all HWID devices across all users',
        {
            start: z.number().optional().describe('Offset, default 0'),
            size: z.number().optional().describe('Page size, default 25, max 1000'),
        },
        async ({ start, size }) => {
            try {
                const result = await client.getAllHwidDevices(start, size);
                return toolResult(result);
            } catch (e) {
                return toolError(e);
            }
        },
    );

    server.tool(
        'hwid_stats',
        'Get HWID device statistics',
        {},
        async () => {
            try {
                const result = await client.getHwidStats();
                return toolResult(result);
            } catch (e) {
                return toolError(e);
            }
        },
    );

    server.tool(
        'hwid_top_users',
        'Get users with most HWID devices',
        {
            start: z.number().optional().describe('Offset, default 0'),
            size: z.number().optional().describe('Page size, default 5, max 100'),
        },
        async ({ start, size }) => {
            try {
                const result = await client.getHwidTopUsers(start, size);
                return toolResult(result);
            } catch (e) {
                return toolError(e);
            }
        },
    );

    if (readonly) return;

    server.tool(
        'hwid_device_create',
        'Create a HWID device entry for a user',
        {
            userId: z.number().describe('User numeric ID'),
            hwid: z.string().describe('Hardware ID'),
            platform: z.string().optional().describe('Device platform'),
            osVersion: z.string().optional().describe('OS version'),
            deviceModel: z.string().optional().describe('Device model'),
            userAgent: z.string().optional().describe('User agent string'),
        },
        async (params) => {
            try {
                const result = await client.createUserHwidDevice(params);
                return toolResult(result);
            } catch (e) {
                return toolError(e);
            }
        },
    );

    server.tool(
        'hwid_device_delete',
        'Delete a specific HWID device',
        {
            userId: z.number().describe('User numeric ID'),
            hwid: z.string().describe('HWID of the device to delete'),
        },
        async ({ userId, hwid }) => {
            try {
                const result = await client.deleteHwidDevice(userId, hwid);
                return toolResult(result);
            } catch (e) {
                return toolError(e);
            }
        },
    );

    server.tool(
        'hwid_devices_delete_all',
        'Delete all HWID devices for a user',
        {
            userId: z.number().describe('User numeric ID'),
        },
        async ({ userId }) => {
            try {
                const result =
                    await client.deleteAllUserHwidDevices(userId);
                return toolResult(result);
            } catch (e) {
                return toolError(e);
            }
        },
    );
}
