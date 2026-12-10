
import type {
    Includeable,
    IncludeOptions,
    Order,
    WhereOptions,
} from 'sequelize';

// ==================================================
// Database validation
// ==================================================

export function verifyDbSchema(
    schema: string | null | undefined
): asserts schema is string {
    if (!schema) {
        throw new Error('schema missing from request context');
    }
}

export function verifyDbModel(model?: any): void {
    if (!model) {
        throw new Error('db model missing from app context');
    }
}

// ==================================================
// Include reference
// ==================================================

export interface IncludeReference {
    association: string;
    attributes?: string[];
    where?: WhereOptions;
    on?: Record<string, any>;
    required?: boolean;
    separate?: boolean;
    limit?: number;
    order?: Order;

    through?: {
        attributes?: string[];
        where?: WhereOptions;
    };

    include?: IncludeReference[];
}

// ==================================================
// Association tree
// ==================================================

interface AssociationNode {
    name: string;
    attributes: Set<string>;
    children: Map<string, AssociationNode>;
}

function getOrCreateNode(
    nodes: Map<string, AssociationNode>,
    name: string
): AssociationNode {
    let node = nodes.get(name);

    if (!node) {
        node = {
            name,
            attributes: new Set<string>(),
            children: new Map<string, AssociationNode>(),
        };

        nodes.set(name, node);
    }

    return node;
}

// ==================================================
// Resolve Sequelize association
// ==================================================

/**
 * Resolve association by:
 * 1. Exact Sequelize alias.
 * 2. Legacy table-based association name.
 */
function resolveAssociation(
    model: any,
    requestedName: string
): any | undefined {
    const associations = model.associations ?? {};

    // Always prefer exact alias.
    const exact = associations[requestedName];

    if (exact) {
        return exact;
    }

    const tableBasedMatches = Object.values(associations).filter(
        (association: any) => {
            const table = association.target?.getTableName?.() ??
                association.target?.tableName;

            // Sequelize getTableName() can return a string
            // or an object containing schema and tableName.
            const tableName = typeof table === 'string'
                ? table
                : table?.tableName;

            if (typeof tableName !== 'string') {
                return false;
            }

            const normalized = tableName
                .split('_')
                .filter(Boolean)
                .map((part: string, index: number) =>
                    index === 0
                        ? part
                        : part[0].toUpperCase() + part.slice(1)
                )
                .join('');

            return normalized === requestedName;
        }
    ) as any[];

    // Prefer a unique BelongsTo association when table names
    // are ambiguous.
    const belongsTo = tableBasedMatches.filter(
        association =>
            association.associationType === 'BelongsTo'
    );

    if (belongsTo.length === 1) {
        return belongsTo[0];
    }

    if (tableBasedMatches.length === 1) {
        return tableBasedMatches[0];
    }

    return undefined;
}

// ==================================================
// Build Sequelize includes recursively
// ==================================================

/**
 * Resolve direct and nested Sequelize associations.
 *
 * Supports:
 * catalogModuleNavigation
 * catalogModuleNavigation.catalogNavigationSurface
 *
 * Each nested association is resolved against its parent model.
 */
export function getIncludes(
    model: any,
    schema: string,
    references: IncludeReference[],
): Includeable[] {
    return references.map(ref => {
        const association = resolveAssociation(
            model,
            ref.association
        );

        if (!association) {
            throw new Error(
                `Association "${ref.association}" not found on model "${model.name}"`
            );
        }

        // Bind target model to tenant schema.
        const target = association.target.schema(schema);

        const include: IncludeOptions = {
            model: target,
            as: association.as,
        };

        if (ref.attributes?.length) {
            include.attributes = ref.attributes;
        }

        if (ref.where) {
            include.where = ref.where;
        }

        if (ref.required !== undefined) {
            include.required = ref.required;
        }

        if (ref.on) {
            include.on = ref.on;
        }

        if (ref.limit !== undefined) {
            include.limit = ref.limit;
        }

        if (ref.order) {
            include.order = ref.order;
        }

        if (ref.separate !== undefined) {
            include.separate = ref.separate;
        }

        if (ref.through) {
            include.through = ref.through;
        }

        // Resolve children against the associated model,
        // NOT against the original root model.
        if (ref.include?.length) {
            include.include = getIncludes(
                target,
                schema,
                ref.include
            );
        }

        return include;
    });
}

// ==================================================
// Parse field selection
// ==================================================

/**
 * Supported query formats:
 *
 * fields[root]=id,name
 * fields[customer]=id,name
 * fields[payments][root]=id,type
 * fields[payments][payment_transaction]=auth_code
 *
 * Dotted association paths:
 * fields[catalogModuleNavigation]=navigation_id,label
 * fields[catalogModuleNavigation.catalogNavigationSurface]=surface_id,surface_code
 *
 * Multiple nesting levels are supported.
 */
export function parseFieldsQuery(
    query: Record<string, unknown>
): {
    hasFieldSelection: boolean;
    rootAttributes?: string[];
    references: IncludeReference[];
} {
    const rootAttributes = new Set<string>();
    const associationTree = new Map<string, AssociationNode>();

    const hasFieldSelection = Object.keys(query).some(
        key => /^fields(?:\[[^\]]+\])+$/.test(key)
    );

    for (const [key, value] of Object.entries(query)) {
        if (typeof value !== 'string') {
            continue;
        }

        const match = key.match(
            /^fields((?:\[[^\]]+\])+)$/
        );

        if (!match) {
            continue;
        }

        // Extract all bracket segments.
        const segments = Array.from(
            match[1].matchAll(/\[([^\]]+)\]/g),
            result => result[1]
        );

        if (!segments.length) {
            continue;
        }

        // Support dotted paths inside a bracket too.
        const path = segments.flatMap(segment =>
            segment.split('.').filter(Boolean)
        );

        const attributes = value
            .split(',')
            .map(field => field.trim())
            .filter(Boolean);

        if (!attributes.length) {
            continue;
        }

        // fields[root]=id,name
        if (path.length === 1 && path[0] === 'root') {
            attributes.forEach(attribute =>
                rootAttributes.add(attribute)
            );
            continue;
        }

        // Resolve association path.
        let currentLevel = associationTree;
        let currentNode: AssociationNode | undefined;

        for (const segment of path) {
            // [root] after an association means attributes
            // of the current association.
            if (segment === 'root') {
                break;
            }

            currentNode = getOrCreateNode(
                currentLevel,
                segment
            );

            currentLevel = currentNode.children;
        }

        if (!currentNode) {
            continue;
        }

        // Merge attributes instead of overwriting them.
        attributes.forEach(attribute =>
            currentNode!.attributes.add(attribute)
        );
    }

    // Convert association tree to IncludeReference[].
    const buildReferences = (
        nodes: Map<string, AssociationNode>
    ): IncludeReference[] => {
        return Array.from(nodes.values()).map(node => {
            const reference: IncludeReference = {
                association: node.name,
            };

            if (node.attributes.size) {
                reference.attributes = Array.from(
                    node.attributes
                );
            }

            if (node.children.size) {
                reference.include = buildReferences(
                    node.children
                );
            }

            return reference;
        });
    };

    return {
        hasFieldSelection,
        rootAttributes: rootAttributes.size
            ? Array.from(rootAttributes)
            : undefined,
        references: buildReferences(associationTree),
    };
}

// ==================================================
// Build includes from query parameters
// ==================================================

/**
 * Build Sequelize query attributes and includes from UI fields.
 *
 * If the request supplies fields[], those selections are used.
 * Otherwise, defaultReferences are used.
 */
export function getIncludesFromQuery(
    model: any,
    schema: string,
    query: Record<string, unknown>,
    defaultReferences: IncludeReference[] = [],
): {
    attributes?: string[];
    include: Includeable[];
} {
    const parsed = parseFieldsQuery(query);

    const references = parsed.hasFieldSelection
        ? parsed.references
        : defaultReferences;

    return {
        attributes: parsed.rootAttributes,
        include: getIncludes(
            model,
            schema,
            references
        ),
    };
}
