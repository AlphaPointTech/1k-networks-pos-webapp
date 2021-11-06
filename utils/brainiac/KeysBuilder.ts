import Rule, { Type, Attribute, Operator } from "../../types/Rule";
import Provider from "./providers/Provider";
import Toolkit from "../Toolkit";

// Only string attributes. Number type attributes should not be added here.s
// Pattern: type&coupon&brand&category&tag&product
const indexAttributes = [
    Attribute.COUPON, Attribute.BRAND, Attribute.CATEGORY,
    Attribute.TAG, Attribute.PRODUCT
];

const fromRule = (rule: Rule) => {
    let indexes: any = buildIndexes([rule.type], [rule.coupon?.code || '']);
    for (const indexAttribute of indexAttributes) {
        if (indexAttribute != Attribute.COUPON) {
            const values = rule.attributes[indexAttribute]
                ?.[Operator.EQUAL]
                ?.map(expression => expression.value);
            indexes = buildIndexes(indexes, values || ['']);
        }
    }
    console.log("db indexes", rule.id, indexes);
    return indexes;
}

const fromProvider = (type: Type, provider: Provider) => {
    let indexes: any = [type];
    for (const indexAttribute of indexAttributes) {
        const value = provider[indexAttribute]() || [];
        const values = Array.isArray(value) ? value : [value];
        values.push('');
        indexes = buildIndexes(indexes, values);
    }
    return Toolkit.unique(indexes);
}

const buildIndexes = (prefixes: [string, ...string[]], suffixes: (string | number)[]) => {
    const indexes = [];
    for (const prefix of prefixes) {
        for (const suffix of suffixes) {
            indexes.push(prefix + '&' + suffix);
        }
    }
    return indexes;
}

export default { fromRule, fromProvider };