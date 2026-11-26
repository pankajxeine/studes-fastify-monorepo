import type {
    Includeable,
    IncludeOptions,
    Order,
    WhereOptions,
} from 'sequelize'


export function verifyDbSchema(schema: string | null | undefined): asserts schema is string {
    if (!schema) throw new Error('schema missing from request context')
}

export function verifyDbModel(model?: any): void {
    if (!model) throw new Error('db model missing from app context')
}

export interface IncludeReference {
    association: string

    attributes?: string[]

    where?: WhereOptions

    on?: Record<string, any>

    required?: boolean

    separate?: boolean

    limit?: number

    order?: Order

    through?: {
        attributes?: string[]
        where?: WhereOptions
    }

    include?: IncludeReference[]
}

export function getIncludes(
    model: any,
    schema: string,
    references: IncludeReference[],
): Includeable[] {
    return references.map(ref => {
        const include: IncludeOptions = {};
        const association =
            model.associations?.[
            ref.association
            ]

        if (!association) {
            throw new Error(
                `Association "${ref.association}" not found`
            )
        }

        const target =
            association.target.schema(
                schema,
            )

        include['association'] = association.as
        include['as'] = association.as
        include['model'] = target
        if (ref.attributes) include['attributes'] = ref.attributes
        if (ref.where) include['where'] = ref.where
        if (ref.required) include['required'] = ref.required
        if (ref.on) include['on'] = ref.on
        if (ref.limit) include['limit'] = ref.limit
        if (ref.order) include['order'] = ref.order
        if (ref.separate) include['separate'] = ref.separate
        if (ref.through) include['through'] = ref.through
        return include
    })
}
