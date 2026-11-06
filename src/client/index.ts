import { REST_API } from '@remnawave/backend-contract';
import { Config } from '../config.js';

function withQuery(
    path: string,
    query: Record<string, string | number | undefined>,
): string {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
        if (value !== undefined) params.set(key, String(value));
    }
    const qs = params.toString();
    return qs ? `${path}?${qs}` : path;
}

export class RemnawaveClient {
    private baseUrl: string;
    private headers: Record<string, string>;

    constructor(config: Config) {
        this.baseUrl = config.baseUrl;
        this.headers = {
            Authorization: `Bearer ${config.apiToken}`,
            'Content-Type': 'application/json',
        };
        if (config.apiKey) {
            this.headers['X-Api-Key'] = config.apiKey;
        }
        if (config.cfAccessClientId) {
            this.headers['CF-Access-Client-Id'] = config.cfAccessClientId;
        }
        if (config.cfAccessClientSecret) {
            this.headers['CF-Access-Client-Secret'] = config.cfAccessClientSecret;
        }
    }

    private async request<T = unknown>(
        method: string,
        path: string,
        body?: unknown,
    ): Promise<T> {
        const url = `${this.baseUrl}${path}`;
        const options: RequestInit = {
            method,
            headers: this.headers,
        };
        if (body !== undefined) {
            options.body = JSON.stringify(body);
        }
        const res = await fetch(url, options);
        if (!res.ok) {
            let errorMessage: string;
            try {
                const errorBody = await res.json();
                errorMessage =
                    (errorBody as { message?: string }).message ||
                    JSON.stringify(errorBody);
            } catch {
                errorMessage = `HTTP ${res.status} ${res.statusText}`;
            }
            throw new Error(`Remnawave API error: ${errorMessage}`);
        }
        return res.json() as Promise<T>;
    }

    private async get<T = unknown>(path: string): Promise<T> {
        return this.request<T>('GET', path);
    }

    private async post<T = unknown>(path: string, body?: unknown): Promise<T> {
        return this.request<T>('POST', path, body);
    }

    private async patch<T = unknown>(
        path: string,
        body?: unknown,
    ): Promise<T> {
        return this.request<T>('PATCH', path, body);
    }

    private async put<T = unknown>(path: string, body?: unknown): Promise<T> {
        return this.request<T>('PUT', path, body);
    }

    private async delete<T = unknown>(path: string, body?: unknown): Promise<T> {
        return this.request<T>('DELETE', path, body);
    }

    // Users

    async getUsers(start = 0, size = 25) {
        return this.get(
            `${REST_API.USERS.GET}?start=${start}&size=${size}`,
        );
    }

    async streamUsers(query: {
        cursor?: string;
        size?: number;
        status?: string;
        trafficLimitStrategy?: string;
        telegramId?: string;
        email?: string;
        tag?: string;
        externalSquadUuid?: string;
    } = {}) {
        const params = new URLSearchParams();
        if (query.cursor) params.set('cursor', query.cursor);
        if (query.size !== undefined) params.set('size', String(query.size));
        if (query.status) params.set('status', query.status);
        if (query.trafficLimitStrategy) {
            params.set('trafficLimitStrategy', query.trafficLimitStrategy);
        }
        if (query.telegramId) params.set('telegramId', query.telegramId);
        if (query.email) params.set('email', query.email);
        if (query.tag) params.set('tag', query.tag);
        if (query.externalSquadUuid) {
            params.set('externalSquadUuid', query.externalSquadUuid);
        }
        const qs = params.toString();
        return this.get(qs ? `${REST_API.USERS.STREAM}?${qs}` : REST_API.USERS.STREAM);
    }

    async getUserById(userId: number | string) {
        return this.get(REST_API.USERS.GET_BY_ID(String(userId)));
    }

    async getUserByUsername(username: string) {
        return this.get(REST_API.USERS.GET_BY.USERNAME(username));
    }

    async getUserByShortUuid(shortUuid: string) {
        return this.get(REST_API.USERS.GET_BY.SHORT_UUID(shortUuid));
    }

    async getUserAccessibleNodes(userId: number | string) {
        return this.get(REST_API.USERS.ACCESSIBLE_NODES(String(userId)));
    }

    async getUserSubscriptionRequestHistory(userId: number | string) {
        return this.get(REST_API.USERS.SUBSCRIPTION_REQUEST_HISTORY(String(userId)));
    }

    async getUserTags() {
        return this.get(REST_API.USERS.TAGS.GET);
    }

    async resolveUsers(params: Record<string, unknown>) {
        return this.post(REST_API.USERS.RESOLVE, params);
    }

    async createUser(params: Record<string, unknown>) {
        return this.post(REST_API.USERS.CREATE, params);
    }

    async updateUser(params: Record<string, unknown>) {
        return this.patch(REST_API.USERS.UPDATE, params);
    }

    async deleteUser(userId: number | string) {
        return this.delete(REST_API.USERS.DELETE(String(userId)));
    }

    async enableUser(userId: number | string) {
        return this.post(REST_API.USERS.ACTIONS.ENABLE(String(userId)));
    }

    async disableUser(userId: number | string) {
        return this.post(REST_API.USERS.ACTIONS.DISABLE(String(userId)));
    }

    async revokeUserSubscription(
        userId: number | string,
        body?: { revokeOnlyPasswords?: boolean; shortUuid?: string },
    ) {
        return this.post(
            REST_API.USERS.ACTIONS.REVOKE_SUBSCRIPTION(String(userId)),
            body,
        );
    }

    async resetUserTraffic(userId: number | string) {
        return this.post(REST_API.USERS.ACTIONS.RESET_TRAFFIC(String(userId)));
    }

    async extendUserExpiration(userId: number | string, days: number) {
        return this.post(REST_API.USERS.ACTIONS.EXTEND_EXPIRATION_DATE(String(userId)), {
            days,
        });
    }

    async bulkDeleteUsersByStatus(params: Record<string, unknown>) {
        return this.post(REST_API.USERS.BULK.DELETE_BY_STATUS, params);
    }

    async bulkUpdateUsers(params: Record<string, unknown>) {
        return this.post(REST_API.USERS.BULK.UPDATE, params);
    }

    async bulkResetUsersTraffic(params: Record<string, unknown>) {
        return this.post(REST_API.USERS.BULK.RESET_TRAFFIC, params);
    }

    async bulkRevokeUsersSubscription(params: Record<string, unknown>) {
        return this.post(REST_API.USERS.BULK.REVOKE_SUBSCRIPTION, params);
    }

    async bulkDeleteUsers(params: Record<string, unknown>) {
        return this.post(REST_API.USERS.BULK.DELETE, params);
    }

    async bulkUpdateUserSquads(params: Record<string, unknown>) {
        return this.post(REST_API.USERS.BULK.UPDATE_SQUADS, params);
    }

    async bulkExtendUsersExpiration(params: Record<string, unknown>) {
        return this.post(REST_API.USERS.BULK.EXTEND_EXPIRATION_DATE, params);
    }

    async bulkAllUpdateUsers(params: Record<string, unknown>) {
        return this.post(REST_API.USERS.BULK.ALL.UPDATE, params);
    }

    async bulkAllResetUsersTraffic() {
        return this.post(REST_API.USERS.BULK.ALL.RESET_TRAFFIC);
    }

    async bulkAllExtendUsersExpiration(params: Record<string, unknown>) {
        return this.post(REST_API.USERS.BULK.ALL.EXTEND_EXPIRATION_DATE, params);
    }

    // Nodes

    async getNodes() {
        return this.get(REST_API.NODES.GET);
    }

    async getNodeByUuid(uuid: string) {
        return this.get(REST_API.NODES.GET_BY_UUID(uuid));
    }

    async getNodeTags() {
        return this.get(REST_API.NODES.TAGS.GET);
    }

    async createNode(params: Record<string, unknown>) {
        return this.post(REST_API.NODES.CREATE, params);
    }

    async updateNode(params: Record<string, unknown>) {
        return this.patch(REST_API.NODES.UPDATE, params);
    }

    async deleteNode(uuid: string) {
        return this.delete(REST_API.NODES.DELETE(uuid));
    }

    async enableNode(uuid: string) {
        return this.post(REST_API.NODES.ACTIONS.ENABLE(uuid));
    }

    async disableNode(uuid: string) {
        return this.post(REST_API.NODES.ACTIONS.DISABLE(uuid));
    }

    async restartNode(uuid: string, forceRestart: boolean) {
        return this.post(REST_API.NODES.ACTIONS.RESTART(uuid), { forceRestart });
    }

    async restartAllNodes(forceRestart: boolean) {
        return this.post(REST_API.NODES.ACTIONS.RESTART_ALL, { forceRestart });
    }

    async resetNodeTraffic(uuid: string) {
        return this.post(REST_API.NODES.ACTIONS.RESET_TRAFFIC(uuid));
    }

    async reorderNodes(nodes: Array<{ viewPosition: number; uuid: string }>) {
        return this.post(REST_API.NODES.ACTIONS.REORDER, { nodes });
    }

    async bulkNodeProfileModification(params: Record<string, unknown>) {
        return this.post(REST_API.NODES.BULK_ACTIONS.PROFILE_MODIFICATION, params);
    }

    async bulkNodeActions(params: Record<string, unknown>) {
        return this.post(REST_API.NODES.BULK_ACTIONS.ACTIONS, params);
    }

    async bulkUpdateNodes(params: Record<string, unknown>) {
        return this.post(REST_API.NODES.BULK_ACTIONS.UPDATE, params);
    }

    // Hosts

    async getHosts() {
        return this.get(REST_API.HOSTS.GET);
    }

    async getHostByUuid(uuid: string) {
        return this.get(REST_API.HOSTS.GET_BY_UUID(uuid));
    }

    async getHostTags() {
        return this.get(REST_API.HOSTS.TAGS.GET);
    }

    async createHost(params: Record<string, unknown>) {
        return this.post(REST_API.HOSTS.CREATE, params);
    }

    async updateHost(params: Record<string, unknown>) {
        return this.patch(REST_API.HOSTS.UPDATE, params);
    }

    async deleteHost(uuid: string) {
        return this.delete(REST_API.HOSTS.DELETE(uuid));
    }

    async reorderHosts(hosts: Array<{ viewPosition: number; uuid: string }>) {
        return this.post(REST_API.HOSTS.ACTIONS.REORDER, { hosts });
    }

    async cloneHost(params: Record<string, unknown>) {
        return this.post(REST_API.HOSTS.ACTIONS.CLONE, params);
    }

    async bulkEnableHosts(params: Record<string, unknown>) {
        return this.post(REST_API.HOSTS.BULK.ENABLE_HOSTS, params);
    }

    async bulkDisableHosts(params: Record<string, unknown>) {
        return this.post(REST_API.HOSTS.BULK.DISABLE_HOSTS, params);
    }

    async bulkDeleteHosts(params: Record<string, unknown>) {
        return this.post(REST_API.HOSTS.BULK.DELETE_HOSTS, params);
    }

    async bulkUpdateHosts(params: Record<string, unknown>) {
        return this.post(REST_API.HOSTS.BULK.UPDATE, params);
    }

    // System

    async getStats(tz?: string) {
        return this.get(withQuery(REST_API.SYSTEM.STATS.SYSTEM_STATS, { tz }));
    }

    async getBandwidthStats(tz?: string) {
        return this.get(withQuery(REST_API.SYSTEM.STATS.BANDWIDTH_STATS, { tz }));
    }

    async getNodesMetrics() {
        return this.get(REST_API.SYSTEM.STATS.NODES_METRICS);
    }

    async getNodesStatistics() {
        return this.get(REST_API.SYSTEM.STATS.NODES_STATS);
    }

    async getStatsRecap() {
        return this.get(REST_API.SYSTEM.STATS.RECAP);
    }

    async getStatsDigest(query: { start: string; end: string }) {
        const params = new URLSearchParams({
            start: query.start,
            end: query.end,
        });
        return this.get(`${REST_API.SYSTEM.STATS.DIGEST}?${params.toString()}`);
    }

    async getHttpStats() {
        return this.get(REST_API.SYSTEM.STATS.HTTP);
    }

    async getSystemConfiguration() {
        return this.get(REST_API.SYSTEM.CONFIGURATION);
    }

    async getHealth() {
        return this.get(REST_API.SYSTEM.HEALTH);
    }

    async getSystemMetadata() {
        return this.get(REST_API.SYSTEM.METADATA);
    }

    async generateX25519() {
        return this.get(REST_API.SYSTEM.TOOLS.GENERATE_X25519);
    }

    async testSrrMatcher(params: Record<string, unknown>) {
        return this.post(REST_API.SYSTEM.TESTERS.SRR_MATCHER, params);
    }

    // Subscriptions

    async getSubscriptions(start = 0, size = 25) {
        return this.get(
            `${REST_API.SUBSCRIPTIONS.GET}?start=${start}&size=${size}`,
        );
    }

    async getSubscriptionByUserId(userId: number | string) {
        return this.get(REST_API.SUBSCRIPTIONS.GET_BY.ID(String(userId)));
    }

    async getSubscriptionByUsername(username: string) {
        return this.get(REST_API.SUBSCRIPTIONS.GET_BY.USERNAME(username));
    }

    async getSubscriptionByShortUuid(shortUuid: string) {
        return this.get(REST_API.SUBSCRIPTIONS.GET_BY.SHORT_UUID(shortUuid));
    }

    async getSubscriptionByShortUuidRaw(
        shortUuid: string,
        withDisabledHosts?: boolean,
    ) {
        return this.get(
            withQuery(REST_API.SUBSCRIPTIONS.GET_BY.SHORT_UUID_RAW(shortUuid), {
                withDisabledHosts:
                    withDisabledHosts === undefined
                        ? undefined
                        : String(withDisabledHosts),
            }),
        );
    }

    async getSubscriptionSubpageConfig(shortUuid: string) {
        return this.get(REST_API.SUBSCRIPTIONS.SUBPAGE.GET_CONFIG(shortUuid));
    }

    async getConnectionKeysByUserId(userId: number | string) {
        return this.get(REST_API.SUBSCRIPTIONS.GET_CONNECTION_KEYS_BY_USER_ID(String(userId)));
    }

    async getSubscriptionInfo(shortUuid: string) {
        return this.get(REST_API.SUBSCRIPTION.GET_INFO(shortUuid));
    }

    async getSubscriptionRequestHistory() {
        return this.get(REST_API.SUBSCRIPTION_REQUEST_HISTORY.GET);
    }

    async getSubscriptionRequestHistoryStats() {
        return this.get(REST_API.SUBSCRIPTION_REQUEST_HISTORY.STATS);
    }

    // Config Profiles / Inbounds

    async getConfigProfiles() {
        return this.get(REST_API.CONFIG_PROFILES.GET);
    }

    async getConfigProfileByUuid(uuid: string) {
        return this.get(REST_API.CONFIG_PROFILES.GET_BY_UUID(uuid));
    }

    async getAllInbounds() {
        return this.get(REST_API.CONFIG_PROFILES.GET_ALL_INBOUNDS);
    }

    async getInboundsByProfileUuid(uuid: string) {
        return this.get(REST_API.CONFIG_PROFILES.GET_INBOUNDS_BY_PROFILE_UUID(uuid));
    }

    async getComputedConfigByProfileUuid(uuid: string) {
        return this.get(REST_API.CONFIG_PROFILES.GET_COMPUTED_CONFIG_BY_PROFILE_UUID(uuid));
    }

    async createConfigProfile(params: Record<string, unknown>) {
        return this.post(REST_API.CONFIG_PROFILES.CREATE, params);
    }

    async updateConfigProfile(params: Record<string, unknown>) {
        return this.patch(REST_API.CONFIG_PROFILES.UPDATE, params);
    }

    async deleteConfigProfile(uuid: string) {
        return this.delete(REST_API.CONFIG_PROFILES.DELETE(uuid));
    }

    async reorderConfigProfiles(params: Record<string, unknown>) {
        return this.post(REST_API.CONFIG_PROFILES.ACTIONS.REORDER, params);
    }

    async getConfigProfileTags() {
        return this.get(REST_API.CONFIG_PROFILES.TAGS.GET);
    }

    async setConfigProfileTags(params: Record<string, unknown>) {
        return this.patch(REST_API.CONFIG_PROFILES.TAGS.SET, params);
    }

    // Internal Squads

    async getInternalSquads() {
        return this.get(REST_API.INTERNAL_SQUADS.GET);
    }

    async getInternalSquadByUuid(uuid: string) {
        return this.get(REST_API.INTERNAL_SQUADS.GET_BY_UUID(uuid));
    }

    async getSquadAccessibleNodes(uuid: string) {
        return this.get(REST_API.INTERNAL_SQUADS.ACCESSIBLE_NODES(uuid));
    }

    async createInternalSquad(params: Record<string, unknown>) {
        return this.post(REST_API.INTERNAL_SQUADS.CREATE, params);
    }

    async updateInternalSquad(params: Record<string, unknown>) {
        return this.patch(REST_API.INTERNAL_SQUADS.UPDATE, params);
    }

    async deleteInternalSquad(uuid: string) {
        return this.delete(REST_API.INTERNAL_SQUADS.DELETE(uuid));
    }

    async addAllUsersToSquad(squadUuid: string) {
        return this.post(REST_API.INTERNAL_SQUADS.BULK_ACTIONS.ADD_USERS(squadUuid));
    }

    async removeAllUsersFromSquad(squadUuid: string) {
        return this.post(REST_API.INTERNAL_SQUADS.BULK_ACTIONS.REMOVE_USERS(squadUuid));
    }

    async addUsersToSquad(squadUuid: string, userIds: number[]) {
        return this.post(
            REST_API.INTERNAL_SQUADS.BULK_ACTIONS.ADD_MANY_USERS(squadUuid),
            { userIds },
        );
    }

    async removeUsersFromSquad(squadUuid: string, userIds: number[]) {
        return this.post(
            REST_API.INTERNAL_SQUADS.BULK_ACTIONS.REMOVE_MANY_USERS(squadUuid),
            { userIds },
        );
    }

    async reorderInternalSquads(params: Record<string, unknown>) {
        return this.post(REST_API.INTERNAL_SQUADS.ACTIONS.REORDER, params);
    }

    async getInternalSquadTags() {
        return this.get(REST_API.INTERNAL_SQUADS.TAGS.GET);
    }

    async setInternalSquadTags(params: Record<string, unknown>) {
        return this.patch(REST_API.INTERNAL_SQUADS.TAGS.SET, params);
    }

    // HWID

    async getUserHwidDevices(userId: number | string) {
        return this.get(REST_API.HWID.GET_USER_HWID_DEVICES(String(userId)));
    }

    async getAllHwidDevices(start?: number, size?: number) {
        return this.get(
            withQuery(REST_API.HWID.GET_ALL_HWID_DEVICES, { start, size }),
        );
    }

    async getHwidStats() {
        return this.get(REST_API.HWID.STATS);
    }

    async getHwidTopUsers(start?: number, size?: number) {
        return this.get(
            withQuery(REST_API.HWID.TOP_USERS_BY_DEVICES, { start, size }),
        );
    }

    async createUserHwidDevice(params: Record<string, unknown>) {
        return this.post(REST_API.HWID.CREATE_USER_HWID_DEVICE, params);
    }

    async deleteHwidDevice(userId: number, hwid: string) {
        return this.post(REST_API.HWID.DELETE_USER_HWID_DEVICE, {
            userId,
            hwid,
        });
    }

    async deleteAllUserHwidDevices(userId: number) {
        return this.post(REST_API.HWID.DELETE_ALL_USER_HWID_DEVICES, {
            userId,
        });
    }

    // Bandwidth Stats

    async getNodesBandwidth(query: {
        start: string;
        end: string;
        topNodesLimit?: number;
    }) {
        const params = new URLSearchParams({
            start: query.start,
            end: query.end,
        });
        if (query.topNodesLimit !== undefined) {
            params.set('topNodesLimit', String(query.topNodesLimit));
        }
        return this.get(
            `${REST_API.BANDWIDTH_STATS.NODES.GET}?${params.toString()}`,
        );
    }

    async getNodesRealtimeBandwidth() {
        return this.get(REST_API.BANDWIDTH_STATS.NODES.GET_REALTIME);
    }

    async getNodeUsersBandwidth(
        uuid: string,
        query: { start: string; end: string; topUsersLimit?: number },
    ) {
        const params = new URLSearchParams({
            start: query.start,
            end: query.end,
        });
        if (query.topUsersLimit !== undefined) {
            params.set('topUsersLimit', String(query.topUsersLimit));
        }
        return this.get(
            `${REST_API.BANDWIDTH_STATS.NODES.GET_USERS(uuid)}?${params.toString()}`,
        );
    }

    async getNodesUsersBandwidth(params: {
        nodesUuids: string[];
        start: string;
        end: string;
        topUsersLimit?: number;
    }) {
        const { nodesUuids, start, end, topUsersLimit } = params;
        const query = new URLSearchParams({ start, end });
        if (topUsersLimit !== undefined) {
            query.set('topUsersLimit', String(topUsersLimit));
        }
        return this.post(
            `${REST_API.BANDWIDTH_STATS.NODES.GET_USERS_BY_NODES}?${query.toString()}`,
            { nodesUuids },
        );
    }

    async getUserBandwidthById(
        userId: number | string,
        query: { start: string; end: string; topNodesLimit?: number },
    ) {
        const params = new URLSearchParams({
            start: query.start,
            end: query.end,
        });
        if (query.topNodesLimit !== undefined) {
            params.set('topNodesLimit', String(query.topNodesLimit));
        }
        return this.get(
            `${REST_API.BANDWIDTH_STATS.USERS.GET_BY_ID(String(userId))}?${params.toString()}`,
        );
    }

    async getNodesUsage(params: {
        nodesUuids: string[];
        start: string;
        end: string;
        minTotalBytes?: number;
    }) {
        const { nodesUuids, start, end, minTotalBytes } = params;
        const query = new URLSearchParams({ start, end });
        if (minTotalBytes !== undefined) {
            query.set('minTotalBytes', String(minTotalBytes));
        }
        return this.post(
            `${REST_API.BANDWIDTH_STATS.NODES.GET_USAGE}?${query.toString()}`,
            { nodesUuids },
        );
    }

    async getInternalSquadUsage(
        uuid: string,
        query: {
            start: string;
            end: string;
            minTotalBytes?: number;
            limit?: number;
            cursor?: number;
        },
    ) {
        const params = new URLSearchParams({
            start: query.start,
            end: query.end,
        });
        if (query.minTotalBytes !== undefined) {
            params.set('minTotalBytes', String(query.minTotalBytes));
        }
        if (query.limit !== undefined) {
            params.set('limit', String(query.limit));
        }
        if (query.cursor !== undefined) {
            params.set('cursor', String(query.cursor));
        }
        return this.get(
            `${REST_API.BANDWIDTH_STATS.INTERNAL_SQUADS.GET_USAGE(uuid)}?${params.toString()}`,
        );
    }

    async getInternalSquadUserUsage(
        squadUuid: string,
        userId: number | string,
        query: { start: string; end: string },
    ) {
        const params = new URLSearchParams({
            start: query.start,
            end: query.end,
        });
        return this.get(
            `${REST_API.BANDWIDTH_STATS.INTERNAL_SQUADS.USER_USAGE(squadUuid, String(userId))}?${params.toString()}`,
        );
    }

    // Auth

    async getAuthStatus() {
        return this.get(REST_API.AUTH.GET_STATUS);
    }

    // API Tokens

    async getApiTokens() {
        return this.get(REST_API.API_TOKENS.GET);
    }

    async getApiTokenScopes() {
        return this.get(REST_API.API_TOKENS.GET_SCOPES);
    }

    async getApiTokenOtt() {
        return this.post(REST_API.API_TOKENS.OTT);
    }

    async createApiToken(params: Record<string, unknown>) {
        return this.post(REST_API.API_TOKENS.CREATE, params);
    }

    async deleteApiToken(uuid: string) {
        return this.delete(REST_API.API_TOKENS.DELETE(uuid));
    }

    // Subscription Templates

    async getSubscriptionTemplates() {
        return this.get(REST_API.SUBSCRIPTION_TEMPLATE.GET_ALL);
    }

    async getSubscriptionTemplateByUuid(uuid: string) {
        return this.get(REST_API.SUBSCRIPTION_TEMPLATE.GET(uuid));
    }

    async createSubscriptionTemplate(params: Record<string, unknown>) {
        return this.post(REST_API.SUBSCRIPTION_TEMPLATE.CREATE, params);
    }

    async updateSubscriptionTemplate(params: Record<string, unknown>) {
        return this.patch(REST_API.SUBSCRIPTION_TEMPLATE.UPDATE, params);
    }

    async deleteSubscriptionTemplate(uuid: string) {
        return this.delete(REST_API.SUBSCRIPTION_TEMPLATE.DELETE(uuid));
    }

    async reorderSubscriptionTemplates(params: Record<string, unknown>) {
        return this.post(REST_API.SUBSCRIPTION_TEMPLATE.ACTIONS.REORDER, params);
    }

    async getSubscriptionTemplateTags() {
        return this.get(REST_API.SUBSCRIPTION_TEMPLATE.TAGS.GET);
    }

    async setSubscriptionTemplateTags(params: Record<string, unknown>) {
        return this.patch(REST_API.SUBSCRIPTION_TEMPLATE.TAGS.SET, params);
    }

    // Subscription Settings

    async getSubscriptionSettings() {
        return this.get(REST_API.SUBSCRIPTION_SETTINGS.GET);
    }

    async updateSubscriptionSettings(params: Record<string, unknown>) {
        return this.patch(REST_API.SUBSCRIPTION_SETTINGS.UPDATE, params);
    }

    // Keygen

    async getKeygen() {
        return this.get(REST_API.KEYGEN.GET);
    }

    // Infra Billing

    async getBillingProviders() {
        return this.get(REST_API.INFRA_BILLING.GET_PROVIDERS);
    }

    async getBillingProviderByUuid(uuid: string) {
        return this.get(REST_API.INFRA_BILLING.GET_PROVIDER_BY_UUID(uuid));
    }

    async createBillingProvider(params: Record<string, unknown>) {
        return this.post(REST_API.INFRA_BILLING.CREATE_PROVIDER, params);
    }

    async updateBillingProvider(params: Record<string, unknown>) {
        return this.patch(REST_API.INFRA_BILLING.UPDATE_PROVIDER, params);
    }

    async deleteBillingProvider(uuid: string) {
        return this.delete(REST_API.INFRA_BILLING.DELETE_PROVIDER(uuid));
    }

    async getBillingNodes() {
        return this.get(REST_API.INFRA_BILLING.GET_BILLING_NODES);
    }

    async createBillingNode(params: Record<string, unknown>) {
        return this.post(REST_API.INFRA_BILLING.CREATE_BILLING_NODE, params);
    }

    async updateBillingNode(params: Record<string, unknown>) {
        return this.patch(REST_API.INFRA_BILLING.UPDATE_BILLING_NODE, params);
    }

    async deleteBillingNode(uuid: string) {
        return this.delete(REST_API.INFRA_BILLING.DELETE_BILLING_NODE(uuid));
    }

    async getBillingHistory(start?: number, size?: number) {
        return this.get(
            withQuery(REST_API.INFRA_BILLING.GET_BILLING_HISTORY, { start, size }),
        );
    }

    async createBillingHistory(params: Record<string, unknown>) {
        return this.post(REST_API.INFRA_BILLING.CREATE_BILLING_HISTORY, params);
    }

    async deleteBillingHistory(uuid: string) {
        return this.delete(REST_API.INFRA_BILLING.DELETE_BILLING_HISTORY(uuid));
    }

    // Snippets

    async getSnippets() {
        return this.get(REST_API.SNIPPETS.GET);
    }

    async createSnippet(params: Record<string, unknown>) {
        return this.post(REST_API.SNIPPETS.CREATE, params);
    }

    async updateSnippet(params: Record<string, unknown>) {
        return this.patch(REST_API.SNIPPETS.UPDATE, params);
    }

    async deleteSnippet(params: Record<string, unknown>) {
        return this.delete(REST_API.SNIPPETS.DELETE, params);
    }

    async syncSnippet(params: Record<string, unknown>) {
        return this.post(REST_API.SNIPPETS.ACTIONS.SYNC, params);
    }

    // External Squads

    async getExternalSquads() {
        return this.get(REST_API.EXTERNAL_SQUADS.GET);
    }

    async getExternalSquadByUuid(uuid: string) {
        return this.get(REST_API.EXTERNAL_SQUADS.GET_BY_UUID(uuid));
    }

    async createExternalSquad(params: Record<string, unknown>) {
        return this.post(REST_API.EXTERNAL_SQUADS.CREATE, params);
    }

    async updateExternalSquad(params: Record<string, unknown>) {
        return this.patch(REST_API.EXTERNAL_SQUADS.UPDATE, params);
    }

    async deleteExternalSquad(uuid: string) {
        return this.delete(REST_API.EXTERNAL_SQUADS.DELETE(uuid));
    }

    async addUsersToExternalSquad(squadUuid: string) {
        return this.post(REST_API.EXTERNAL_SQUADS.BULK_ACTIONS.ADD_USERS(squadUuid));
    }

    async removeUsersFromExternalSquad(squadUuid: string) {
        return this.post(REST_API.EXTERNAL_SQUADS.BULK_ACTIONS.REMOVE_USERS(squadUuid));
    }

    async reorderExternalSquads(params: Record<string, unknown>) {
        return this.post(REST_API.EXTERNAL_SQUADS.ACTIONS.REORDER, params);
    }

    async getExternalSquadTags() {
        return this.get(REST_API.EXTERNAL_SQUADS.TAGS.GET);
    }

    async setExternalSquadTags(params: Record<string, unknown>) {
        return this.patch(REST_API.EXTERNAL_SQUADS.TAGS.SET, params);
    }

    // Settings

    async getSettings() {
        return this.get(REST_API.REMNAAWAVE_SETTINGS.GET);
    }

    async updateSettings(params: Record<string, unknown>) {
        return this.patch(REST_API.REMNAAWAVE_SETTINGS.UPDATE, params);
    }

    // Subscription Page Configs

    async getSubscriptionPageConfigs() {
        return this.get(REST_API.SUBSCRIPTION_PAGE_CONFIGS.GET_ALL);
    }

    async getSubscriptionPageConfig(uuid: string) {
        return this.get(REST_API.SUBSCRIPTION_PAGE_CONFIGS.GET(uuid));
    }

    async createSubscriptionPageConfig(params: Record<string, unknown>) {
        return this.post(REST_API.SUBSCRIPTION_PAGE_CONFIGS.CREATE, params);
    }

    async updateSubscriptionPageConfig(params: Record<string, unknown>) {
        return this.patch(REST_API.SUBSCRIPTION_PAGE_CONFIGS.UPDATE, params);
    }

    async deleteSubscriptionPageConfig(uuid: string) {
        return this.delete(REST_API.SUBSCRIPTION_PAGE_CONFIGS.DELETE(uuid));
    }

    async reorderSubscriptionPageConfigs(params: Record<string, unknown>) {
        return this.post(REST_API.SUBSCRIPTION_PAGE_CONFIGS.ACTIONS.REORDER, params);
    }

    async cloneSubscriptionPageConfig(params: Record<string, unknown>) {
        return this.post(REST_API.SUBSCRIPTION_PAGE_CONFIGS.ACTIONS.CLONE, params);
    }

    async getSubscriptionPageConfigTags() {
        return this.get(REST_API.SUBSCRIPTION_PAGE_CONFIGS.TAGS.GET);
    }

    async setSubscriptionPageConfigTags(params: Record<string, unknown>) {
        return this.patch(REST_API.SUBSCRIPTION_PAGE_CONFIGS.TAGS.SET, params);
    }

    // Node Integrations

    async getNodeIntegrations() {
        return this.get(REST_API.NODE_INTEGRATIONS.GET_ALL);
    }

    async getNodeIntegration(uuid: string) {
        return this.get(REST_API.NODE_INTEGRATIONS.GET(uuid));
    }

    async createNodeIntegration(params: Record<string, unknown>) {
        return this.post(REST_API.NODE_INTEGRATIONS.CREATE, params);
    }

    async updateNodeIntegration(params: Record<string, unknown>) {
        return this.patch(REST_API.NODE_INTEGRATIONS.UPDATE, params);
    }

    async deleteNodeIntegration(uuid: string) {
        return this.delete(REST_API.NODE_INTEGRATIONS.DELETE(uuid));
    }

    // Node SSH

    async createNodeSshTicket(uuid: string) {
        return this.post(REST_API.NODE_SSH.CREATE_TICKET(uuid));
    }

    async evaluateNodeSshVault(params: Record<string, unknown>) {
        return this.post(REST_API.NODE_SSH.EVALUATE_VAULT, params);
    }

    // Node Plugins

    async getNodePlugins() {
        return this.get(REST_API.NODE_PLUGINS.GET_ALL);
    }

    async getNodePlugin(uuid: string) {
        return this.get(REST_API.NODE_PLUGINS.GET(uuid));
    }

    async createNodePlugin(params: Record<string, unknown>) {
        return this.post(REST_API.NODE_PLUGINS.CREATE, params);
    }

    async updateNodePlugin(params: Record<string, unknown>) {
        return this.patch(REST_API.NODE_PLUGINS.UPDATE, params);
    }

    async deleteNodePlugin(uuid: string) {
        return this.delete(REST_API.NODE_PLUGINS.DELETE(uuid));
    }

    async reorderNodePlugins(params: Record<string, unknown>) {
        return this.post(REST_API.NODE_PLUGINS.ACTIONS.REORDER, params);
    }

    async cloneNodePlugin(params: Record<string, unknown>) {
        return this.post(REST_API.NODE_PLUGINS.ACTIONS.CLONE, params);
    }

    async syncNodePlugin(params: Record<string, unknown>) {
        return this.post(REST_API.NODE_PLUGINS.ACTIONS.SYNC, params);
    }

    async getNodePluginTags() {
        return this.get(REST_API.NODE_PLUGINS.TAGS.GET);
    }

    async setNodePluginTags(params: Record<string, unknown>) {
        return this.patch(REST_API.NODE_PLUGINS.TAGS.SET, params);
    }

    async getSharedLists() {
        return this.get(REST_API.NODE_PLUGINS.SHARED_LISTS.GET_ALL);
    }

    async getSharedList(name: string) {
        const params = new URLSearchParams({ name });
        return this.get(
            `${REST_API.NODE_PLUGINS.SHARED_LISTS.GET}?${params.toString()}`,
        );
    }

    async createSharedList(params: Record<string, unknown>) {
        return this.post(REST_API.NODE_PLUGINS.SHARED_LISTS.CREATE, params);
    }

    async updateSharedList(params: Record<string, unknown>) {
        return this.patch(REST_API.NODE_PLUGINS.SHARED_LISTS.UPDATE, params);
    }

    async deleteSharedList(params: Record<string, unknown>) {
        return this.delete(REST_API.NODE_PLUGINS.SHARED_LISTS.DELETE, params);
    }

    async syncSharedList(params: Record<string, unknown>) {
        return this.post(REST_API.NODE_PLUGINS.SHARED_LISTS.ACTIONS.SYNC, params);
    }

    async executeNodePlugin(params: Record<string, unknown>) {
        return this.post(REST_API.NODE_PLUGINS.EXECUTOR, params);
    }

    async getTorrentBlockerReports(start?: number, size?: number) {
        return this.get(
            withQuery(REST_API.NODE_PLUGINS.TORRENT_BLOCKER.GET_REPORTS, {
                start,
                size,
            }),
        );
    }

    async getTorrentBlockerStats() {
        return this.get(REST_API.NODE_PLUGINS.TORRENT_BLOCKER.GET_REPORTS_STATS);
    }

    async truncateTorrentBlockerReports() {
        return this.post(REST_API.NODE_PLUGINS.TORRENT_BLOCKER.TRUNCATE_REPORTS);
    }

    // Connections

    async getConnectionsByUser(userId: number | string) {
        return this.post(REST_API.CONNECTIONS.CONNECTIONS_BY_USER(String(userId)));
    }

    async getConnectionsByUserResult(jobId: string) {
        return this.get(REST_API.CONNECTIONS.CONNECTIONS_BY_USER_RESULT(jobId));
    }

    async getConnectionsByNode(uuid: string) {
        return this.post(REST_API.CONNECTIONS.CONNECTIONS_BY_NODE(uuid));
    }

    async getConnectionsByNodeResult(jobId: string) {
        return this.get(REST_API.CONNECTIONS.CONNECTIONS_BY_NODE_RESULT(jobId));
    }

    async geocheckByNode(
        uuid: string,
        body?: { ip?: string; interface?: string },
    ) {
        return this.post(REST_API.CONNECTIONS.GEOCHECK_BY_NODE(uuid), body);
    }

    async getGeocheckByNodeResult(jobId: string) {
        return this.get(REST_API.CONNECTIONS.GEOCHECK_BY_NODE_RESULT(jobId));
    }

    async dropConnections(params: Record<string, unknown>) {
        return this.post(REST_API.CONNECTIONS.DROP_CONNECTIONS, params);
    }

    // Metadata

    async getNodeMetadata(uuid: string) {
        return this.get(REST_API.METADATA.NODE.GET(uuid));
    }

    async upsertNodeMetadata(uuid: string, metadata: Record<string, unknown>) {
        return this.put(REST_API.METADATA.NODE.UPSERT(uuid), { metadata });
    }

    async getUserMetadata(userId: number | string) {
        return this.get(REST_API.METADATA.USER.GET(String(userId)));
    }

    async upsertUserMetadata(userId: number | string, metadata: Record<string, unknown>) {
        return this.put(REST_API.METADATA.USER.UPSERT(String(userId)), { metadata });
    }
}
