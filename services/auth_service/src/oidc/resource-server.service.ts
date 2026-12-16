
import { query } from '../db/database.js';

export interface ResourceServerInfo {
    resource_server_id: string;
    resource_identifier: string;
    audience: string;
    access_token_ttl: number;
    scopes: string;
}

export class ResourceServerService {
    /**
     * Returns active Resource APIs registered for an OAuth client.
     *
     * Application-wide resources and resources registered for the
     * client's own tenant are supported.
     */
    async getAllowedResources(clientId: string): Promise<string[]> {
        const result = await query<{ resource_identifier: string }>(
            `
      SELECT DISTINCT rs.resource_identifier
      FROM auth_iam.oauth_client_resources ocr

      INNER JOIN auth_iam.oauth_clients oc
        ON oc.client_id = ocr.client_id

      INNER JOIN auth_iam.resource_servers rs
        ON rs.resource_server_id = ocr.resource_server_id

      WHERE oc.client_id = $1
        AND oc.status = 'active'
        AND ocr.status = 'active'
        AND rs.status = 'active'

        AND rs.application_id = oc.application_id

        AND (
          rs.tenant_id IS NULL
          OR rs.tenant_id = oc.tenant_id
        )

      ORDER BY rs.resource_identifier
      `,
            [clientId]
        );

        return result.rows.map((row) => row.resource_identifier);
    }

    /**
     * Resolve and validate one Resource API for an OAuth client.
     */
    async getResourceServerInfo(
        clientId: string,
        resourceIdentifier: string
    ): Promise<ResourceServerInfo | undefined> {
        const result = await query<ResourceServerInfo>(
            `
      SELECT
        rs.resource_server_id,
        rs.resource_identifier,
        rs.audience,
        rs.access_token_ttl,

        COALESCE(
          STRING_AGG(
            DISTINCT rss.scope_code,
            ' ' ORDER BY rss.scope_code
          ) FILTER (WHERE rss.scope_code IS NOT NULL),
          ''
        ) AS scopes

      FROM auth_iam.oauth_client_resources ocr

      INNER JOIN auth_iam.oauth_clients oc
        ON oc.client_id = ocr.client_id

      INNER JOIN auth_iam.resource_servers rs
        ON rs.resource_server_id = ocr.resource_server_id

      LEFT JOIN auth_iam.resource_server_scopes rss
        ON rss.resource_server_id = rs.resource_server_id
       AND rss.status = 'active'

      WHERE oc.client_id = $1
        AND rs.resource_identifier = $2

        AND oc.status = 'active'
        AND ocr.status = 'active'
        AND rs.status = 'active'

        AND rs.application_id = oc.application_id

        AND (
          rs.tenant_id IS NULL
          OR rs.tenant_id = oc.tenant_id
        )

      GROUP BY
        rs.resource_server_id,
        rs.resource_identifier,
        rs.audience,
        rs.access_token_ttl

      LIMIT 1
      `,
            [clientId, resourceIdentifier]
        );

        return result.rows[0];
    }
}