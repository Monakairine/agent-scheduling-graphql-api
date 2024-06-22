"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolvers = void 0;
const hello = {
    ptBr: 'olar',
    en: 'Hello, World',
};
exports.resolvers = {
    Query: {
        hello: () => hello,
    }
};
