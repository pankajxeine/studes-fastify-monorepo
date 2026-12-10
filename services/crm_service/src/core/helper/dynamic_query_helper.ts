
import type {
    IncludeOptions,
    Model,
    ModelStatic,
} from 'sequelize';

export type DynamicFields = {
    root?: string;
    [association: string]: string | DynamicFields | undefined;
};

export type DynamicQueryOptions = {
    fields?: DynamicFields;
};

function httpError(
    statusCode: number,
    message: string
): Error & { statusCode: number } {
    return Object.assign(new Error(message), { statusCode });
}

function parseFields(value?: string): string[] {
    if (!value?.trim()) return [];

    return [
        ...new Set(
            value
                .split(',')
                .map((field) => field.trim())
                .filter(Boolean)
        ),
    ];
}

function getModelAttributes(
    model: ModelStatic<Model>
): string[] {
    return Object.keys(model.getAttributes());
}

function getPrimaryKeys(
    model: ModelStatic<Model>
): string[] {
    return Object.entries(model.getAttributes())
        .filter(([, attribute]) => attribute.primaryKey)
        .map(([name]) => name);
}

/**
 * Resolve requested fields and validate against model attributes.
 * Primary keys are always retained for Sequelize association mapping.
 */
function resolveAttributes(
    model: ModelStatic<Model>,
    requestedFields?: string
): string[] {
    const availableAttributes = getModelAttributes(model);
    const requested = parseFields(requestedFields);

    const invalidFields = requested.filter(
        (field) => !availableAttributes.includes(field)
    );

    if (invalidFields.length) {
        throw httpError(
            400,
            `Invalid fields for ${model.name}: ${invalidFields.join(', ')}`
        );
    }

    // When no fields are specified, use the model's attributes.
    const selected = requested.length
        ? requested
        : availableAttributes;

    return [
        ...new Set([
            ...getPrimaryKeys(model),
            ...selected,
        ]),
    ];
}

/**
 * Recursively resolve Sequelize associations.
 *
 * Example:
 * fields[root]=id,name
 * fields[customer][root]=id,name
 * fields[payments][root]=id,type
 * fields[payments][payment_transaction]=device_name
 */
function buildIncludes(
    model: ModelStatic<Model>,
    fields: DynamicFields
): IncludeOptions[] {
    const includes: IncludeOptions[] = [];

    for (const [alias, childFields] of Object.entries(fields)) {
        if (alias === 'root' || childFields === undefined) {
            continue;
        }

        const association = model.associations[alias];

        if (!association) {
            throw httpError(
                400,
                `Association '${alias}' does not exist on model '${model.name}'`
            );
        }

        if (
            typeof childFields !== 'object' ||
            Array.isArray(childFields)
        ) {
            throw httpError(
                400,
                `Invalid field structure for association '${alias}'`
            );
        }

        const target = association.target as ModelStatic<Model>;

        const attributes = resolveAttributes(
            target,
            childFields.root
        );

        const nestedIncludes = buildIncludes(
            target,
            childFields
        );

        includes.push({
            association,
            attributes,
            ...(nestedIncludes.length > 0
                ? { include: nestedIncludes }
                : {}),
        });
    }

    return includes;
}

/**
 * Public generic Sequelize query builder.
 */
export function buildDynamicQuery(
    model: ModelStatic<Model>,
    query: DynamicQueryOptions
): {
    attributes: string[];
    include: IncludeOptions[];
} {
    const fields = query.fields ?? {};

    return {
        attributes: resolveAttributes(
            model,
            fields.root
        ),
        include: buildIncludes(model, fields),
    };
}
