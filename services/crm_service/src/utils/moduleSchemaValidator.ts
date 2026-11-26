export class ModuleSchemaValidator {
    static validate(schema: any): void {
        if (!schema || typeof schema !== 'object') {
            throw new Error(
                'schema_json must be an object',
            );
        }

        this.validateRoot(schema);
        this.validateApi(schema);
        this.validateGrid(schema);
        this.validateSearch(schema);
        this.validateDatatable(schema);
        this.validateDetail(schema);
        this.validateFields(schema);
    }

    private static validateRoot(
        schema: any,
    ): void {
        if (!schema.entity?.trim()) {
            throw new Error(
                'entity is required',
            );
        }

        if (!schema.table?.trim()) {
            throw new Error(
                'table is required',
            );
        }

        if (!schema.primaryKey?.trim()) {
            throw new Error(
                'primaryKey is required',
            );
        }

        if (!Array.isArray(schema.fields)) {
            throw new Error(
                'fields must be an array',
            );
        }
    }

    private static validateApi(
        schema: any,
    ): void {
        if (!schema.api) {
            return;
        }

        const operations = [
            'list',
            'create',
            'detail',
            'update',
            'delete',
        ];

        for (const op of operations) {
            const api = schema.api[op];

            if (!api) {
                continue;
            }

            if (!api.path?.trim()) {
                throw new Error(
                    `api.${op}.path is required`,
                );
            }
        }
    }

    private static validateGrid(
        schema: any,
    ): void {
        if (
            schema.grid &&
            typeof schema.grid !== 'object'
        ) {
            throw new Error(
                'grid must be an object',
            );
        }
    }

    private static validateSearch(
        schema: any,
    ): void {
        if (!schema.search) {
            return;
        }

        if (
            schema.search.quickSearch &&
            !Array.isArray(
                schema.search.quickSearch,
            )
        ) {
            throw new Error(
                'search.quickSearch must be array',
            );
        }

        if (
            schema.search.filters &&
            !Array.isArray(
                schema.search.filters,
            )
        ) {
            throw new Error(
                'search.filters must be array',
            );
        }
    }

    private static validateDatatable(
        schema: any,
    ): void {
        if (!schema.datatable) {
            return;
        }

        if (
            !Array.isArray(
                schema.datatable.columns,
            )
        ) {
            throw new Error(
                'datatable.columns must be array',
            );
        }
    }

    private static validateDetail(
        schema: any,
    ): void {
        if (!schema.detail) {
            return;
        }

        if (
            !Array.isArray(
                schema.detail.fields,
            )
        ) {
            throw new Error(
                'detail.fields must be array',
            );
        }
    }

    private static validateFields(
        schema: any,
    ): void {
        const names =
            new Set<string>();

        for (const field of schema.fields) {
            this.validateField(
                field,
                names,
            );
        }
    }

    private static validateField(
        field: any,
        names: Set<string>,
    ): void {
        if (
            !field.name ||
            typeof field.name !==
            'string'
        ) {
            throw new Error(
                'field.name is required',
            );
        }

        if (
            !/^[A-Za-z][A-Za-z0-9_]*$/.test(
                field.name,
            )
        ) {
            throw new Error(
                `Invalid field name: ${field.name}`,
            );
        }

        if (names.has(field.name)) {
            throw new Error(
                `Duplicate field name: ${field.name}`,
            );
        }

        names.add(field.name);

        if (
            !field.type ||
            typeof field.type !==
            'string'
        ) {
            throw new Error(
                `${field.name}: type is required`,
            );
        }

        if (
            !field.widget ||
            typeof field.widget !==
            'string'
        ) {
            throw new Error(
                `${field.name}: widget is required`,
            );
        }

        this.validatePermissions(
            field,
        );

        this.validateValidations(
            field,
        );

        this.validateReference(
            field,
        );

        this.validateUi(field);
    }

    private static validatePermissions(
        field: any,
    ): void {
        if (
            !field.permissions
        ) {
            return;
        }

        const permissions =
            field.permissions;

        if (
            typeof permissions !==
            'object'
        ) {
            throw new Error(
                `${field.name}: permissions must be object`,
            );
        }

        for (const op of [
            'read',
            'create',
            'update',
        ]) {
            if (
                op in permissions &&
                typeof permissions[
                op
                ] !== 'boolean'
            ) {
                throw new Error(
                    `${field.name}: permission ${op} must be boolean`,
                );
            }
        }
    }

    private static validateValidations(
        field: any,
    ): void {
        if (
            !field.validations
        ) {
            return;
        }

        if (
            typeof field.validations !==
            'object'
        ) {
            throw new Error(
                `${field.name}: validations must be object`,
            );
        }
    }

    private static validateReference(
        field: any,
    ): void {
        if (
            !field.reference
        ) {
            return;
        }

        const reference =
            field.reference;

        if (
            typeof reference !==
            'object'
        ) {
            throw new Error(
                `${field.name}: reference must be object`,
            );
        }

        if (
            !reference.table
        ) {
            throw new Error(
                `${field.name}: reference.table is required`,
            );
        }

        if (
            !reference.column
        ) {
            throw new Error(
                `${field.name}: reference.column is required`,
            );
        }
    }

    private static validateUi(
        field: any,
    ): void {
        if (!field.ui) {
            return;
        }

        if (
            typeof field.ui !==
            'object'
        ) {
            throw new Error(
                `${field.name}: ui must be object`,
            );
        }
    }
}