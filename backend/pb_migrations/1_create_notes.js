/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
    const collection = new Collection({
        name: "notes",
        type: "base",
        listRule: '@request.auth.id != "" && user = @request.auth.id',
        viewRule: '@request.auth.id != "" && user = @request.auth.id',
        createRule: '@request.auth.id != ""',
        updateRule: '@request.auth.id != "" && user = @request.auth.id',
        deleteRule: '@request.auth.id != "" && user = @request.auth.id',
        fields: [
            {
                type: "text",
                name: "title",
                required: true,
                max: 200,
            },
            {
                type: "text",
                name: "content",
            },
            {
                type: "relation",
                name: "user",
                required: true,
                maxSelect: 1,
                collectionId: "_pb_users_auth_",
                cascadeDelete: true,
            },
        ],
    });
    app.save(collection);
}, (app) => {
    const collection = app.findCollectionByNameOrId("notes");
    app.delete(collection);
});
