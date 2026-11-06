import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { RemnawaveClient } from '../client/index.js';
import { compactBody, toolResult, toolError } from './helpers.js';

const TEMPLATE_TYPES = ['XRAY_JSON', 'XRAY_BASE64', 'MIHOMO', 'STASH', 'CLASH', 'SINGBOX'] as const;

const customRemarksSchema = z
    .object({
        expiredUsers: z.array(z.string()),
        limitedUsers: z.array(z.string()),
        disabledUsers: z.array(z.string()),
        emptyHosts: z.array(z.string()),
        HWIDMaxDevicesExceeded: z.array(z.string()),
        HWIDNotSupported: z.array(z.string()),
    })
    .describe('All six remark lists are required when this object is sent');

export function registerExternalSquadTools(server: McpServer, client: RemnawaveClient, readonly: boolean) {
    server.tool('external_squads_list', 'List all external squads', {}, async () => {
        try { return toolResult(await client.getExternalSquads()); } catch (e) { return toolError(e); }
    });

    server.tool('external_squads_get', 'Get an external squad by UUID', {
        uuid: z.string().describe('Squad UUID'),
    }, async ({ uuid }) => {
        try { return toolResult(await client.getExternalSquadByUuid(uuid)); } catch (e) { return toolError(e); }
    });

    server.tool('external_squads_tags_list', 'List all external squad tags', {}, async () => {
        try { return toolResult(await client.getExternalSquadTags()); } catch (e) { return toolError(e); }
    });

    if (readonly) return;

    server.tool('external_squads_create', 'Create a new external squad', {
        name: z.string().describe('Squad name'),
    }, async (params) => {
        try { return toolResult(await client.createExternalSquad(params)); } catch (e) { return toolError(e); }
    });

    server.tool('external_squads_update', 'Update an external squad. Get the current object first and send complete nested objects for templates, customRemarks, and hwidSettings.', {
        uuid: z.string().describe('Squad UUID'),
        name: z.string().optional().describe('New squad name'),
        templates: z.array(z.object({
            templateUuid: z.string().describe('Subscription template UUID'),
            templateType: z.enum(TEMPLATE_TYPES).describe('Template type'),
        })).optional().describe('Templates assigned to this squad'),
        subscriptionSettings: z.object({
            serveJsonAtBaseSubscription: z.boolean().optional(),
            isShowCustomRemarks: z.boolean().optional(),
            randomizeHosts: z.boolean().optional(),
        }).optional().describe('Subscription behavior overrides'),
        hostOverrides: z.object({
            serverDescription: z.string().nullable().optional(),
            vlessRouteId: z.number().nullable().optional(),
        }).optional().describe('Host field overrides applied by this squad'),
        responseHeadersAdd: z.record(z.string()).optional().describe('Response headers to add'),
        responseHeadersRemove: z.array(z.string()).optional().describe('Response header names to remove'),
        hwidSettings: z.object({
            enabled: z.boolean(),
            fallbackDeviceLimit: z.number(),
            maxDevicesAnnounce: z.string().nullable(),
        }).nullable().optional().describe('HWID limits for this squad, or null to clear'),
        customRemarks: customRemarksSchema.nullable().optional(),
        subpageConfigUuid: z.string().nullable().optional().describe('Subscription page config UUID, or null to clear'),
    }, async (params) => {
        try { return toolResult(await client.updateExternalSquad(compactBody(params))); } catch (e) { return toolError(e); }
    });

    server.tool('external_squads_delete', 'Delete an external squad', {
        uuid: z.string().describe('Squad UUID'),
    }, async ({ uuid }) => {
        try { await client.deleteExternalSquad(uuid); return toolResult({ success: true, message: `Squad ${uuid} deleted` }); } catch (e) { return toolError(e); }
    });

    server.tool('external_squads_add_users', 'Add ALL users to an external squad', {
        squadUuid: z.string().describe('Squad UUID'),
    }, async ({ squadUuid }) => {
        try { return toolResult(await client.addUsersToExternalSquad(squadUuid)); } catch (e) { return toolError(e); }
    });

    server.tool('external_squads_remove_users', 'Remove ALL users from an external squad', {
        squadUuid: z.string().describe('Squad UUID'),
    }, async ({ squadUuid }) => {
        try { return toolResult(await client.removeUsersFromExternalSquad(squadUuid)); } catch (e) { return toolError(e); }
    });

    server.tool('external_squads_tags_set', 'Set tags for an external squad', {
        uuid: z.string().describe('Squad UUID'),
        tags: z.array(z.string()).describe('Tags to assign'),
    }, async (params) => {
        try { return toolResult(await client.setExternalSquadTags(params)); } catch (e) { return toolError(e); }
    });

    server.tool('external_squads_reorder', 'Reorder external squads', {
        items: z.array(z.object({
            viewPosition: z.number().describe('Sort position (0-based)'),
            uuid: z.string().describe('Squad UUID'),
        })).describe('Ordered array of { viewPosition, uuid } objects'),
    }, async (params) => {
        try { return toolResult(await client.reorderExternalSquads(params)); } catch (e) { return toolError(e); }
    });
}
