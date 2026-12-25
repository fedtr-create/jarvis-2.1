const fs = require("fs");
const path = require("path");

const databasePath = path.join(__dirname, "jarvis-memory.json");

let database = {};

function load() {
    try {
        if (fs.existsSync(databasePath)) {
            database = JSON.parse(
                fs.readFileSync(databasePath, "utf8")
            );
        }
    } catch (error) {
        console.error("Memory loading failed:", error);
        database = {};
    }
}

function persist() {
    try {
        const temporary = databasePath + ".tmp";

        fs.writeFileSync(
            temporary,
            JSON.stringify(database, null, 2)
        );

        fs.renameSync(temporary, databasePath);
    } catch (error) {
        console.error("Memory saving failed:", error);
    }
}

function save(key, value) {
    database[key] = {
        value,
        updated: new Date().toISOString()
    };

    persist();
}

function get(key) {
    return database[key]?.value || null;
}

function getAll() {
    return database;
}

function remove(key) {
    delete database[key];
    persist();
}

load();

module.exports = {
    save,
    get,
    getAll,
    remove
};
